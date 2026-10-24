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

async function runHighlightingAudit() {
  console.log('===============================================================');
  console.log('  FAIRO LMS — COURSE OVERVIEW UI & ACTIVE HIGHLIGHTING AUDIT   ');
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
    // 1. Keep the Top Navigation Bar Unchanged
    // -----------------------------------------------------------------
    console.log('--- 1. Top Navigation Bar Verification ---');
    const overviewRes = await request(`/courses/${courseSlug}`);
    assert(overviewRes.statusCode === 200, `GET /courses/${courseSlug} returns 200`);
    const overviewHtml = stripScripts(overviewRes.body);

    assert(overviewHtml.includes('FAIRO') || overviewHtml.includes('logo'), 'Top navigation includes FAIRO logo/wordmark');
    assert(overviewHtml.includes('/updates') || overviewHtml.includes('Updates'), 'Top navigation includes Updates link');
    assert(overviewHtml.includes('/stuff') || overviewHtml.includes('Stuff'), 'Top navigation includes Stuff link');
    assert(overviewHtml.includes('/courses') || overviewHtml.includes('Courses'), 'Top navigation includes Courses link');
    assert(overviewHtml.includes('/about') || overviewHtml.includes('About'), 'Top navigation includes About link');
    assert(overviewHtml.includes('/contact') || overviewHtml.includes('Contact'), 'Top navigation includes Contact link');

    // -----------------------------------------------------------------
    // 2. Course Overview — Show Only Main Course Card
    // -----------------------------------------------------------------
    console.log('\n--- 2. Main Course Information Card Verification ---');
    assert(overviewHtml.includes('Applied AI Engineering'), 'Main card displays course title');
    assert(
      overviewHtml.includes('A rigorous, systems-oriented masterclass') ||
      overviewHtml.includes('transformer internals'),
      'Main card displays course description/subheading'
    );
    assert(overviewHtml.includes('id="start-course-btn"'), 'Main card displays prominent Start button');
    assert(overviewHtml.includes('Curriculum Progression'), 'Main card displays curriculum progression indicator');
    assert(overviewHtml.includes('bg-[var(--evergreen)] transition-all'), 'Main card displays progression progress bar');

    // -----------------------------------------------------------------
    // 3. Preserve All Sections Below Main Course Card
    // -----------------------------------------------------------------
    console.log('\n--- 3. Preserve Sections Below Main Course Card ---');
    assert(
      overviewHtml.includes('Course Curriculum &amp; Milestones') ||
      overviewHtml.includes('Course Curriculum & Milestones'),
      'Preserved "Course Curriculum & Milestones" section below card'
    );
    assert(overviewHtml.includes('Learning Phases'), 'Section header displays "Learning Phases"');
    assert(overviewHtml.includes('Phase 1'), 'Displays Phase 1 card');
    assert(overviewHtml.includes('Phase 2'), 'Displays Phase 2 card');
    assert(overviewHtml.includes('Phase 3'), 'Displays Phase 3 card');
    assert(overviewHtml.includes('id="final-assessment"'), 'Preserved "Final Graded Assessment" section below curriculum');
    assert(overviewHtml.includes('id="course-certificate"'), 'Preserved "Course Certificate" section below final assessment');

    // -----------------------------------------------------------------
    // 4. Active Phase Highlighting (Default / Phase 1)
    // -----------------------------------------------------------------
    console.log('\n--- 4. Active Phase Highlighting (Phase 1 Default Active) ---');
    assert(
      overviewHtml.includes('Active Phase') || overviewHtml.includes('aria-current="true"'),
      'An active phase is rendered with active indicator'
    );
    assert(
      overviewHtml.includes('border-2 border-[var(--evergreen)] bg-[var(--mint)]/20'),
      'Active phase styled in FAIRO evergreen border & mint background'
    );

    // -----------------------------------------------------------------
    // 5. Switching Active Phase (Phase 1 -> Phase 2)
    // -----------------------------------------------------------------
    console.log('\n--- 5. Switching Active Phase (Move Active Highlight to Phase 2) ---');
    const phase2OverviewRes = await request(`/courses/${courseSlug}?phase=phase-2-rag-and-vector-databases`);
    assert(phase2OverviewRes.statusCode === 200, 'GET /courses/[courseSlug]?phase=phase-2 returns 200');
    const phase2Html = stripScripts(phase2OverviewRes.body);

    // Verify Phase 2 is now the active region
    const phase2CardMatch = phase2Html.match(/aria-label="Phase 2:[^"]*"[^>]*aria-current="true"/);
    assert(phase2CardMatch !== null, 'Phase 2 is now marked as active phase (aria-current="true")');

    // Verify Phase 1 is now neutral (not active)
    const phase1CardMatch = phase2Html.match(/aria-label="Phase 1:[^"]*"[^>]*aria-current="false"/);
    assert(phase1CardMatch !== null, 'Phase 1 active highlight removed (aria-current="false")');

    // -----------------------------------------------------------------
    // 6. Active Topic Highlighting
    // -----------------------------------------------------------------
    console.log('\n--- 6. Active Topic Highlighting Inside Phase ---');
    const topic1OverviewRes = await request(
      `/courses/${courseSlug}?phase=phase-1-neural-foundations&topic=tokenization-and-embeddings`
    );
    assert(topic1OverviewRes.statusCode === 200, 'GET with topic query returns 200');
    const topic1Html = stripScripts(topic1OverviewRes.body);

    // Topic 1 should be active
    const topic1Match = topic1Html.match(/aria-label="Topic 1:[^"]*"[^>]*aria-pressed="true"/);
    assert(topic1Match !== null, 'Topic 1 is highlighted in active state (aria-pressed="true")');
    assert(topic1Html.includes('Selected') && topic1Html.includes('bg-[var(--evergreen)] text-white'), 'Active topic displays "Selected" FAIRO green badge');

    // -----------------------------------------------------------------
    // 7. Selecting Another Topic in Phase
    // -----------------------------------------------------------------
    console.log('\n--- 7. Selecting Another Topic in Phase (Move Highlight to Topic 2) ---');
    const topic2OverviewRes = await request(
      `/courses/${courseSlug}?phase=phase-1-neural-foundations&topic=transformer-architecture-self-attention`
    );
    const topic2Html = stripScripts(topic2OverviewRes.body);

    const topic2Match = topic2Html.match(/aria-label="Topic 2:[^"]*"[^>]*aria-pressed="true"/);
    assert(topic2Match !== null, 'Topic 2 is now highlighted in active state (aria-pressed="true")');

    const topic1UnselectedMatch = topic2Html.match(/aria-label="Topic 1:[^"]*"[^>]*aria-pressed="false"/);
    assert(topic1UnselectedMatch !== null, 'Topic 1 active highlight removed (aria-pressed="false")');

    // -----------------------------------------------------------------
    // 8. Switching Phase Ensures Topic Consistency
    // -----------------------------------------------------------------
    console.log('\n--- 8. Phase Switch Updates Topic Consistency ---');
    const phase2TopicRes = await request(
      `/courses/${courseSlug}?phase=phase-2-rag-and-vector-databases&topic=chunking-and-ingestion-pipelines`
    );
    const phase2TopicHtml = stripScripts(phase2TopicRes.body);

    const p2CardActive = phase2TopicHtml.match(/aria-label="Phase 2:[^"]*"[^>]*aria-current="true"/);
    assert(p2CardActive !== null, 'Phase 2 active highlight active');
    const chunkingTopicActive = phase2TopicHtml.match(/aria-label="Topic 1:[^"]*"[^>]*aria-pressed="true"/);
    assert(chunkingTopicActive !== null, 'Topic inside newly selected Phase 2 is highlighted in active green');

    // -----------------------------------------------------------------
    // 9. Existing Functionality & Assessment / Certificate Rules
    // -----------------------------------------------------------------
    console.log('\n--- 9. Existing Navigation, Assessments & Certificate Verification ---');
    // Direct lesson navigation still works
    const lessonRes = await request(
      `/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings/bpe-and-vocabulary-craft`
    );
    assert(lessonRes.statusCode === 200, 'Direct lesson route returns 200');
    assert(stripScripts(lessonRes.body).includes('Vocabulary Craft'), 'Lesson content renders correctly');

    // Certificate access gating
    const unauthCert = await request(`/courses/${courseSlug}/certificate`);
    assert(unauthCert.statusCode === 307 || unauthCert.statusCode === 302, 'Unauthenticated certificate access redirects');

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

runHighlightingAudit();
