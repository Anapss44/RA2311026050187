/**
 * test.js — API Integration Test Script
 * 
 * Tests the full flow of the evaluation-service API:
 * 1. Register a new user → get clientID + clientSecret
 * 2. Authenticate with credentials → get access token
 * 3. Send a log entry with the token
 * 
 * Usage:
 *   node test.js
 * 
 * You can also set environment variables to skip registration:
 *   CLIENT_ID=xxx CLIENT_SECRET=yyy node test.js
 */

const API_BASE_URL = "http://20.207.122.201/evaluation-service";

// ===== Test Configuration =====
// Change these values to match your registration details
const TEST_USER = {
  email: "ap9626@srmist.edu.in",
  name: "anapaneya pal",
  rollNo: "ra2311026050187",
  accessCode: "QkbpxH",
  clientID: "74060583-019a-41e2-97c0-a244f25550f9",
  clientSecret: "BcBUekGHVstGcFuu",
};

const USER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhcDk2MjZAc3JtaXN0LmVkdS5pbiIsImV4cCI6MTc3NzcwNzY4MiwiaWF0IjoxNzc3NzA2NzgyLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiODZmZjMyZDktODI4NC00MTc3LWFhMzgtYzk5MDFiNWQxMjQ4IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYW5hcGFuZXlhIHBhbCIsInN1YiI6Ijc0MDYwNTgzLTAxOWEtNDFlMi05N2MwLWEyNDRmMjU1NTBmOSJ9LCJlbWFpbCI6ImFwOTYyNkBzcm1pc3QuZWR1LmluIiwibmFtZSI6ImFuYXBhbmV5YSBwYWwiLCJyb2xsTm8iOiJyYTIzMTEwMjYwNTAxODciLCJhY2Nlc3NDb2RlIjoiUWticHhIIiwiY2xpZW50SUQiOiI3NDA2MDU4My0wMTlhLTQxZTItOTdjMC1hMjQ0ZjI1NTUwZjkiLCJjbGllbnRTZWNyZXQiOiJCY0JVZWtHSFZzdEdjRnV1In0.Om-ruebpLy9a8__YbrgfNxDNVpyvsaAnxausJy4tOck";

// ===== Helper: Pretty print with colors =====
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
  bold: "\x1b[1m",
};

function logStep(step, message) {
  console.log(`\n${colors.cyan}${colors.bold}[Step ${step}]${colors.reset} ${message}`);
  console.log(colors.dim + "─".repeat(60) + colors.reset);
}

function logSuccess(message) {
  console.log(`${colors.green}  ✓ ${message}${colors.reset}`);
}

function logError(message) {
  console.log(`${colors.red}  ✗ ${message}${colors.reset}`);
}

function logInfo(message) {
  console.log(`${colors.yellow}  ℹ ${message}${colors.reset}`);
}

function logData(label, data) {
  console.log(`${colors.dim}  ${label}:${colors.reset}`, JSON.stringify(data, null, 2));
}

// ===== API Functions =====

/**
 * Step 1: Register a new user
 * POST /evaluation-service/register
 */
async function testRegister() {
  logStep(1, "Registering new user with evaluation-service");
  logData("Request body", TEST_USER);

  try {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(TEST_USER),
    });

    const data = await response.json();

    if (response.ok) {
      logSuccess(`Registration successful (HTTP ${response.status})`);
      logData("Response", data);

      if (data.clientID && data.clientSecret) {
        logSuccess(`clientID: ${data.clientID}`);
        logSuccess(`clientSecret: ${data.clientSecret.substring(0, 12)}...`);
      }

      return data;
    } else {
      logError(`Registration failed (HTTP ${response.status})`);
      logData("Error response", data);
      return null;
    }
  } catch (error) {
    logError(`Network error: ${error.message}`);
    return null;
  }
}

/**
 * Step 2: Authenticate with clientID + clientSecret
 * POST /evaluation-service/auth
 */
async function testAuth() {
  logStep(2, "Authenticating with credentials to get access token");
  const authPayload = {
    email: TEST_USER.email,
    name: TEST_USER.name,
    rollNo: TEST_USER.rollNo,
    accessCode: TEST_USER.accessCode,
  };
  logData("Request body", authPayload);

  try {
    const response = await fetch(`${API_BASE_URL}/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(authPayload),
    });

    const data = await response.json();

    if (response.ok) {
      logSuccess(`Authentication successful (HTTP ${response.status})`);
      logData("Response", data);

      // Token might be in access_token or token field
      const token = data.access_token || data.token;
      if (token) {
        logSuccess(`Token received (${token.length} characters)`);
        logInfo(`Token preview: ${token.substring(0, 30)}...`);
      } else {
        logError("No token found in response body");
      }

      return token || null;
    } else {
      logError(`Authentication failed (HTTP ${response.status})`);
      logData("Error response", data);
      return null;
    }
  } catch (error) {
    logError(`Network error: ${error.message}`);
    return null;
  }
}

/**
 * Step 3: Send a log entry with the access token
 * POST /evaluation-service/logs
 */
async function testLog(token) {
  logStep(3, "Sending test log entry to evaluation-service");

  const logEntry = {
    stack: "frontend",
    level: "info",
    package: "api",
    message: "Test log entry sent from test.js script at " + new Date().toISOString(),
  };

  logData("Request body", logEntry);
  logInfo(`Authorization: Bearer ${token.substring(0, 20)}...`);

  try {
    const response = await fetch(`${API_BASE_URL}/logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(logEntry),
    });

    // Some APIs return empty body on success
    let data;
    const text = await response.text();
    try {
      data = JSON.parse(text);
    } catch {
      data = text || "(empty response body)";
    }

    if (response.ok) {
      logSuccess(`Log sent successfully (HTTP ${response.status})`);
      logData("Response", data);
    } else {
      logError(`Log failed (HTTP ${response.status})`);
      logData("Error response", data);
    }

    return response.ok;
  } catch (error) {
    logError(`Network error: ${error.message}`);
    return false;
  }
}

/**
 * Bonus: Test with multiple log levels and packages
 */
async function testMultipleLogs(token) {
  logStep(4, "Sending multiple log entries (various levels and packages)");

  const logEntries = [

    { stack: "frontend", level: "debug", package: "hook", message: "useAuth hook mounted — testing debug level" },
    { stack: "frontend", level: "info", package: "component", message: "Login button clicked — testing info level" },
    { stack: "frontend", level: "warn", package: "page", message: "Form validation warning — testing warn level" },
    { stack: "frontend", level: "error", package: "api", message: "API request failed with 500 — testing error level" },
    { stack: "frontend", level: "fatal", package: "state", message: "Critical state corruption — testing fatal level" },
    { stack: "frontend", level: "info", package: "style", message: "Theme switched to dark mode — testing style package" },

    { stack: "frontend", level: "debug",  package: "hook",      message: "useAuth hook mounted — testing debug level" },
    { stack: "frontend", level: "info",   package: "component", message: "Login button clicked — testing info level" },
    { stack: "frontend", level: "warn",   package: "page",      message: "Form validation warning — testing warn level" },
    { stack: "frontend", level: "error",  package: "api",       message: "API request failed with 500 — testing error level" },
    { stack: "frontend", level: "fatal",  package: "state",     message: "Critical state corruption — testing fatal level" },
    { stack: "frontend", level: "info",   package: "style",     message: "Theme switched to dark mode — testing style package" },

  ];

  let successCount = 0;

  for (const entry of logEntries) {
    try {
      const response = await fetch(`${API_BASE_URL}/logs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(entry),
      });

      if (response.ok) {
        logSuccess(`[${entry.level.toUpperCase()}] [${entry.package}] — sent`);
        successCount++;
      } else {
        logError(`[${entry.level.toUpperCase()}] [${entry.package}] — failed (HTTP ${response.status})`);
      }
    } catch (error) {
      logError(`[${entry.level.toUpperCase()}] [${entry.package}] — network error: ${error.message}`);
    }
  }

  logInfo(`${successCount}/${logEntries.length} log entries sent successfully`);
}

// ===== Main Test Runner =====
async function runTests() {
  console.log("\n" + colors.bold + "═".repeat(60) + colors.reset);
  console.log(colors.bold + "  Notification App — API Integration Tests" + colors.reset);
  console.log(colors.bold + "═".repeat(60) + colors.reset);
  console.log(colors.dim + `  Target: ${API_BASE_URL}` + colors.reset);
  console.log(colors.dim + `  Time:   ${new Date().toISOString()}` + colors.reset);

  let clientID = process.env.CLIENT_ID || null;
  let clientSecret = process.env.CLIENT_SECRET || null;

  // Step 1: Register (skip if credentials provided via env)
  if (clientID && clientSecret) {
    logInfo("Using credentials from environment variables (skipping registration)");
    logInfo(`clientID: ${clientID.substring(0, 8)}...`);
  } else {
    const regResult = await testRegister();
    if (regResult && regResult.clientID && regResult.clientSecret) {
      clientID = regResult.clientID;
      clientSecret = regResult.clientSecret;
    } else {
      logError("Registration failed — cannot proceed with auth");
      logInfo("If you already have credentials, run with:");
      logInfo("  CLIENT_ID=xxx CLIENT_SECRET=yyy node test.js");
      console.log("\n" + colors.bold + "═".repeat(60) + colors.reset);
      return;
    }
  }

  // Step 2: Authenticate
  let token = await testAuth();
  if (!token) {
    logError("Authentication failed — falling back to provided USER_TOKEN");
    token = USER_TOKEN;
  }

  // Step 3: Send a single test log
  const logOk = await testLog(token);

  // Step 4: Send multiple log entries
  if (logOk) {
    await testMultipleLogs(token);
  }

  // Summary
  console.log("\n" + colors.bold + "═".repeat(60) + colors.reset);
  console.log(colors.bold + "  Test Summary" + colors.reset);
  console.log(colors.bold + "═".repeat(60) + colors.reset);
  logInfo(`clientID: ${clientID}`);
  logInfo(`clientSecret: ${clientSecret}`);
  logInfo(`token: ${token.substring(0, 30)}...`);
  logSuccess("All tests completed — check results above for pass/fail");
  console.log(colors.bold + "═".repeat(60) + colors.reset + "\n");
}

// Run tests
runTests().catch((err) => {
  logError(`Unhandled error: ${err.message}`);
  process.exit(1);
});
