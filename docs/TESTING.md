
# APIForge — Verification and Testing Report

**Testing Date:** 12 December 2026

## 1. Automated Testing

| Check | Observed Result | Status |
| --- | --- | --- |
| Backend `npm test` | 20 passed, 0 failed | Passed |
| Backend `npm audit` | 0 known dependency vulnerabilities reported | Passed |
| Frontend `npm audit` | 0 known dependency vulnerabilities reported | Passed |
| Frontend `npm run build` | Successful (Vite 7.3.8) | Passed |

The backend automated tests use test doubles rather than a live database connection.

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

All 20 automated tests passed successfully.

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
| Access deleted endpoint URL | Requires verification of HTTP 404 response | Pending |
| Database persistence after server restart | Requires verification after restarting both servers | Pending |

## 3. Security Verification

- Backend dependency audit reported zero known vulnerabilities.
- Frontend dependency audit reported zero known vulnerabilities.
- Database credentials are stored in a private `.env` file.
- The `.env` file is excluded from Git version control.
- Environment example files contain placeholder configuration values.
- Invalid HTTP methods and status codes are rejected.
- Invalid JSON responses are rejected.
- Path traversal inputs are covered by automated tests.
- Response size and delay limits are enforced.

Dependency audit results do not guarantee that the application is free from all security vulnerabilities.

## 4. AI-Assisted Testing

CodeZero was used to review the project and extend the automated backend test suite from 10 to 20 tests.

The additional tests covered:

- Path traversal attempts
- Invalid HTTP status codes
- HTTP 205 and 304 empty responses
- Successful POST requests
- Request logging
- Incorrect HTTP method rejection

The complete test suite was independently executed using `npm test`, confirming that all 20 tests passed with zero failures.

## 5. Application Screenshots

### API Tester

![API Tester](screenshots/api-tester.png)

### Request History and Analytics

![Request History](screenshots/request-history.png)

## 6. Known Limitations

- APIForge is designed as a local, single-user developer workspace.
- User authentication and role-based access control are not implemented.
- Mock responses are predefined rather than dynamically generated.
- Mock endpoint paths use exact matching.
- Request logs are retained for seven days.
- Additional authentication, rate limiting and security measures would be required before public production deployment.

## 7. Conclusion

APIForge successfully demonstrates full-stack application development using MongoDB, Express.js, React.js and Node.js.

The core workflows, including endpoint creation, editing, deletion, API execution, error simulation, response delays, JSON validation and request analytics, have been manually tested successfully.

All 20 automated backend tests passed, both dependency audits reported zero known vulnerabilities, and the frontend production build completed successfully.

The remaining verification tasks are documented transparently in this report.
