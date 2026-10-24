const http = require('http');
const jwt = require('../backend/node_modules/jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fairo_secret_key_change_in_production_2026';
const studentSessionCookie = `fairo_session=${jwt.sign(
  {
    userId: '0697fbd1-f496-4e81-bd5f-9f9886382be7',
    email: 'test_1792832774385_9519@fairo.example',
    role: 'user',
    name: 'முகமது ஃபாசில்',
  },
  JWT_SECRET,
  { expiresIn: '7d' }
)}`;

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

async function runTests() {
  console.log('=== FAIRO LMS END-TO-END VERIFICATION SUITE ===\n');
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
    // 1. Courses Page Heading & Course Catalog
    console.log('--- Test 1: Courses Page & Title ---');
    const coursesRes = await request('/courses');
    assert(coursesRes.statusCode === 200, 'Courses route /courses returns 200');
    assert(!coursesRes.body.includes('Courses and Strings'), 'Courses page does NOT say "Courses and Strings"');
    assert(coursesRes.body.includes('Courses'), 'Courses page title contains "Courses"');
    assert(coursesRes.body.includes('Applied AI Engineering'), 'AI Demo course appears in course catalog');

    // 2. Course Overview Screen
    console.log('\n--- Test 2: Screen B (Course Overview) ---');
    const overviewRes = await request('/courses/applied-ai-engineering');
    assert(overviewRes.statusCode === 200, 'Course Overview route /courses/applied-ai-engineering returns 200');
    assert(overviewRes.body.includes('Course Curriculum'), 'Course Overview displays Phases list');
    assert(overviewRes.body.includes('Phase 1'), 'Phase 1 is listed');
    assert(overviewRes.body.includes('Phase 2'), 'Phase 2 is listed');
    assert(overviewRes.body.includes('Phase 3'), 'Phase 3 is listed');
    assert(overviewRes.body.includes('Final Exam Locked') || overviewRes.body.includes('Final Graded Assessment'), 'Final Assessment section is present');

    // 3. Phase 1 Details Screen (Accessible by default)
    console.log('\n--- Test 3: Screen C (Phase Details) ---');
    const phase1Res = await request('/courses/applied-ai-engineering/phase-1-neural-foundations');
    assert(phase1Res.statusCode === 200, 'Phase 1 details returns 200');
    assert(phase1Res.body.includes('Tokenization'), 'Phase 1 shows its own topic');
    const visiblePhase1Html = phase1Res.body.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    assert(!visiblePhase1Html.includes('Document Chunking'), 'Phase 1 does NOT show Phase 2 topics in visible HTML');

    // 4. Topic Details Screen (Multi-subtopic topic)
    console.log('\n--- Test 4: Screen D (Topic Details) ---');
    const topicRes = await request('/courses/applied-ai-engineering/phase-1-neural-foundations/tokenization-and-embeddings');
    assert(topicRes.statusCode === 200, 'Topic details returns 200');
    assert(topicRes.body.includes('Vocabulary Craft') || topicRes.body.includes('bpe-and-vocabulary-craft'), 'Topic shows subtopic 1');
    assert(topicRes.body.includes('Latent Spaces') || topicRes.body.includes('latent-spaces-and-distance-metrics'), 'Topic shows subtopic 2');

    // Standalone Topic Screen (Direct lesson action)
    const standaloneRes = await request('/courses/applied-ai-engineering/phase-1-neural-foundations/pretraining-and-alignment');
    assert(standaloneRes.statusCode === 200, 'Standalone topic without subtopics opens direct lesson content');
    assert(standaloneRes.body.includes('Model Pretraining'), 'Standalone lesson renders content');

    // 5. Lesson Content Screen
    console.log('\n--- Test 5: Screen E (Lesson Content) ---');
    const lessonRes = await request('/courses/applied-ai-engineering/phase-1-neural-foundations/tokenization-and-embeddings/bpe-and-vocabulary-craft');
    assert(lessonRes.statusCode === 200, 'Subtopic/Lesson content returns 200');
    assert(lessonRes.body.includes('Vocabulary Craft') || lessonRes.body.includes('Tokenization'), 'Displays lesson title');

    // 6. Sequential Progression Security: Phase 2 Locked before Phase 1 Passed
    console.log('\n--- Test 6: Server-Enforced Sequential Gating ---');
    const phase2LockedRes = await request('/courses/applied-ai-engineering/phase-2-rag-and-vector-databases');
    assert(phase2LockedRes.statusCode === 200, 'Phase 2 returns status 200');
    assert(phase2LockedRes.body.includes('Phase Access Locked'), 'Phase 2 is server-locked when Phase 1 is incomplete');
    assert(phase2LockedRes.body.includes('Protected') || phase2LockedRes.body.includes('Locked'), 'Clear prerequisite reason displayed');

    // 7. Complete Phase 1 Assessment with Authenticated Student Session & Verify Phase 2 Unlocks
    console.log('\n--- Test 7: Phase Assessment Submission & Unlocking Next Phase ---');
    const phase1PassRes = await request('/api/courses/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: studentSessionCookie,
      },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug: 'applied-ai-engineering',
        phaseSlug: 'phase-1-neural-foundations',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    assert(phase1PassRes.statusCode === 200, 'Phase 1 assessment submission returns 200');
    const phase1Cookie = combineCookies(studentSessionCookie, parseCookies(phase1PassRes));
    const phase1Json = JSON.parse(phase1PassRes.body);
    assert(phase1Json.passed === true, 'Phase 1 assessment graded as passed');
    assert(phase1Json.progress && phase1Json.progress.completedPhases.includes('phase-1-neural-foundations'), 'completedPhases contains phase-1');

    // Request Phase 2 with cookie progress
    const phase2UnlockedRes = await request('/courses/applied-ai-engineering/phase-2-rag-and-vector-databases', {
      headers: { Cookie: phase1Cookie },
    });
    assert(!phase2UnlockedRes.body.includes('Phase Access Locked'), 'Phase 2 is now UNLOCKED after passing Phase 1');
    assert(phase2UnlockedRes.body.includes('Document Chunking'), 'Phase 2 topics now accessible');

    // 8. Complete All Phases & Take Final Assessment
    console.log('\n--- Test 8: Complete All Phases & Pass Final Assessment ---');
    // Pass Phase 2
    const phase2PassRes = await request('/api/courses/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: phase1Cookie,
      },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug: 'applied-ai-engineering',
        phaseSlug: 'phase-2-rag-and-vector-databases',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    const phase2Cookie = combineCookies(phase1Cookie, parseCookies(phase2PassRes));

    // Pass Phase 3
    const phase3PassRes = await request('/api/courses/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: phase2Cookie,
      },
      body: JSON.stringify({
        action: 'submit_phase_assessment',
        courseSlug: 'applied-ai-engineering',
        phaseSlug: 'phase-3-autonomous-agents-and-tools',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    const phase3Cookie = combineCookies(phase2Cookie, parseCookies(phase3PassRes));

    // Submit Final Graded Assessment
    const finalExamRes = await request('/api/courses/progress', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: phase3Cookie,
      },
      body: JSON.stringify({
        action: 'submit_final_assessment',
        courseSlug: 'applied-ai-engineering',
        score: 3,
        total: 3,
        passingScore: 70,
      }),
    });
    assert(finalExamRes.statusCode === 200, 'Final assessment submission returns 200');
    const finalJson = JSON.parse(finalExamRes.body);
    assert(finalJson.passed === true, 'Final assessment graded as passed (100%)');
    assert(finalJson.isCourseCompleted === true, 'Course marked as completed');
    assert(typeof finalJson.certificateCode === 'string' && finalJson.certificateCode.startsWith('FA-CERT-'), 'Unique certificate code generated: ' + finalJson.certificateCode);

    const fullCookie = combineCookies(phase3Cookie, parseCookies(finalExamRes));

    // 9. Course Overview with All Phases Passed
    console.log('\n--- Test 9: Course Overview After Graduation ---');
    const overviewGraduated = await request('/courses/applied-ai-engineering', {
      headers: { Cookie: fullCookie },
    });
    assert(overviewGraduated.statusCode === 200, 'Overview after graduation returns 200');
    assert(overviewGraduated.body.includes('Certificate') || overviewGraduated.body.includes('certificate'), 'Certificate CTA displayed');

    // 10. Student Certificate Page Access
    console.log('\n--- Test 10: Student Certificate Page with Tamil Name Snapshot ---');
    const certPageRes = await request('/courses/applied-ai-engineering/certificate', {
      headers: { Cookie: fullCookie },
    });
    assert(certPageRes.statusCode === 200, 'Student certificate view returns 200');
    assert(certPageRes.body.includes('முகமது ஃபாசில்'), 'Certificate displays student profile name in Tamil');
    assert(certPageRes.body.includes(finalJson.certificateCode), 'Certificate displays unique identifier');

    // 11. Public Certificate Verification Registry
    console.log('\n--- Test 11: Public Certificate Verification Registry ---');
    const certCode = finalJson.certificateCode;
    const verifyApiRes = await request(`/api/courses/certificates/verify/${certCode}`);
    assert(verifyApiRes.statusCode === 200, 'Verification API returns 200 for issued certificate');
    const verifyApiJson = JSON.parse(verifyApiRes.body);
    assert(verifyApiJson.valid === true, 'Certificate verified as authentic');
    assert(verifyApiJson.certificateCode === certCode, 'Verified certificate code matches');
    assert(verifyApiJson.studentName === 'முகமது ஃபாசில்', 'Verified student name matches immutable snapshot');

    // Public Verification Web Page
    const verifyPageRes = await request(`/verify/${certCode}`);
    assert(verifyPageRes.statusCode === 200, 'Public verification web page returns 200');
    assert(verifyPageRes.body.includes('Verified Authentic'), 'Verification web page displays "Verified Authentic" badge');
    assert(verifyPageRes.body.includes('முகமது ஃபாசில்'), 'Verification web page displays student name');
    assert(verifyPageRes.body.includes(certCode), 'Verification web page displays certificate ID');

    // Invalid Code Verification Test
    const invalidVerifyRes = await request('/verify/FA-CERT-FAKE9999');
    assert(invalidVerifyRes.statusCode === 200, 'Invalid code verification returns 200');
    assert(invalidVerifyRes.body.includes('Unverified Credential Identifier') || invalidVerifyRes.body.includes('Record Not Found'), 'Invalid code displays "Record Not Found"');

  } catch (err) {
    console.error('Test execution error:', err);
  }

  console.log(`\n========================================`);
  console.log(`TEST SUMMARY: ${passed} / ${total} tests passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`========================================\n`);

  process.exit(passed === total ? 0 : 1);
}

runTests();
