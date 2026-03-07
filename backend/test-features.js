#!/usr/bin/env node

/**
 * Comprehensive Feature Test Script
 * Tests all major modules: Faculty, Placement, Student, Assignments, etc.
 */

const axios = require("axios");

const BASE_URL = process.env.API_URL || "http://localhost:5000/api";

// Test credentials (adjust based on your seed data)
const credentials = {
  superadmin: { email: "admin@skillsage.com", password: "admin123" },
  faculty: { email: "faculty@college.edu", password: "password123" },
  student: { email: "student@college.edu", password: "password123" },
  placementOfficer: { email: "placement@college.edu", password: "password123" },
};

let tokens = {};
let testResults = {
  passed: 0,
  failed: 0,
  errors: [],
};

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(message, color = "reset") {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log("\n" + "=".repeat(60));
  log(title, "cyan");
  console.log("=".repeat(60));
}

function logTest(name, passed, details = "") {
  if (passed) {
    testResults.passed++;
    log(`✓ ${name}`, "green");
  } else {
    testResults.failed++;
    log(`✗ ${name}`, "red");
    if (details) log(`  ${details}`, "yellow");
    testResults.errors.push({ test: name, error: details });
  }
}

async function testEndpoint(name, method, url, data, expectedStatus, token) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    const passed = response.status === expectedStatus;
    logTest(
      name,
      passed,
      passed ? "" : `Expected ${expectedStatus}, got ${response.status}`,
    );
    return response.data;
  } catch (error) {
    const status = error.response?.status || 0;
    const passed = status === expectedStatus;
    logTest(
      name,
      passed,
      passed
        ? ""
        : `Expected ${expectedStatus}, got ${status}. ${error.response?.data?.message || error.message}`,
    );
    return error.response?.data;
  }
}

async function login(role, credentials) {
  try {
    const response = await axios.post(`${BASE_URL}/auth/login`, credentials);
    if (response.data.token) {
      tokens[role] = response.data.token;
      logTest(`Login as ${role}`, true);
      return response.data.token;
    }
  } catch (error) {
    logTest(
      `Login as ${role}`,
      false,
      error.response?.data?.message || error.message,
    );
  }
  return null;
}

async function testHealthCheck() {
  logSection("🏥 Health Check");
  await testEndpoint("API Health Check", "GET", "/health", null, 200);
}

async function testAuthentication() {
  logSection("🔐 Authentication Module");

  // Test login for all roles
  await login("superadmin", credentials.superadmin);
  await login("faculty", credentials.faculty);
  await login("student", credentials.student);
  await login("placementOfficer", credentials.placementOfficer);

  // Test invalid login
  await testEndpoint(
    "Invalid login should fail",
    "POST",
    "/auth/login",
    { email: "invalid@test.com", password: "wrong" },
    401,
  );
}

async function testFacultyModule() {
  logSection("👨‍🏫 Faculty Module");

  if (!tokens.faculty) {
    log("Skipping faculty tests - no faculty token", "yellow");
    return;
  }

  // Test faculty can view courses
  await testEndpoint(
    "Faculty can view their courses",
    "GET",
    "/courses",
    null,
    200,
    tokens.faculty,
  );

  // Test faculty can create assignment
  const assignment = {
    title: "Test Assignment",
    description: "This is a test assignment",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    maxScore: 100,
    course: "507f1f77bcf86cd799439011", // Replace with valid course ID
  };

  await testEndpoint(
    "Faculty can create assignment",
    "POST",
    "/assignments",
    assignment,
    201,
    tokens.faculty,
  );

  // Test faculty can view assignments
  await testEndpoint(
    "Faculty can view assignments",
    "GET",
    "/assignments",
    null,
    200,
    tokens.faculty,
  );
}

async function testPlacementModule() {
  logSection("💼 Placement Module");

  if (!tokens.student) {
    log("Skipping placement tests - no student token", "yellow");
    return;
  }

  // Test get active placement drives
  const drivesData = await testEndpoint(
    "Get active placement drives",
    "GET",
    "/placement-drives/drives",
    null,
    200,
    tokens.student,
  );

  // Test student can view their applications
  await testEndpoint(
    "Student can view their applications",
    "GET",
    "/placement-drives/my-applications",
    null,
    200,
    tokens.student,
  );

  // Test get placement statistics (if drive exists)
  if (drivesData?.data && drivesData.data.length > 0) {
    const driveId = drivesData.data[0]._id;
    await testEndpoint(
      "Get placement drive details",
      "GET",
      `/placement-drives/drives/${driveId}`,
      null,
      200,
      tokens.student,
    );
  }
}

async function testStudentModule() {
  logSection("🎓 Student Module");

  if (!tokens.student) {
    log("Skipping student tests - no student token", "yellow");
    return;
  }

  // Test student can view profile
  await testEndpoint(
    "Student can view profile",
    "GET",
    "/profile",
    null,
    200,
    tokens.student,
  );

  // Test student can view academic records
  await testEndpoint(
    "Student can view academic records",
    "GET",
    "/academics",
    null,
    200,
    tokens.student,
  );

  // Test student can view skill projects
  await testEndpoint(
    "Student can view skill projects",
    "GET",
    "/student-profile",
    null,
    200,
    tokens.student,
  );

  // Test student can view assignments
  await testEndpoint(
    "Student can view assignments",
    "GET",
    "/assignments",
    null,
    200,
    tokens.student,
  );
}

async function testAIModule() {
  logSection("🤖 AI Module (with RAG)");

  if (!tokens.student) {
    log("Skipping AI tests - no student token", "yellow");
    return;
  }

  // Test AI chat endpoint
  await testEndpoint(
    "AI chat endpoint works",
    "POST",
    "/ai/chat",
    { message: "What should I focus on?" },
    200,
    tokens.student,
  );

  // Test AI recommendations endpoint
  await testEndpoint(
    "AI recommendations endpoint works",
    "GET",
    "/ai/recommendations",
    null,
    200,
    tokens.student,
  );
}

async function testCourseModule() {
  logSection("📚 Course Module");

  if (!tokens.faculty) {
    log("Skipping course tests - no faculty token", "yellow");
    return;
  }

  // Test get courses
  await testEndpoint(
    "Get courses",
    "GET",
    "/courses",
    null,
    200,
    tokens.faculty,
  );
}

async function testAssignmentModule() {
  logSection("📝 Assignment Module");

  if (!tokens.student) {
    log("Skipping assignment tests - no student token", "yellow");
    return;
  }

  // Test student can view assignments
  const assignmentsData = await testEndpoint(
    "Student can view assignments",
    "GET",
    "/assignments",
    null,
    200,
    tokens.student,
  );

  // If there are assignments, test viewing a single one
  if (assignmentsData?.data && assignmentsData.data.length > 0) {
    const assignmentId = assignmentsData.data[0]._id;
    await testEndpoint(
      "Student can view assignment details",
      "GET",
      `/assignments/${assignmentId}`,
      null,
      200,
      tokens.student,
    );
  }
}

async function testDepartmentModule() {
  logSection("🏛️ Department Module");

  if (!tokens.superadmin && !tokens.faculty) {
    log("Skipping department tests - no admin/faculty token", "yellow");
    return;
  }

  const token = tokens.superadmin || tokens.faculty;

  await testEndpoint(
    "Get departments",
    "GET",
    "/departments",
    null,
    200,
    token,
  );
}

async function testInstitutionModule() {
  logSection("🏫 Institution Module");

  if (!tokens.superadmin) {
    log("Skipping institution tests - no superadmin token", "yellow");
    return;
  }

  await testEndpoint(
    "Get institutions",
    "GET",
    "/institutions",
    null,
    200,
    tokens.superadmin,
  );
}

async function testAuthorizationChecks() {
  logSection("🔒 Authorization Checks");

  if (!tokens.student) {
    log("Skipping authorization tests - no student token", "yellow");
    return;
  }

  // Test student cannot create courses (faculty only)
  await testEndpoint(
    "Student cannot create courses",
    "POST",
    "/courses",
    { name: "Test Course", code: "TEST101", department: "CSE" },
    403,
    tokens.student,
  );

  // Test student cannot access superadmin routes
  await testEndpoint(
    "Student cannot create institutions",
    "POST",
    "/institutions",
    { name: "Test Institution" },
    403,
    tokens.student,
  );
}

async function printSummary() {
  console.log("\n" + "=".repeat(60));
  log("📊 Test Summary", "cyan");
  console.log("=".repeat(60));

  const total = testResults.passed + testResults.failed;
  const passRate =
    total > 0 ? ((testResults.passed / total) * 100).toFixed(1) : 0;

  log(`Total Tests: ${total}`, "blue");
  log(`Passed: ${testResults.passed}`, "green");
  log(
    `Failed: ${testResults.failed}`,
    testResults.failed > 0 ? "red" : "green",
  );
  log(
    `Pass Rate: ${passRate}%`,
    passRate >= 80 ? "green" : passRate >= 60 ? "yellow" : "red",
  );

  if (testResults.errors.length > 0) {
    console.log("\n" + "=".repeat(60));
    log("❌ Failed Tests Details", "red");
    console.log("=".repeat(60));
    testResults.errors.forEach((err, idx) => {
      log(`${idx + 1}. ${err.test}`, "yellow");
      log(`   ${err.error}`, "red");
    });
  }

  console.log("\n" + "=".repeat(60));

  if (testResults.failed === 0) {
    log("✅ All tests passed!", "green");
  } else {
    log("⚠️  Some tests failed. Please review the errors above.", "yellow");
  }

  console.log("=".repeat(60) + "\n");
}

async function runAllTests() {
  log("\n🚀 Starting SkillSage AI Feature Tests\n", "cyan");
  log(`Testing API at: ${BASE_URL}\n`, "blue");

  try {
    await testHealthCheck();
    await testAuthentication();
    await testFacultyModule();
    await testPlacementModule();
    await testStudentModule();
    await testAIModule();
    await testCourseModule();
    await testAssignmentModule();
    await testDepartmentModule();
    await testInstitutionModule();
    await testAuthorizationChecks();
  } catch (error) {
    log(`\n❌ Test suite error: ${error.message}`, "red");
  }

  await printSummary();

  // Exit with appropriate code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Run tests
runAllTests();
