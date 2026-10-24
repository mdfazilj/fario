const http = require('http');
const fs = require('fs');
const path = require('path');
const jwt = require('../backend/node_modules/jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fairo_secret_key_change_in_production_2026';

function request(urlPath, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`http://localhost:3000${urlPath}`);
    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: options.headers || {},
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

function makeAdminToken() {
  return jwt.sign(
    {
      userId: '70d448b4-21f0-4925-b7d2-ee003daea751',
      email: 'admin@studioshelf.example',
      role: 'admin',
      name: 'Admin',
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function makeStudentToken() {
  return jwt.sign(
    {
      userId: 'student-user-uuid',
      email: 'student@fairo.example',
      role: 'user',
      name: 'Learner User',
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${message}`);
  }
}

async function runAudit() {
  console.log('===============================================================');
  console.log('  FAIRO LMS — ADVANCED COURSE CMS END-TO-END AUDIT             ');
  console.log('===============================================================\n');

  try {
    const adminToken = makeAdminToken();
    const studentToken = makeStudentToken();
    const adminCookie = `fairo_session=${adminToken}`;
    const studentCookie = `fairo_session=${studentToken}`;

    // -------------------------------------------------------------
    // 1. Authorization Protection
    // -------------------------------------------------------------
    console.log('--- 1. Admin Authorization Enforcement ---');
    const unauthRes = await request('/api/admin/courses');
    assert(unauthRes.statusCode === 401, 'Unauthenticated request to /api/admin/courses rejected with 401');

    const forbiddenRes = await request('/api/admin/courses', {
      headers: { Cookie: studentCookie },
    });
    assert(forbiddenRes.statusCode === 401 || forbiddenRes.statusCode === 403, 'Non-admin user rejected with 401 or 403 Forbidden');

    const authRes = await request('/api/admin/courses', {
      headers: { Cookie: adminCookie },
    });
    assert(authRes.statusCode === 200, 'Authenticated admin allowed access (200 OK)');
    const coursesData = JSON.parse(authRes.body);
    assert(Array.isArray(coursesData.courses), 'Returns courses list array');

    // -------------------------------------------------------------
    // 2. Course Creation via Hierarchical CMS
    // -------------------------------------------------------------
    console.log('\n--- 2. Hierarchical Course Creation (Course -> Phase -> Topic -> Lesson) ---');
    const testSlug = `cms-test-${Date.now()}`;
    const createPayload = {
      title: 'Full-Stack Distributed Systems with Go',
      slug: testSlug,
      thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97',
      shortDescription: 'Master concurrency, Raft consensus, and microservices.',
      description: 'Comprehensive curriculum taking engineers from fundamentals to distributed consensus.',
      category: 'Engineering',
      difficulty: 'Advanced',
      duration: '8 Weeks',
      learningObjectives: ['Implement Raft consensus', 'Build zero-allocation Go servers', 'Deploy distributed tracing'],
      status: 'draft',
      phases: [
        {
          title: 'Phase 1 — Goroutines & Concurrency Primitives',
          slug: 'phase-1-goroutines',
          description: 'Channels, select, sync.Mutex, and memory model.',
          sortOrder: 1,
          assessmentConfig: {
            title: 'Phase 1 Concurrency Check',
            passingScore: 75,
            maxAttempts: 3,
            questions: [
              {
                question: 'How do unbuffered channels synchronize execution?',
                options: ['Sender blocks until receiver is ready', 'Asynchronously in heap', 'Through OS mutex only', 'Using shared global state'],
                correctIndex: 0,
                explanation: 'Unbuffered channels require both sender and receiver to be present at handover.',
              },
            ],
          },
          topics: [
            {
              title: 'Channels and Worker Pools',
              slug: 'channels-and-worker-pools',
              description: 'Fan-out and fan-in architectures.',
              sortOrder: 1,
              subtopics: [
                {
                  title: 'Building a Non-Blocking Worker Pool',
                  slug: 'non-blocking-worker-pool',
                  description: 'Production worker pool implementation.',
                  sortOrder: 1,
                  lessons: [
                    {
                      title: 'Building a Non-Blocking Worker Pool',
                      slug: 'non-blocking-worker-pool',
                      duration: '20 mins',
                      excerpt: 'Learn how to bound concurrent execution without deadlock.',
                      contentHtml: '<h3>Worker Pool Architecture</h3><p>In this lesson, we build a robust worker pool using Go channels.</p><div class="p-4 bg-emerald-50 border-l-4 border-l-emerald-600"><p><strong>Note:</strong> Always close channels from the sending side.</p></div><pre><code>package main\n\nfunc worker(jobs &lt;-chan int) {}</code></pre>',
                      videoUrl: 'https://www.youtube.com/watch?v=f6kdp27TYZs',
                      downloadUrl: '/uploads/worker_pool_guide.pdf',
                      downloadLabel: 'Download Worker Pool Guide PDF',
                      practiceQuestions: [
                        {
                          question: 'What happens when sending to a closed channel?',
                          options: ['Runtime panic', 'Silent ignore', 'Blocks forever', 'Returns false'],
                          correctIndex: 0,
                          explanation: 'Sending on a closed channel causes a runtime panic.',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    };

    const createRes = await request('/api/admin/courses', {
      method: 'POST',
      headers: {
        Cookie: adminCookie,
        'Content-Type': 'application/json',
      },
      body: createPayload,
    });

    assert(createRes.statusCode === 200, 'POST /api/admin/courses returns 200');
    const createdData = JSON.parse(createRes.body);
    assert(createdData.success === true, 'Response contains success: true');
    const createdCourse = createdData.course;
    assert(createdCourse && createdCourse.id, 'New course ID generated');
    assert(createdCourse.slug === testSlug, 'Slug saved accurately');
    assert(createdCourse.phases && createdCourse.phases.length === 1, 'Phase created in hierarchy');
    assert(createdCourse.phases[0].topics?.length === 1, 'Topic created under phase');
    assert(createdCourse.phases[0].topics[0].subtopics?.length === 1, 'Subtopic created under topic');

    // -------------------------------------------------------------
    // 3. Draft Isolation (Students cannot see draft courses)
    // -------------------------------------------------------------
    console.log('\n--- 3. Draft Isolation Verification ---');
    const publicCoursesRes = await request('/courses');
    assert(publicCoursesRes.statusCode === 200, 'GET /courses returns 200');
    assert(!publicCoursesRes.body.includes(testSlug), 'Draft course is NOT exposed on public student catalog');

    // -------------------------------------------------------------
    // 4. Quick-Publish Toggle via PATCH
    // -------------------------------------------------------------
    console.log('\n--- 4. Quick Status Toggle via PATCH ---');
    const patchRes = await request(`/api/admin/courses/${createdCourse.id}`, {
      method: 'PATCH',
      headers: {
        Cookie: adminCookie,
        'Content-Type': 'application/json',
      },
      body: { status: 'published' },
    });
    assert(patchRes.statusCode === 200, 'PATCH status to "published" returns 200');
    const patchedData = JSON.parse(patchRes.body);
    assert(patchedData.course.status === 'published', 'Course status updated to published');

    // Verify public view now reflects published course
    const publicAfterPublishRes = await request('/courses');
    assert(publicAfterPublishRes.body.includes(testSlug), 'Published course now visible on student catalog');

    // -------------------------------------------------------------
    // 5. Course Structure Retrieval & Edit (PUT)
    // -------------------------------------------------------------
    console.log('\n--- 5. Course Detail Retrieval & Atomic PUT Update ---');
    const getCourseRes = await request(`/api/admin/courses/${createdCourse.id}`, {
      headers: { Cookie: adminCookie },
    });
    assert(getCourseRes.statusCode === 200, 'GET /api/admin/courses/[id] returns 200');
    const fetchedCourse = JSON.parse(getCourseRes.body).course;
    assert(fetchedCourse.title === createPayload.title, 'Course title matches');

    // Add Phase 2 and update Phase 1
    const updatedPhases = [
      ...fetchedCourse.phases,
      {
        title: 'Phase 2 — Raft Consensus Protocol',
        slug: 'phase-2-raft-consensus',
        description: 'Leader election, log replication, and cluster membership changes.',
        sortOrder: 2,
        status: 'published',
        topics: [
          {
            title: 'Leader Election State Machine',
            slug: 'leader-election',
            sortOrder: 1,
            status: 'published',
            subtopics: [
              {
                title: 'Heartbeat Timers & Term Numbers',
                slug: 'heartbeat-timers',
                sortOrder: 1,
                status: 'published',
                lessons: [
                  {
                    title: 'Heartbeat Timers & Term Numbers',
                    slug: 'heartbeat-timers',
                    duration: '25 mins',
                    contentHtml: '<p>Every node begins as a Follower.</p>',
                    status: 'published',
                    sortOrder: 1,
                  },
                ],
              },
            ],
          },
        ],
      },
    ];

    const putRes = await request(`/api/admin/courses/${createdCourse.id}`, {
      method: 'PUT',
      headers: {
        Cookie: adminCookie,
        'Content-Type': 'application/json',
      },
      body: {
        ...fetchedCourse,
        title: 'Advanced Distributed Systems with Go (Updated)',
        phases: updatedPhases,
      },
    });

    assert(putRes.statusCode === 200, 'PUT /api/admin/courses/[id] returns 200');
    const putData = JSON.parse(putRes.body);
    assert(putData.course.phases.length === 2, 'Curriculum now contains 2 Phases');
    assert(putData.course.title.includes('(Updated)'), 'Updated title persisted');

    // -------------------------------------------------------------
    // 6. Student Course Page & Sidebar Reflects CMS Edits
    // -------------------------------------------------------------
    console.log('\n--- 6. Student-Facing Course Interface Integration ---');
    const studentCourseRes = await request(`/courses/${testSlug}`);
    assert(studentCourseRes.statusCode === 200, `GET /courses/${testSlug} returns 200`);
    assert(studentCourseRes.body.includes('Advanced Distributed Systems with Go (Updated)'), 'Student page displays updated course title');
    assert(studentCourseRes.body.includes('Phase 1'), 'Student page contains Phase 1');
    assert(studentCourseRes.body.includes('Phase 2'), 'Student page contains newly added Phase 2');

    // -------------------------------------------------------------
    // 7. Cleanup & Permanent Deletion
    // -------------------------------------------------------------
    console.log('\n--- 7. Course Deletion & Cleanup ---');
    const deleteRes = await request(`/api/admin/courses/${createdCourse.id}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert(deleteRes.statusCode === 200, 'DELETE /api/admin/courses/[id] returns 200');

    const verifyDeleted = await request(`/api/admin/courses/${createdCourse.id}`, {
      headers: { Cookie: adminCookie },
    });
    assert(verifyDeleted.statusCode === 404, 'Deleted course no longer exists (404 Not Found)');

    // -------------------------------------------------------------
    // 8. Regression Verification of Existing AI Course
    // -------------------------------------------------------------
    console.log('\n--- 8. Existing Courses & Records Regression Audit ---');
    const existingAiCourseRes = await request('/courses/applied-ai-engineering');
    assert(existingAiCourseRes.statusCode === 200, 'Original Applied AI Engineering course remains 200 OK');
    assert(existingAiCourseRes.body.includes('Phase 1'), 'Original Phase 1 intact');
    assert(existingAiCourseRes.body.includes('Phase 2'), 'Original Phase 2 intact');
    assert(existingAiCourseRes.body.includes('Phase 3'), 'Original Phase 3 intact');

    console.log('\n===============================================================');
    console.log(`CMS TEST SUMMARY: ${passedTests} / ${totalTests} tests passed (${Math.round((passedTests / totalTests) * 100)}%)`);
    console.log('===============================================================\n');

    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (err) {
    console.error('Audit execution error:', err);
    process.exit(1);
  }
}

runAudit();
