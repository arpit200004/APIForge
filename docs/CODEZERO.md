# CodeZero development activity log

Tool: Frigga CodeZero VS Code extension, using OpenRouter free models. Development used both CodeZero and ChatGPT. The original CodeZero prototype and the consolidated implementation are distinct; the prototype was not submitted unchanged.

| Activity | CodeZero assistance | Independent verification | Outcome |
| --- | --- | --- | --- |
| 1. Architecture planning | Suggested a layered backend, Mongoose schema and phased development plan. | Created the proposed directories and reviewed what each layer does. | Used the architecture as the basis for APIForge. |
| 2. Database integration prototype | Wrote initial Express app and Mongoose connection in the original workspace. | Ran the server; fixed Atlas IP access and reran until MongoDB connected. | Working prototype; ChatGPT subsequently consolidated and revised the implementation. |
| 3. Code review | Reviewed the final workspace's React UI, Express routes, validation, logging and security. | Compared feedback to observed behavior: POST returned 503 as configured; canceling deletion is intended behavior. Ran both dependency audits and the production build. | Avoided unsupported code changes; identified authentication and rate limiting as future work. Both audits reported zero known vulnerabilities; build passed. |
| 4. Test development and debugging | Extended validation and mock-service tests; corrected test fixture/assertion errors and refined traversal checks. | Independently ran `npm test` in backend after the edits. | 20 tests passed, 0 failed. Added coverage of 205/304 empty responses, POST logging, wrong methods, path traversal and status boundaries. |

## Example prompts used

1. Suggest a simple backend folder structure, MongoDB schema and development plan. Do not generate code yet.
2. Implement the initial Mongoose connection and Express server with a health endpoint using environment variables and CommonJS.
3. Review the MERN project, API validation, error handling, security and code quality without modifying files or accessing `.env`.
4. Add tests for path traversal, HTTP 205/304 empty responses, POST logging and invalid status codes without changing application functionality or accessing `.env`.

## Verification and limitations

CodeZero initially gave some inaccurate review findings and test suggestions. The test changes were iterated and verified by a separate local run. The mock tests use test doubles and do not create real resources or connect to Atlas. Live UI testing independently demonstrated real mock requests and persisted request logs. ChatGPT produced the consolidated application and helped with testing and documentation. No claim is made that CodeZero wrote the entire final application.
