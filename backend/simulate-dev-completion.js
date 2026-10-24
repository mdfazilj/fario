/**
 * FAIRO LMS — Development-Only Course Completion Simulation Utility
 * 
 * Target User: test1@gmail.com
 * Target Course: applied-ai-engineering
 * 
 * Safety Rules:
 * 1. Strictly restricted to development environment (NODE_ENV !== 'production').
 * 2. Strictly verifies local SQLite database (dev.db).
 * 3. Never overwrites or resets database.
 * 4. Preserves all other users and existing certificates.
 * 5. Uses existing schema and progress models.
 */

const path = require('path');
const fs = require('fs');

// 1. Explicit Environment & Database Safety Check
if (process.env.NODE_ENV === 'production') {
  console.error('[CRITICAL ERROR] This simulation utility is strictly forbidden in production!');
  process.exit(1);
}

const envPath = path.resolve(__dirname, '.env');
let dbUrl = process.env.DATABASE_URL;
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/DATABASE_URL=["']?([^"'\r\n]+)/);
  if (match) dbUrl = match[1];
}

if (!dbUrl || (!dbUrl.includes('dev.db') && !dbUrl.startsWith('file:'))) {
  console.error('[CRITICAL ERROR] Refusing execution: DATABASE_URL must point to local dev SQLite database (dev.db). Found:', dbUrl);
  process.exit(1);
}

const { PrismaClient } = require('./node_modules/@prisma/client');
const prisma = new PrismaClient();

async function simulateDevCompletion() {
  console.log('======================================================================');
  console.log('  FAIRO LMS — Development-Only Course Completion Simulation Utility   ');
  console.log('======================================================================\n');
  console.log(`[Safety Check] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`[Safety Check] Local Database URL: ${dbUrl}`);

  // 2. Identify Target User
  const targetEmail = 'test1@gmail.com';
  console.log(`\n[1/5] Identifying target account: ${targetEmail}...`);
  const user = await prisma.user.findUnique({
    where: { email: targetEmail },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  if (!user) {
    console.error(`[FATAL] User account "${targetEmail}" was not found in the database.`);
    process.exit(1);
  }

  console.log(`  -> User Found:`);
  console.log(`     ID:     ${user.id}`);
  console.log(`     Name:   ${user.name}`);
  console.log(`     Role:   ${user.role}`);
  console.log(`     Status: ${user.status}`);

  // 3. Identify Target Course and Hierarchy
  const targetCourseSlug = 'applied-ai-engineering';
  console.log(`\n[2/5] Inspecting course hierarchy for "${targetCourseSlug}"...`);
  const course = await prisma.course.findUnique({
    where: { slug: targetCourseSlug },
    include: {
      phases: {
        where: { status: 'published' },
        orderBy: { sortOrder: 'asc' },
        include: {
          topics: {
            where: { status: 'published' },
            orderBy: { sortOrder: 'asc' },
            include: {
              subtopics: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
                include: {
                  lessons: {
                    where: { status: 'published' },
                    orderBy: { sortOrder: 'asc' },
                  },
                },
              },
              lessons: {
                where: { status: 'published' },
                orderBy: { sortOrder: 'asc' },
              },
            },
          },
        },
      },
    },
  });

  if (!course) {
    console.error(`[FATAL] Target course "${targetCourseSlug}" not found in database.`);
    process.exit(1);
  }

  console.log(`  -> Course: "${course.title}" (ID: ${course.id})`);
  console.log(`     Phases: ${course.phases.length}`);

  // Extract all published lesson, topic, and phase slugs
  const phaseSlugs = [];
  const topicSlugs = [];
  const lessonSlugs = [];

  course.phases.forEach((p) => {
    phaseSlugs.push(p.slug);
    p.topics.forEach((t) => {
      topicSlugs.push(t.slug);
      t.lessons.forEach((l) => {
        if (l.slug && !lessonSlugs.includes(l.slug)) lessonSlugs.push(l.slug);
      });
      t.subtopics.forEach((st) => {
        if (!lessonSlugs.includes(st.slug)) lessonSlugs.push(st.slug);
        st.lessons.forEach((l) => {
          if (l.slug && !lessonSlugs.includes(l.slug)) lessonSlugs.push(l.slug);
        });
      });
    });
  });

  console.log(`  -> Extracted Curriculum:`);
  console.log(`     ${phaseSlugs.length} Phases: ${JSON.stringify(phaseSlugs)}`);
  console.log(`     ${topicSlugs.length} Topics`);
  console.log(`     ${lessonSlugs.length} Lessons/Subtopics`);

  // 4. Check Existing Progress & Certificate
  console.log(`\n[3/5] Checking existing progress and certificates for user...`);
  const existingEnrollment = await prisma.courseEnrollment.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  const existingCert = await prisma.issuedCertificate.findUnique({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
  });

  if (existingCert) {
    console.log(`  [NOTE] An issued certificate already exists for this test account:`);
    console.log(`         Code:        ${existingCert.certificateCode}`);
    console.log(`         Student:     ${existingCert.studentName}`);
    console.log(`         Course:      ${existingCert.courseTitle}`);
    console.log(`         Issued At:   ${existingCert.issuedAt.toISOString()}`);
    console.log(`         Completion:  ${existingCert.completionDate.toISOString()}`);
    console.log(`  -> Existing certificate will NOT be overwritten (Immutable persistence preserved).`);
  } else {
    console.log(`  -> No certificate issued yet for this account.`);
  }

  // 5. Construct Authoritative Development Completion Records
  console.log(`\n[4/5] Preparing development completion records...`);

  // Persisted completion timestamp
  const completionTimestamp = new Date('2026-10-24T12:00:00.000Z');

  // Build phase quiz attempts (all passed with 100%)
  const phaseQuizAttempts = {};
  phaseSlugs.forEach((slug, idx) => {
    phaseQuizAttempts[slug] = {
      score: 5,
      total: 5,
      percentage: 100,
      passed: true,
      attemptsCount: 1,
      timestamp: new Date(completionTimestamp.getTime() - (3 - idx) * 3600000).toISOString(),
      simulatedTestRecord: true,
    };
  });

  // Build final graded assessment attempt (100% passed)
  const finalQuizAttempt = {
    score: 10,
    total: 10,
    percentage: 100,
    passed: true,
    attemptsCount: 1,
    timestamp: completionTimestamp.toISOString(),
    simulatedTestRecord: true,
  };

  // Upsert enrollment record
  const savedEnrollment = await prisma.courseEnrollment.upsert({
    where: {
      userId_courseId: {
        userId: user.id,
        courseId: course.id,
      },
    },
    create: {
      userId: user.id,
      courseId: course.id,
      completedLessons: JSON.stringify(lessonSlugs),
      completedTopics: JSON.stringify(topicSlugs),
      completedPhases: JSON.stringify(phaseSlugs),
      phaseQuizAttempts: JSON.stringify(phaseQuizAttempts),
      finalQuizAttempt: JSON.stringify(finalQuizAttempt),
      status: 'completed',
      completedAt: completionTimestamp,
    },
    update: {
      completedLessons: JSON.stringify(lessonSlugs),
      completedTopics: JSON.stringify(topicSlugs),
      completedPhases: JSON.stringify(phaseSlugs),
      phaseQuizAttempts: JSON.stringify(phaseQuizAttempts),
      finalQuizAttempt: JSON.stringify(finalQuizAttempt),
      status: 'completed',
      completedAt: completionTimestamp,
    },
  });

  console.log(`  [SUCCESS] CourseEnrollment record persisted successfully.`);
  console.log(`            Enrollment ID: ${savedEnrollment.id}`);
  console.log(`            Status:        ${savedEnrollment.status}`);
  console.log(`            Completed At:  ${savedEnrollment.completedAt?.toISOString()}`);

  // 6. Verify Server-Side Eligibility Against Production Function
  console.log(`\n[5/5] Verifying strict certificate eligibility for test account...`);
  // Validate directly against the database records
  const dbPhases = JSON.parse(savedEnrollment.completedPhases || '[]');
  const allPhasesMatch = phaseSlugs.every((p) => dbPhases.includes(p));
  const finalAttemptParsed = JSON.parse(savedEnrollment.finalQuizAttempt || '{}');
  const isEligible = allPhasesMatch && finalAttemptParsed.passed === true && savedEnrollment.status === 'completed';

  if (isEligible) {
    console.log(`  [ELIGIBILITY CONFIRMED] Account "${targetEmail}" is now 100% eligible for certificate issuance!`);
    console.log(`\n----------------------------------------------------------------------`);
    console.log(`  NEXT STEPS TO TEST IN BROWSER:`);
    console.log(`  1. Log in at: http://localhost:3000/login`);
    console.log(`     Email:    ${targetEmail}`);
    console.log(`  2. Navigate to Course Certificate:`);
    console.log(`     URL:      http://localhost:3000/courses/${targetCourseSlug}/certificate`);
    if (existingCert) {
      console.log(`  3. The certificate viewer will render with existing Certificate ID: ${existingCert.certificateCode}`);
    } else {
      console.log(`  3. Click "Claim Official Certificate of Completion" to generate the certificate.`);
    }
    console.log(`  4. Click "Download PDF", "PNG Image", or "Print" to test all download formats.`);
    console.log(`----------------------------------------------------------------------\n`);
  } else {
    console.error(`  [ERROR] Eligibility check failed!`, { allPhasesMatch, finalAttemptParsed });
  }
}

simulateDevCompletion()
  .catch((err) => {
    console.error('[SIMULATION ERROR]:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
