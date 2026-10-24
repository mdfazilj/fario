const http = require('http');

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

async function runLayoutAudit() {
  console.log('===============================================================');
  console.log('  FAIRO LMS — FULL-SCREEN LEARNING LAYOUT AUDIT                ');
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
    // 1. Full-Screen Layout & Margin Removal
    // -----------------------------------------------------------------
    console.log('--- 1. Full-Screen Layout & Outer Margin Verification ---');
    const overviewRes = await request(`/courses/${courseSlug}`);
    assert(overviewRes.statusCode === 200, `GET /courses/${courseSlug} returns 200`);
    const overviewHtml = stripScripts(overviewRes.body);

    assert(!overviewHtml.includes('max-w-7xl mx-auto'), 'Unnecessary max-w-7xl restriction removed from learning layout');
    assert(overviewHtml.includes('w-full') && (overviewHtml.includes('xl:px-8') || overviewHtml.includes('lg:px-6')), 'Course workspace uses full width with clean responsive padding');
    assert(overviewHtml.includes('flex flex-col lg:flex-row'), 'Flexible responsive two-column layout applied');

    // -----------------------------------------------------------------
    // 2. Left Sidebar Space & Dimensions
    // -----------------------------------------------------------------
    console.log('\n--- 2. Left Sidebar Width & Scrollability ---');
    assert(
      overviewHtml.includes('w-72 xl:w-80') || overviewHtml.includes('w-80') || overviewHtml.includes('w-[300px]'),
      'Dedicated left sidebar configured with 280-320px target width (w-72 xl:w-80)'
    );
    assert(overviewHtml.includes('shrink-0'), 'Sidebar prevented from shrinking awkwardly when content is large');
    assert(overviewHtml.includes('sticky top-20'), 'Sidebar sticks under top navigation for comfortable access');
    assert(
      overviewHtml.includes('h-[calc(100vh-5.5rem)]') || overviewHtml.includes('h-[calc(100vh-6rem)]'),
      'Sidebar uses available viewport height'
    );
    assert(
      overviewHtml.includes('overflow-y-auto') && overviewHtml.includes('custom-scrollbar'),
      'Sidebar navigation tree independently scrollable'
    );

    // -----------------------------------------------------------------
    // 3. Right Content Area Workspace
    // -----------------------------------------------------------------
    console.log('\n--- 3. Right Content Area Workspace (Full Remaining Width) ---');
    assert(overviewHtml.includes('flex-1 min-w-0 w-full'), 'Main content column set to flex-1 min-w-0 w-full to fill remaining space');

    const lessonRes = await request(`/courses/${courseSlug}/phase-1-neural-foundations/tokenization-and-embeddings/bpe-and-vocabulary-craft`);
    assert(lessonRes.statusCode === 200, 'Lesson route returns 200');
    const lessonHtml = stripScripts(lessonRes.body);

    assert(lessonHtml.includes('prose-fairo max-w-none'), 'Lesson prose allows full horizontal expansion (max-w-none)');
    assert(lessonHtml.includes('flex-1 min-w-0 w-full'), 'Lesson container fills full available width');

    // -----------------------------------------------------------------
    // 4. Mobile Responsiveness & Drawer
    // -----------------------------------------------------------------
    console.log('\n--- 4. Mobile Responsiveness & Navigation Drawer ---');
    assert(overviewHtml.includes('lg:hidden') && overviewHtml.includes('Course Navigation'), 'Mobile header toggle provided for small viewports');
    assert(overviewHtml.includes('hidden lg:block'), 'Sidebar cleanly collapses on mobile and displays on desktop');
    assert(
      overviewHtml.includes('Course Navigation') && overviewHtml.includes('lg:hidden'),
      'Mobile navigation drawer toggle present in DOM'
    );

    // -----------------------------------------------------------------
    // 5. Existing Functionality Preserved
    // -----------------------------------------------------------------
    console.log('\n--- 5. Preserve Functionality, Assessments & Certificates ---');
    assert(overviewHtml.includes('Applied AI Engineering'), 'Course title intact');
    assert(overviewHtml.includes('id="start-course-btn"'), 'Start button intact');
    assert(overviewHtml.includes('Final Graded Assessment'), 'Final Graded Assessment navigation intact');
    assert(overviewHtml.includes('Course Certificate'), 'Course Certificate navigation intact');

    const finalAssessRes = await request(`/courses/${courseSlug}/final-assessment`);
    assert(finalAssessRes.statusCode === 200, 'Final assessment page returns 200');

    const unauthCert = await request(`/courses/${courseSlug}/certificate`);
    assert(unauthCert.statusCode === 307 || unauthCert.statusCode === 302, 'Unauthenticated certificate access protected');

  } catch (err) {
    console.error('Audit execution error:', err);
  }

  console.log(`\n===============================================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} tests passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`===============================================================\n`);

  process.exit(passed === total ? 0 : 1);
}

runLayoutAudit();
