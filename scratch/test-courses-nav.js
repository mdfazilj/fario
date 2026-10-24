const http = require('http');

function get(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname + parsed.search,
      method: 'GET',
      headers,
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    req.end();
  });
}

function post(url, payload, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const dataStr = JSON.stringify(payload);
    const req = http.request({
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname + parsed.search,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(dataStr),
        ...headers,
      },
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    req.write(dataStr);
    req.end();
  });
}

async function runTests() {
  console.log('=== FAIRO COURSE HIERARCHY VERIFICATION SUITE ===\n');

  let passedAll = true;
  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
    } else {
      console.error(`  [FAIL] ${message}`);
      passedAll = false;
    }
  }

  // 1. SCREEN 1: /courses
  console.log('1. Testing Screen 1 (Courses listing)...');
  const resScreen1 = await get('http://localhost:3000/courses');
  assert(resScreen1.status === 200, 'HTTP 200 OK');
  assert(resScreen1.body.includes('Courses'), 'Heading contains "Courses"');
  assert(resScreen1.body.includes('/courses/python-programming'), 'Course card links to /courses/python-programming');
  assert(!resScreen1.body.includes('Primitive Types &amp; Memory Allocation'), 'Subtopics NOT leaked onto Screen 1 listing');

  // 2. SCREEN 2: /courses/python-programming
  console.log('\n2. Testing Screen 2 (Course Overview)...');
  const resScreen2 = await get('http://localhost:3000/courses/python-programming');
  assert(resScreen2.status === 200, 'HTTP 200 OK');
  assert(resScreen2.body.includes('Python Programming &amp; Engineering Systems') || resScreen2.body.includes('Python Programming & Engineering Systems'), 'Displays course title');
  assert(resScreen2.body.includes('Curriculum Progression'), 'Displays course progression');
  assert(resScreen2.body.includes('Phase 1'), 'Lists Phase 1');
  assert(resScreen2.body.includes('Phase 2'), 'Lists Phase 2');
  assert(resScreen2.body.includes('Available to Study'), 'Phase 1 is marked Available');
  assert(resScreen2.body.includes('Locked'), 'Subsequent phase is marked Locked');
  assert(resScreen2.body.includes('/courses/python-programming/phase-1-python-fundamentals'), 'Phase links to phase details URL');

  // 3. SCREEN 3: /courses/python-programming/phase-1-python-fundamentals
  console.log('\n3. Testing Screen 3 (Phase Details)...');
  const resScreen3 = await get('http://localhost:3000/courses/python-programming/phase-1-python-fundamentals');
  assert(resScreen3.status === 200, 'HTTP 200 OK');
  assert(resScreen3.body.includes('Phase 1'), 'Phase title rendered');
  assert(resScreen3.body.includes('Variables and Data Types'), 'Displays Phase 1 topic: Variables and Data Types');
  assert(resScreen3.body.includes('Operators'), 'Displays Phase 1 topic: Operators');
  assert(resScreen3.body.includes('Phase Assessment &amp; Progression Test'), 'Phase Assessment component is present');
  assert(!resScreen3.body.includes('Defining Functions'), 'Does NOT display Phase 2 topics on Phase 1 screen');

  // 4. SCREEN 3 LOCK ENFORCEMENT: /courses/python-programming/phase-2-functions-and-modules
  console.log('\n4. Testing Screen 3 Lock Enforcement (Phase 2 without unlocking)...');
  const resScreen3Locked = await get('http://localhost:3000/courses/python-programming/phase-2-functions-and-modules');
  assert(resScreen3Locked.status === 200, 'HTTP 200 OK');
  assert(resScreen3Locked.body.includes('Phase Access Locked'), 'Server renders Phase Access Locked warning');
  assert(resScreen3Locked.body.includes('is Protected'), 'Content is protected');
  assert(!resScreen3Locked.body.includes('Defining Functions'), 'Protected topic cards are NOT exposed');

  // 5. SCREEN 4: /courses/python-programming/phase-1-python-fundamentals/variables-and-data-types
  console.log('\n5. Testing Screen 4 (Topic Details with subtopics)...');
  const resScreen4 = await get('http://localhost:3000/courses/python-programming/phase-1-python-fundamentals/variables-and-data-types');
  assert(resScreen4.status === 200, 'HTTP 200 OK');
  assert(resScreen4.body.includes('Variables and Data Types'), 'Topic title displayed');
  assert(resScreen4.body.includes('Primitive Types &amp; Memory Allocation') || resScreen4.body.includes('Primitive Types & Memory Allocation'), 'Displays subtopic: Primitive Types & Memory Allocation');
  assert(resScreen4.body.includes('/courses/python-programming/phase-1-python-fundamentals/variables-and-data-types/primitive-types-memory'), 'Subtopic links to Screen 5 dedicated lesson');

  // 6. SCREEN 4 STANDALONE: /courses/python-programming/phase-1-python-fundamentals/conditional-statements
  console.log('\n6. Testing Screen 4 Standalone (Topic without subtopics opens lesson directly)...');
  const resScreen4Standalone = await get('http://localhost:3000/courses/python-programming/phase-1-python-fundamentals/conditional-statements');
  assert(resScreen4Standalone.status === 200, 'HTTP 200 OK');
  assert(resScreen4Standalone.body.includes('Conditional Statements'), 'Opens standalone lesson content directly');

  // 7. SCREEN 5: /courses/python-programming/phase-1-python-fundamentals/variables-and-data-types/primitive-types-memory
  console.log('\n7. Testing Screen 5 (Subtopic Lesson Content screen)...');
  const resScreen5 = await get('http://localhost:3000/courses/python-programming/phase-1-python-fundamentals/variables-and-data-types/primitive-types-memory');
  assert(resScreen5.status === 200, 'HTTP 200 OK');
  assert(resScreen5.body.includes('Primitive Types &amp; Memory Allocation') || resScreen5.body.includes('Primitive Types & Memory Allocation'), 'Lesson title displayed');
  assert(resScreen5.body.includes('Courses'), 'Breadcrumb Courses link present');
  assert(resScreen5.body.includes('Back to') && resScreen5.body.includes('Variables and Data Types'), 'Back to Topic link present');

  // 8. PHASE PROGRESSION & UNLOCKING VIA PHASE ASSESSMENT
  console.log('\n8. Testing Phase Assessment Submission and Phase 2 Unlock...');
  const postRes = await post('http://localhost:3000/api/courses/progress', {
    action: 'submit_phase_assessment',
    phaseSlug: 'phase-1-python-fundamentals',
    score: 3,
    total: 3,
  });
  assert(postRes.status === 200, 'API returns 200 OK');
  const setCookie = postRes.headers['set-cookie'];
  assert(setCookie && setCookie.length > 0, 'Set-Cookie header received with progress');

  // Parse progress cookie
  const cookieValue = setCookie[0].split(';')[0];
  console.log(`  Received cookie: ${cookieValue.substring(0, 50)}...`);

  // Now request Phase 2 using the progress cookie
  const resScreen3Unlocked = await get('http://localhost:3000/courses/python-programming/phase-2-functions-and-modules', {
    Cookie: cookieValue,
  });
  assert(resScreen3Unlocked.status === 200, 'HTTP 200 OK');
  assert(!resScreen3Unlocked.body.includes('Phase Access Locked'), 'Phase 2 is NO LONGER locked');
  assert(resScreen3Unlocked.body.includes('Phase 2'), 'Phase 2 header is visible');
  assert(resScreen3Unlocked.body.includes('Defining Functions'), 'Phase 2 topics are now accessible!');

  // Check Course Overview with cookie (Phase 1 completed, Phase 2 available)
  const resScreen2Updated = await get('http://localhost:3000/courses/python-programming', {
    Cookie: cookieValue,
  });
  assert(resScreen2Updated.body.includes('Completed'), 'Course overview marks Phase 1 as Completed');
  assert(resScreen2Updated.body.includes('Review Phase'), 'Phase 1 button changed to "Review Phase"');

  console.log('\n=== SUMMARY ===');
  if (passedAll) {
    console.log('ALL VERIFICATION TESTS PASSED SUCCESSFULLY! 100% COMPLIANT.');
  } else {
    console.log('SOME TESTS FAILED.');
  }
}

runTests().catch(console.error);
