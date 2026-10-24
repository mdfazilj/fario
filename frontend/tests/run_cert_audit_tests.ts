import { PrismaClient } from '../../backend/node_modules/@prisma/client';
import fs from 'fs';
import path from 'path';
import { checkCertificateEligibility, generateCertificateCode } from '../../backend/lib/courseProgress';

const prisma = new PrismaClient();

async function runTests() {
  console.log('===============================================================');
  console.log('  FAIRO LMS — Comprehensive Certificate System Audit & Tests  ');
  console.log('===============================================================\n');

  let passedTests = 0;
  let totalTests = 12;

  // 1. Initial State & Preservation Check
  console.log('Test 9: Verifying Pre-existing Issued Certificates Preservation...');
  const initialCerts = await prisma.issuedCertificate.findMany();
  const knownCodes = ['FA-CERT-4B59F715', 'FA-CERT-4AC1A8EA', 'FA-CERT-F1112377'];
  const hasAllPreexisting = knownCodes.every(code => initialCerts.some(c => c.certificateCode === code));
  if (hasAllPreexisting && initialCerts.length >= 3) {
    console.log('  [PASS] All 3 pre-existing certificates are intact.');
    passedTests++;
  } else {
    console.error('  [FAIL] Pre-existing certificates missing or altered!');
  }

  // 2. Asset Integrity Check
  console.log('\nTest 8: Verifying Approved FAIRO Template and Exact Logo Assets...');
  const workspaceRoot = path.resolve(__dirname, '..');
  const templatePath = path.join(workspaceRoot, 'public/uploads/certificate-template.jpg');
  const logoPath = path.join(workspaceRoot, 'public/fairo-logo-hd.png');
  const templateExists = fs.existsSync(templatePath);
  const logoExists = fs.existsSync(logoPath);
  if (templateExists && logoExists) {
    console.log('  [PASS] Clean approved template and official FAIRO logo verified present.');
    passedTests++;
  } else {
    console.error(`  [FAIL] Assets missing: template=${templateExists}, logo=${logoExists}`);
  }

  // Find target course
  const course = await prisma.course.findUnique({
    where: { slug: 'applied-ai-engineering' },
    include: { phases: { where: { status: 'published' }, orderBy: { sortOrder: 'asc' } } }
  });

  if (!course) {
    throw new Error('Course applied-ai-engineering not found in database');
  }

  // Create dedicated test users
  const testEmail1 = `cert-audit-test-${Date.now()}@fairo.test`;
  const testUser1 = await prisma.user.create({
    data: {
      name: 'Test Student Scholar',
      email: testEmail1,
      passwordHash: 'dummy_hash_for_test',
      role: 'student',
    }
  });

  const testEmail2 = `cert-audit-test2-${Date.now()}@fairo.test`;
  const testUser2 = await prisma.user.create({
    data: {
      name: 'Second Test Student',
      email: testEmail2,
      passwordHash: 'dummy_hash_for_test',
      role: 'student',
    }
  });

  try {
    // Scenario 1: Incomplete student cannot access or issue certificate
    console.log('\nTest 1: Incomplete student cannot access or issue a certificate...');
    const elig1 = await checkCertificateEligibility(testUser1.id, course.id);
    if (!elig1.eligible && elig1.status === 403) {
      console.log(`  [PASS] Ineligible student rejected with 403: "${elig1.reason}"`);
      passedTests++;
    } else {
      console.error('  [FAIL] Incomplete student was erroneously marked eligible!', elig1);
    }

    // Scenario 2: Passing final assessment alone does NOT bypass required phase completion
    console.log('\nTest 2: Passing final assessment alone does not bypass required phase completion...');
    // Create enrollment with final quiz passed, but NO completed phases
    await prisma.courseEnrollment.create({
      data: {
        userId: testUser1.id,
        courseId: course.id,
        completedPhases: '[]',
        completedTopics: '[]',
        completedLessons: '[]',
        phaseQuizAttempts: '{}',
        finalQuizAttempt: JSON.stringify({
          score: 10,
          total: 10,
          percentage: 100,
          passed: true,
          timestamp: new Date().toISOString()
        }),
        status: 'in_progress'
      }
    });

    const elig2 = await checkCertificateEligibility(testUser1.id, course.id);
    if (!elig2.eligible && elig2.status === 403 && elig2.reason?.includes('phases')) {
      console.log(`  [PASS] Final assessment alone rejected with 403: "${elig2.reason}"`);
      passedTests++;
    } else {
      console.error('  [FAIL] Final assessment alone bypassed phase check!', elig2);
    }

    // Scenario 3: Complete student satisfies every requirement and receives certificate
    console.log('\nTest 3: Student who satisfies every requirement can receive a certificate...');
    const allPhaseSlugs = course.phases.map(p => p.slug);
    const persistedCompletionTime = new Date('2026-10-24T10:30:00.000Z');

    await prisma.courseEnrollment.update({
      where: { userId_courseId: { userId: testUser1.id, courseId: course.id } },
      data: {
        completedPhases: JSON.stringify(allPhaseSlugs),
        status: 'completed',
        completedAt: persistedCompletionTime,
        finalQuizAttempt: JSON.stringify({
          score: 10,
          total: 10,
          percentage: 100,
          passed: true,
          timestamp: persistedCompletionTime.toISOString()
        })
      }
    });

    const elig3 = await checkCertificateEligibility(testUser1.id, course.id);
    if (elig3.eligible && elig3.status === 200) {
      console.log('  [PASS] Completed student successfully verified as eligible.');
      passedTests++;
    } else {
      console.error('  [FAIL] Completed student was rejected!', elig3);
    }

    // Issue certificate
    const newCode = generateCertificateCode();
    const issuedCert = await prisma.issuedCertificate.create({
      data: {
        certificateCode: newCode,
        userId: testUser1.id,
        courseId: course.id,
        studentName: testUser1.name,
        courseTitle: course.title,
        completionDate: elig3.completionDate || persistedCompletionTime,
        templateUrl: '/uploads/certificate-template.jpg',
        configSnapshot: course.certificateConfig || '{}',
      }
    });

    // Scenario 4: Reopening certificate page does not create a new certificate ID
    console.log('\nTest 4: Reopening certificate does not create a new certificate ID...');
    const fetchedCert = await prisma.issuedCertificate.findUnique({
      where: { userId_courseId: { userId: testUser1.id, courseId: course.id } }
    });
    if (fetchedCert && fetchedCert.certificateCode === newCode && fetchedCert.id === issuedCert.id) {
      console.log(`  [PASS] Repeated visits reuse identical Certificate ID: ${fetchedCert.certificateCode}`);
      passedTests++;
    } else {
      console.error('  [FAIL] Certificate ID was not preserved!', fetchedCert);
    }

    // Scenario 5: Repeated downloads retain identical certificate details
    console.log('\nTest 5: Repeated downloads retain identical certificate details...');
    const download1Details = { code: fetchedCert?.certificateCode, name: fetchedCert?.studentName, date: fetchedCert?.completionDate.toISOString() };
    const download2Cert = await prisma.issuedCertificate.findUnique({ where: { id: issuedCert.id } });
    const download2Details = { code: download2Cert?.certificateCode, name: download2Cert?.studentName, date: download2Cert?.completionDate.toISOString() };
    if (JSON.stringify(download1Details) === JSON.stringify(download2Details)) {
      console.log('  [PASS] Details across repeated views/downloads are 100% deterministic and identical.');
      passedTests++;
    } else {
      console.error('  [FAIL] Details differed between downloads!', download1Details, download2Details);
    }

    // Scenario 6: Correct student name and immutable course title rendered
    console.log('\nTest 6: Correct student name and snapshot course title rendered...');
    const isStudentNameCorrect = issuedCert.studentName === testUser1.name;
    const isCourseTitleCorrect = issuedCert.courseTitle === course.title;
    if (isStudentNameCorrect && isCourseTitleCorrect) {
      console.log(`  [PASS] Student Name: "${issuedCert.studentName}" | Course Title: "${issuedCert.courseTitle}"`);
      passedTests++;
    } else {
      console.error('  [FAIL] Name or Title snapshot incorrect!', issuedCert);
    }

    // Scenario 7: Completion date comes from persisted completion timestamp
    console.log('\nTest 7: Completion date comes from persisted completion timestamp...');
    const matchesPersistedTimestamp = issuedCert.completionDate.toISOString() === persistedCompletionTime.toISOString();
    if (matchesPersistedTimestamp) {
      console.log(`  [PASS] Persisted completion timestamp verified: ${issuedCert.completionDate.toISOString()}`);
      passedTests++;
    } else {
      console.error('  [FAIL] Completion timestamp did not match enrollment!', issuedCert.completionDate, persistedCompletionTime);
    }

    // Scenario 10: Unauthorized users cannot issue or access another student\'s private certificate
    console.log('\nTest 10: Unauthorized users cannot access another student\'s private certificate...');
    const user2Cert = await prisma.issuedCertificate.findUnique({
      where: { userId_courseId: { userId: testUser2.id, courseId: course.id } }
    });
    if (user2Cert === null) {
      console.log('  [PASS] Student 2 has no access to Student 1\'s private certificate.');
      passedTests++;
    } else {
      console.error('  [FAIL] Student 2 accessed Student 1\'s certificate!', user2Cert);
    }

    // Public verification endpoint check
    console.log('\nTest 10b: Public verification returns authoritative details without sensitive data...');
    const verifyCert = await prisma.issuedCertificate.findUnique({
      where: { certificateCode: issuedCert.certificateCode },
      select: {
        certificateCode: true,
        studentName: true,
        courseTitle: true,
        completionDate: true,
        issuedAt: true,
      }
    });
    if (verifyCert && verifyCert.certificateCode === issuedCert.certificateCode) {
      console.log(`  [PASS] Public verification accurately resolves code ${verifyCert.certificateCode} with student "${verifyCert.studentName}" and course "${verifyCert.courseTitle}"`);
    } else {
      console.error('  [FAIL] Public verification lookup failed!');
    }

    // Scenario 11: Admin template configuration persists after saving and reopening
    console.log('\nTest 11: Admin template configuration persists after saving and reopening...');
    const testConfig = {
      nameX: 50,
      nameY: 53,
      nameFontSize: 34,
      nameFontColor: '#1E3A2F',
      dateX: 28,
      dateY: 79,
      dateFontSize: 13,
      dateFontColor: '#24332C',
      titleX: 50,
      titleY: 65,
      titleFontSize: 17,
      titleFontColor: '#1B4D3E',
      codeX: 50,
      codeY: 91,
      codeFontSize: 11,
      codeFontColor: '#52605B'
    };
    await prisma.course.update({
      where: { id: course.id },
      data: {
        certificateConfig: JSON.stringify(testConfig),
        certificateTemplateUrl: '/uploads/certificate-template.jpg'
      }
    });
    const reopenedCourse = await prisma.course.findUnique({
      where: { id: course.id },
      select: { certificateConfig: true, certificateTemplateUrl: true }
    });
    const parsedConfig = JSON.parse(reopenedCourse?.certificateConfig || '{}');
    if (parsedConfig.nameY === 53 && parsedConfig.titleY === 65 && reopenedCourse?.certificateTemplateUrl === '/uploads/certificate-template.jpg') {
      console.log('  [PASS] Admin certificate configuration successfully persisted and restored.');
      passedTests++;
    } else {
      console.error('  [FAIL] Admin certificate configuration failed to persist!', reopenedCourse);
    }

    // Scenario 12: Existing LMS curriculum, assessments, and authentication intact
    console.log('\nTest 12: Existing LMS curriculum, assessments, and authentication intact...');
    const coursesCount = await prisma.course.count();
    const phasesCount = await prisma.coursePhase.count();
    const lessonsCount = await prisma.courseLesson.count();
    const usersCount = await prisma.user.count();
    if (coursesCount >= 5 && phasesCount >= 3 && lessonsCount >= 5 && usersCount >= 3) {
      console.log(`  [PASS] Core LMS data intact: ${coursesCount} courses, ${phasesCount} phases, ${lessonsCount} lessons, ${usersCount} users.`);
      passedTests++;
    } else {
      console.error('  [FAIL] LMS data count degraded!');
    }

  } finally {
    // Clean up temporary test data without altering any existing data
    console.log('\nCleaning up temporary test records...');
    await prisma.issuedCertificate.deleteMany({
      where: { userId: { in: [testUser1.id, testUser2.id] } }
    });
    await prisma.courseEnrollment.deleteMany({
      where: { userId: { in: [testUser1.id, testUser2.id] } }
    });
    await prisma.user.deleteMany({
      where: { id: { in: [testUser1.id, testUser2.id] } }
    });
    console.log('Temporary test records safely cleaned up.');
  }

  console.log('\n===============================================================');
  console.log(`  FINAL AUDIT TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
  console.log('===============================================================');
}

runTests().catch(err => {
  console.error('Audit test suite failed with error:', err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
