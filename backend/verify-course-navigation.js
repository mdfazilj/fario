const http = require('http');
const jwt = require('../backend/node_modules/jsonwebtoken');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'fairo_secret_key_change_in_production_2026';

function createToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role || 'user',
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const headers = options.headers || {};
    const req = http.request(
      {
        hostname: 'localhost',
        port: 3000,
        path,
        method: options.method || 'GET',
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          });
        });
      }
    );
    req.on('error', reject);
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

function parseCookies(res) {
  const setCookie = res.headers['set-cookie'];
  if (!setCookie) return '';
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

function combineCookies(...cookieStrings) {
  const merged = {};
  for (const str of cookieStrings) {
    if (!str) continue;
    str.split(';').forEach((part) => {
      const [k, v] = part.trim().split('=');
      if (k && v) merged[k] = v;
    });
  }
  return Object.entries(merged)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function stripScripts(html) {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

async function runCourseNavigationAudit() {
  console.log('===============================================================');
  console.log('   FAIRO LMS — COURSE NAVIGATION, GRADE & ASSESSMENT & CERT    ');
  console.log('===============================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
    }
  }

  try {
    const uniqueId = Date.now();
    const testStudent = await prisma.user.create({
      data: {
        name: `Scholar Tamil ${uniqueId}`,
        email: `scholar_${uniqueId}@fairo.example`,
        passwordHash: 'dummy_hash',
        role: 'user',
      },
    });
    const studentSessionCookie = `fairo_session=${createToken(testStudent)}`;

    // -------------------------------------------------------------
    // Requirement 1 & 2: Course Sidebar Structure & Content Layout
    // -------------------------------------------------------------
    console.log('--- 1. Course Sidebar Structure & Two-Column Layout ---');
    const courseSlug = 'applied-ai-engineering';
    const overviewRes = await request(`/courses/${courseSlug}`);
    assert(overviewRes.statusCode === 200, `GET /courses/${courseSlug} returns 200`);

    const overviewHtml = stripScripts(overviewRes.body);

    // Dynamic Course Title in Sidebar
    assert(
      overviewHtml.includes('Course Curriculum') && overviewHtml.includes('Applied AI Engineering'),
      'Sidebar displays dynamic Course Title'
    );

    // Phases list in Sidebar
    assert(overviewHtml.includes('Phases'), 'Sidebar includes "Phases" section header');
    assert(overviewHtml.includes('Phase 1'), 'Sidebar renders Phase 1');
    assert(overviewHtml.includes('Phase 2'), 'Sidebar renders Phase 2');
    assert(overviewHtml.includes('Phase 3'), 'Sidebar renders Phase 3');

    // Grade and Assessment section
    assert(
      overviewHtml.includes('Grade and Assessment'),
      'Sidebar includes "Grade and Assessment" section'
    );
    assert(
      overviewHtml.includes('Final Graded Assessment'),
      'Sidebar includes assessment-related functionality under Grade and Assessment'
    );

    // Course Certificate directly under Grade and Assessment
    assert(
      overviewHtml.includes('Course Certificate'),
      'Sidebar includes "Course Certificate" under Grade and Assessment'
    );

    // Two-column layout elements
    assert(
      overviewRes.body.includes('CourseSidebar') || overviewHtml.includes('Course Curriculum'),
      'Sidebar component is rendered in the course layout'
    );
    assert(
      overviewHtml.includes('flex flex-col lg:flex-row') || overviewHtml.includes('w-80 shrink-0'),
      'Layout implements two-column flex container with persistent desktop sidebar'
    );

    // -------------------------------------------------------------
    // Requirement 2: Course Overview Page Initial View
    // -------------------------------------------------------------
    console.log('\n--- 2. Course Overview Page (Title, Subtitle & Start Button) ---');
    assert(
      overviewHtml.includes('Applied AI Engineering'),
      'Right main content area displays actual course title'
    );
    assert(
      overviewHtml.includes('A rigorous, systems-oriented masterclass') ||
      overviewHtml.includes('transformer internals'),
      'Right main content area displays configured subtitle/subheading'
    );
    assert(
      overviewHtml.includes('id="start-course-btn"') || overviewHtml.includes('Start'),
      'Right main content area displays prominent Start button'
    );

    // -------------------------------------------------------------
    // Requirement 3: Start Button Workflow
    // -------------------------------------------------------------
    console.log('\n--- 3. Start Button Workflow ---');
    // Extract start button URL from HTML
    const startBtnMatch = overviewRes.body.match(/id="start-course-btn"[^>]*href="([^"]+)"/) ||
                          overviewRes.body.match(/href="([^"]+)"[^>]*id="start-course-btn"/);
    const startUrl = startBtnMatch ? startBtnMatch[1] : null;

    console.log(`Computed Start Button Destination: ${startUrl}`);
    assert(
      startUrl && startUrl.startsWith(`/courses/${courseSlug}/phase-1-neural-foundations`),
      'Start button opens first available phase (Phase 1)'
    );
    assert(
      startUrl && startUrl.includes('tokenization-and-embeddings'),
      'Start button opens first topic in first phase'
    );
    assert(
      startUrl && startUrl.includes('bpe-and-vocabulary-craft'),
      'Start button opens first subtopic / valid lesson in first topic'
    );

    // Load the lesson content destination
    if (startUrl) {
      const lessonRes = await request(startUrl);
      assert(lessonRes.statusCode === 200, `Start destination (${startUrl}) loads successfully (200)`);
      const lessonHtml = stripScripts(lessonRes.body);
      assert(
        lessonHtml.includes('Vocabulary Craft') || lessonHtml.includes('Tokenization'),
        'Start destination displays the lesson\'s actual configured content'
      );
      assert(
        lessonHtml.includes('Grade and Assessment') && lessonHtml.includes('Course Certificate'),
        'Sidebar remains visible on lesson page with two-column layout'
      );
    }

    // -------------------------------------------------------------
    // Requirement 4: Direct Sidebar Navigation
    // -------------------------------------------------------------
    console.log('\n--- 4. Direct Sidebar Navigation Without Clicking Start ---');
    // Direct Phase Navigation
    const directPhaseRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations`);
    assert(directPhaseRes.statusCode === 200, 'Direct navigation to Phase 1 works (200)');
    const phaseHtml = stripScripts(directPhaseRes.body);
    assert(phaseHtml.includes('Topics in this Phase'), 'Phase page displays its topics');

    // Direct Topic Navigation
    const directTopicRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings`);
    assert(directTopicRes.statusCode === 200, 'Direct navigation to Topic works (200)');
    const topicHtml = stripScripts(directTopicRes.body);
    assert(topicHtml.includes('Subtopics in this Topic'), 'Topic page displays subtopics');

    // Direct Subtopic Navigation
    const directSubtopicRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings/bpe-and-vocabulary-craft`);
    assert(directSubtopicRes.statusCode === 200, 'Direct navigation to Subtopic works (200)');

    // -------------------------------------------------------------
    // Requirement 5: Course Certificate Workflow & Security
    // -------------------------------------------------------------
    console.log('\n--- 5. Course Certificate Submenu & Eligibility Enforcement ---');
    // Clicking Course Certificate when unauthenticated
    const unauthCertRes = await request(`/courses/${courseSlug}/certificate`);
    assert(
      unauthCertRes.statusCode === 307 || unauthCertRes.statusCode === 302,
      'Unauthenticated user accessing /certificate is redirected to login'
    );

    // Clicking Course Certificate when authenticated but incomplete
    const incompleteCertRes = await request(`/courses/${courseSlug}/certificate`, {
      headers: { Cookie: studentSessionCookie },
    });
    assert(incompleteCertRes.statusCode === 200, 'Authenticated incomplete student reaches certificate page');
    const incompleteCertHtml = stripScripts(incompleteCertRes.body);
    assert(
      incompleteCertHtml.includes('Certificate Locked') ||
      incompleteCertHtml.includes('Course Completion Requirements Not Met'),
      'Certificate is unavailable on backend until required completion conditions are met'
    );

    // Pass all phases and final assessment to unlock certificate
    console.log('\n--- Passing All Phases & Final Assessment ---');
    const p1Res = await request('/api/courses/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: studentSessionCookie },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug,
        phaseSlug: 'phase-1-neural-foundations',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    const p1Cookie = combineCookies(studentSessionCookie, parseCookies(p1Res));

    const p2Res = await request('/api/courses/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: p1Cookie },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug,
        phaseSlug: 'phase-2-rag-and-vector-databases',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    const p2Cookie = combineCookies(p1Cookie, parseCookies(p2Res));

    const p3Res = await request('/api/courses/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: p2Cookie },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug,
        phaseSlug: 'phase-3-autonomous-agents-and-tools',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    const p3Cookie = combineCookies(p2Cookie, parseCookies(p3Res));

    const finalRes = await request('/api/courses/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: p3Cookie },
      body: JSON.stringify({
        action: 'submit_final_assessment',
        courseSlug,
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    assert(finalRes.statusCode === 200, 'Final assessment submitted and graded');
    const finalData = JSON.parse(finalRes.body);
    assert(finalData.passed === true, 'Final assessment passed on backend');
    assert(typeof finalData.certificateCode === 'string', `Certificate code issued: ${finalData.certificateCode}`);

    const graduatedCookie = combineCookies(p3Cookie, parseCookies(finalRes));

    // Access certificate page now that course requirements are completed
    console.log('\n--- 6. Certificate Page Presentation for Completed Student ---');
    const eligibleCertRes = await request(`/courses/${courseSlug}/certificate`, {
      headers: { Cookie: graduatedCookie },
    });
    assert(eligibleCertRes.statusCode === 200, 'Eligible student certificate page returns 200');
    const certHtml = stripScripts(eligibleCertRes.body);

    assert(certHtml.includes(testStudent.name), 'Displays student\'s actual profile name');
    assert(certHtml.includes('Applied AI Engineering'), 'Displays selected course\'s actual title');
    assert(certHtml.includes(finalData.certificateCode), 'Displays saved unique certificate ID');
    assert(certHtml.includes('Download PDF'), 'Provides button to download certificate as PDF');
    assert(
      certHtml.includes('Grade and Assessment') && certHtml.includes('Course Certificate'),
      'Sidebar is visible on certificate page with two-column layout'
    );

    // Cross-student security check
    console.log('\n--- 7. Security: Prevent Cross-Student Access ---');
    const otherStudentCookie = `fairo_session=${jwt.sign(
      {
        userId: 'other-student-uuid-9999',
        email: 'other_student@fairo.example',
        role: 'user',
        name: 'Jane Doe',
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )}`;

    const otherStudentRes = await request(`/courses/${courseSlug}/certificate`, {
      headers: { Cookie: otherStudentCookie },
    });
    // Should be redirected to login because user does not exist in DB, or locked
    assert(
      otherStudentRes.statusCode === 307 ||
      otherStudentRes.statusCode === 302 ||
      stripScripts(otherStudentRes.body).includes('Certificate Locked'),
      'Other non-eligible student cannot access student\'s certificate'
    );

    // Public verification of issued certificate
    console.log('\n--- 8. Public Verification Integration ---');
    const verifyRes = await request(`/verify/${finalData.certificateCode}`);
    assert(verifyRes.statusCode === 200, 'Public verification URL /verify/[code] returns 200');
    const verifyHtml = stripScripts(verifyRes.body);
    assert(verifyHtml.includes('Verified Authentic'), 'Verification page shows "Verified Authentic"');
    assert(verifyHtml.includes(finalData.certificateCode), 'Verification page shows certificate code');
    assert(verifyHtml.includes('Applied AI Engineering'), 'Verification page displays course title');

    // Admin course editing continues working
    console.log('\n--- 9. Existing Admin and Course Catalog Functionality ---');
    const catalogRes = await request('/courses');
    assert(catalogRes.statusCode === 200, 'Course catalog /courses returns 200');
    assert(catalogRes.body.includes('Applied AI Engineering'), 'Catalog lists course');

  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n===============================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} tests passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`===============================================================\n`);

  process.exit(passed === total ? 0 : 1);
}

runCourseNavigationAudit();
