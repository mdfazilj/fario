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

function stripScripts(html) {
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

async function runNavigationAudit() {
  console.log('===============================================================');
  console.log('  FAIRO LMS — COURSE OVERVIEW & TOPIC/LESSON NAVIGATION AUDIT  ');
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
    const courseSlug = 'applied-ai-engineering';

    // -----------------------------------------------------------------
    // 1. Initial State: Course Overview Screen
    // -----------------------------------------------------------------
    console.log('--- 1. Course Overview Screen (Initial State) ---');
    const overviewRes = await request(`/courses/${courseSlug}`);
    assert(overviewRes.statusCode === 200, `GET /courses/${courseSlug} returns 200`);
    const overviewHtml = stripScripts(overviewRes.body);

    // Main card elements present
    assert(overviewHtml.includes('Applied AI Engineering'), 'Main card contains course title');
    assert(overviewHtml.includes('transformer internals') || overviewHtml.includes('masterclass'), 'Main card contains subheading/description');
    assert(overviewHtml.includes('id="start-course-btn"'), 'Main card contains prominent Start button');
    assert(overviewHtml.includes('Curriculum Progression'), 'Main card contains progression indicator');
    assert(overviewHtml.includes('bg-[var(--evergreen)] transition-all'), 'Main card contains progress bar');

    // Redundant sections REMOVED from overview
    assert(!overviewHtml.includes('id="curriculum-milestones"'), 'Curriculum topic cards section NOT rendered on initial overview');
    assert(!overviewHtml.includes('id="final-assessment"'), 'Final Graded Assessment section NOT rendered on initial overview');
    assert(!overviewHtml.includes('id="course-certificate"'), 'Course Certificate section NOT rendered on initial overview');
    assert(!overviewHtml.includes('Topics in this Phase'), 'No topic cards rendered in main content area');

    // -----------------------------------------------------------------
    // 2. Left Sidebar Curriculum Navigation
    // -----------------------------------------------------------------
    console.log('\n--- 2. Left Sidebar Hierarchy & Navigation ---');
    assert(overviewHtml.includes('Phase 1'), 'Sidebar contains Phase 1');
    assert(overviewHtml.includes('Phase 2'), 'Sidebar contains Phase 2');
    assert(overviewHtml.includes('Phase 3'), 'Sidebar contains Phase 3');
    assert(overviewHtml.includes('Tokenization &amp; Vector Embeddings') || overviewHtml.includes('Tokenization & Vector Embeddings'), 'Sidebar expands Phase 1 and shows its topics');
    assert(overviewHtml.includes('Grade and Assessment'), 'Sidebar contains Grade and Assessment section');
    assert(overviewHtml.includes('/courses/applied-ai-engineering/final-assessment'), 'Sidebar links to dedicated Final Graded Assessment page');
    assert(overviewHtml.includes('/courses/applied-ai-engineering/certificate'), 'Sidebar links to dedicated Course Certificate page');

    // -----------------------------------------------------------------
    // 3. Start Button Workflow
    // -----------------------------------------------------------------
    console.log('\n--- 3. Start Button Workflow ---');
    const expectedFirstLesson = `/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings/bpe-and-vocabulary-craft`;
    assert(overviewHtml.includes(`href="${expectedFirstLesson}"`), `Start button targets first valid lesson (${expectedFirstLesson})`);

    // -----------------------------------------------------------------
    // 4. Subtopic Selected: Main Area Shows Lesson Content Only
    // -----------------------------------------------------------------
    console.log('\n--- 4. Subtopic Selected (Dedicated Lesson Content) ---');
    const lessonRes = await request(expectedFirstLesson);
    assert(lessonRes.statusCode === 200, 'First lesson route returns 200');
    const lessonHtml = stripScripts(lessonRes.body);

    assert(lessonHtml.includes('Vocabulary Craft'), 'Displays selected lesson title');
    assert(lessonHtml.includes('Byte-Pair Encoding') || lessonHtml.includes('tokenization'), 'Displays actual lesson content');
    // Does not render other topics' or subtopics' content alongside it
    assert(!lessonHtml.includes('Document Chunking and Vector Databases masterclass'), 'Does not render unrelated phase content');

    // -----------------------------------------------------------------
    // 5. Standalone Topic Selected (No subtopics -> Direct lesson)
    // -----------------------------------------------------------------
    console.log('\n--- 5. Standalone Topic (Direct Lesson Action) ---');
    const standaloneRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations/pretraining-and-alignment`);
    assert(standaloneRes.statusCode === 200, 'Standalone topic route returns 200');
    const standaloneHtml = stripScripts(standaloneRes.body);
    assert(standaloneHtml.includes('Model Pretraining &amp; Alignment') || standaloneHtml.includes('Model Pretraining & Alignment'), 'Standalone lesson displays title');
    assert(!standaloneHtml.includes('Learning Subtopics'), 'Does not render subtopic card grid');

    // -----------------------------------------------------------------
    // 6. Topic with Subtopics Selected (Sidebar Only)
    // -----------------------------------------------------------------
    console.log('\n--- 6. Topic with Subtopics Screen ---');
    const multiTopicRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings`);
    assert(multiTopicRes.statusCode === 200, 'Multi-subtopic topic route returns 200');
    const multiTopicHtml = stripScripts(multiTopicRes.body);
    assert(multiTopicHtml.includes('Explore Subtopics in Sidebar'), 'Prompt instructs user to choose subtopics from left sidebar');
    assert(!multiTopicHtml.includes('Subtopic 1') && !multiTopicHtml.includes('btn-evergreen px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 rounded-control'), 'No subtopic card grid rendered in main content area');

    // -----------------------------------------------------------------
    // 7. Final Graded Assessment Dedicated Page
    // -----------------------------------------------------------------
    console.log('\n--- 7. Dedicated Final Graded Assessment Page ---');
    const finalAssessRes = await request(`/courses/${courseSlug}/final-assessment`);
    assert(finalAssessRes.statusCode === 200, 'Final Graded Assessment page returns 200');
    const finalAssessHtml = stripScripts(finalAssessRes.body);
    assert(finalAssessHtml.includes('Final Exam Locked') || finalAssessHtml.includes('Capstone'), 'Renders Final Graded Assessment state with sequential locking info');

    // -----------------------------------------------------------------
    // 8. Course Certificate Dedicated Page
    // -----------------------------------------------------------------
    console.log('\n--- 8. Dedicated Course Certificate Page ---');
    const unauthCert = await request(`/courses/${courseSlug}/certificate`);
    assert(unauthCert.statusCode === 307 || unauthCert.statusCode === 302, 'Unauthenticated certificate request redirects to login');

    // Test with student session
    const studentUser = await prisma.user.findFirst({
      where: { email: 'student.ai@fairo.org' },
    });
    if (studentUser) {
      const studentToken = createToken(studentUser);
      const authCert = await request(`/courses/${courseSlug}/certificate`, {
        headers: {
          Cookie: `fairo_token=${studentToken}`,
        },
      });
      assert(authCert.statusCode === 200, 'Authenticated certificate request returns 200');
      const authCertHtml = stripScripts(authCert.body);
      assert(authCertHtml.includes('Certificate'), 'Renders certificate content in main area');
    }

  } catch (err) {
    console.error('Audit execution error:', err);
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n===============================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} tests passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`===============================================================\n`);

  process.exit(passed === total ? 0 : 1);
}

runNavigationAudit();
