# APIForge — Verification and Testing Report

**Testing Date:** 12 December 2026

## 1. Automated Testing

| Check | Observed Result | Status |
| --- | --- | --- |
| Backend `npm test` | 20 passed, 0 failed | Passed |
| Backend `npm audit` | 0 known dependency vulnerabilities reported | Passed |
| Frontend `npm audit` | 0 known dependency vulnerabilities reported | Passed |
| Frontend `npm run build` | Successful (Vite 7.3.8) | Passed |

The backend automated tests use test doubles rather than a live database connection. Live database operations were verified separately through manual functional testing.

### Automated Test Coverage

- Input validation
- Mock API URL generation and parsing
- Custom JSON responses
- HTTP method validation
- Custom HTTP status codes
- Configurable response delays
- Request logging
- Invalid status code rejection
- Path traversal protection
- Empty responses for HTTP 204, 205 and 304
- Successful POST request handling
- Incorrect HTTP method rejection

### Automated Test Results

| Metric | Result |
| --- | --- |
| Total tests | 20 |
| Passed | 20 |
| Failed | 0 |
| Skipped | 0 |
| Success rate | 100% |

## 2. Manual Functional Testing

| Workflow | Observed Result | Status |
| --- | --- | --- |
| Dashboard loading | Application loaded successfully | Passed |
| MongoDB connection | Database connected successfully | Passed |
| Create Food Menu API | Endpoint created successfully | Passed |
| GET /menu | HTTP 200 with correct JSON response | Passed |
| Response delay | Configured 500 ms, measured 573 ms | Passed |
| Create Payment Failure API | Endpoint created successfully | Passed |
| POST /payment | HTTP 503 with configured error response | Passed |
| Payment response delay | Configured 2000 ms, measured 2056 ms | Passed |
| Incorrect HTTP method | GET request rejected for POST-only endpoint | Passed |
| Edit endpoint | Food Menu API updated successfully | Passed |
| Updated response delay | Configured 1000 ms, measured 1048 ms | Passed |
| Request history | API requests recorded correctly | Passed |
| Dashboard analytics | Request counts, error counts and response durations updated correctly | Passed |
| Create temporary Test API | HTTP 200 responses recorded | Passed |
| Delete temporary endpoint | Endpoint removed successfully; count decreased from 3 to 2 | Passed |
| Invalid JSON validation | Displayed "Response must be valid JSON" and prevented endpoint creation | Passed |
| Backend restart | Server restarted and connected to MongoDB successfully | Passed |
| Frontend restart | React application restarted successfully | Passed |
| Database persistence | Existing endpoints and statistics for all five previous requests retained after restarting | Passed |
| Port conflict resolution | Backend and frontend configuration corrected; application connectivity restored | Passed |
| Access deleted endpoint URL | Old endpoint URL returns HTTP 404 after deletion | Passed |

## 3. Debugging and Issue Resolution

### MongoDB Connection Issue

Initially, the backend could not connect to MongoDB Atlas because of network access restrictions.

**Resolution:**

- Updated the MongoDB Atlas IP Access List.
- Verified the database connection configuration.
- Restarted the backend and confirmed successful connectivity.

### Local Port Conflict

During server restart, the backend encountered an EADDRINUSE error because port 5000 was already occupied.

The frontend subsequently displayed an HTTP 403 error and reported that the backend was offline.

**Resolution:**

- Identified the conflicting processes.
- Stopped the previous Node.js server.
- Reconfigured the local backend to use port 5001.
- Updated the frontend proxy configuration using local environment variables.
- Restarted both development servers.

The application recovered successfully, and previously stored endpoints and request statistics were retained.

### Invalid JSON Handling

The application was tested using intentionally malformed JSON containing a trailing comma.

**Result:**

- The application displayed an appropriate validation error.
- Invalid data was not submitted.
- No invalid endpoint was created.

### Deleted Endpoint Verification

A temporary mock endpoint was created and subsequently deleted.

**Result:**

- The endpoint was removed from the dashboard.
- The previous endpoint URL returned HTTP 404.
- Existing endpoints remained unaffected.

## 4. Security Verification

- Backend dependency audit reported zero known vulnerabilities.
- Frontend dependency audit reported zero known vulnerabilities.
- Database credentials are stored in a private `.env` file.
- The `.env` file is excluded from Git version control.
- Environment example files contain placeholder configuration values.
- Previously exposed MongoDB credentials were rotated.
- Updated database credentials are maintained privately.
- Invalid HTTP methods and status codes are rejected.
- Invalid JSON responses are rejected.
- Path traversal inputs are covered by automated tests.
- Response size and delay limits are enforced.
- Database configuration is maintained separately from the source code.
- Git staging was checked before publishing the repository.

Dependency audit results do not guarantee that the application is free from all security vulnerabilities.

## 5. AI-Assisted Testing

CodeZero was used to review the project and extend the automated backend test suite from 10 to 20 tests.

The additional tests covered:

- Path traversal attempts
- Invalid HTTP status codes
- HTTP 205 and 304 empty responses
- Successful POST requests
- Request logging
- Incorrect HTTP method rejection

CodeZero's suggestions were reviewed before acceptance. Incorrect findings were identified and unnecessary changes to working application functionality were avoided.

The complete test suite was independently executed using `npm test`, confirming that all 20 tests passed with zero failures.

ChatGPT also assisted with application implementation, debugging guidance and documentation.

Further details about AI-assisted development are available in [CODEZERO.md](CODEZERO.md).

## 6. Application Screenshots

### API Tester

![API Tester](screenshots/api-tester.png)

The built-in API tester allows developers to execute generated mock endpoints and inspect HTTP status codes, response bodies and response times.

### Request History and Analytics

![Request History](screenshots/request-history.png)

The dashboard displays API request history, endpoint statistics, error responses and average response times.

## 7. Known Limitations

- APIForge is designed as a local, single-user developer workspace.
- User authentication and role-based access control are not implemented.
- Mock responses are predefined rather than dynamically generated.
- Mock endpoint paths use exact matching.
- Request logs are retained for seven days.
- Automated backend tests use test doubles instead of a live MongoDB database.
- Mock API URLs are accessible while the corresponding application server is running.
- Additional authentication, rate limiting and security measures would be required before public production deployment.

## 8. Final Verification Summary

| Category | Result |
| --- | --- |
| MERN stack integration | Successful |
| Automated backend tests | 20/20 passed |
| Backend dependency audit | 0 reported vulnerabilities |
| Frontend dependency audit | 0 reported vulnerabilities |
| Production frontend build | Successful |
| Endpoint creation | Passed |
| Endpoint editing | Passed |
| Endpoint deletion | Passed |
| Deleted endpoint URL verification | Passed |
| Invalid JSON validation | Passed |
| Custom HTTP responses | Passed |
| Configurable response delays | Passed |
| Request logging and analytics | Passed |
| Database persistence after restart | Passed |
| Local connectivity and port configuration | Verified |
| Database credential rotation | Completed |
| Environment variable protection | Verified |
| CodeZero-assisted development | Documented |
| Project documentation | Completed |
| GitHub repository | Published |

## 9. Conclusion

APIForge successfully demonstrates full-stack application development using MongoDB, Express.js, React.js and Node.js.

The core workflows, including endpoint creation, editing, deletion, API execution, error simulation, configurable response delays, JSON validation, request analytics and database persistence, have been manually tested successfully.

All 20 automated backend tests passed, both dependency audits reported zero known vulnerabilities, and the frontend production build completed successfully.

The application also demonstrated successful recovery from database connectivity and local port configuration issues without losing previously stored data.

AI-assisted development was supported by independent testing, manual verification and review of generated suggestions.

All planned automated and manual functional tests have been completed successfully.

APIForge is operational as a local, single-user developer workspace and is ready for technical assessment submission.
