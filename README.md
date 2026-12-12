# APIForge

A MERN developer workspace for generating working mock HTTP endpoints without writing a separate backend for each API. Frontend developers can keep working while real APIs are unfinished, and test slow responses, failures and different JSON payloads.

## Features

- Create, list, edit and delete mock endpoints with persistent MongoDB storage.
- GET, POST, PUT, PATCH and DELETE; configurable path, JSON, HTTP status and 0–5000 ms delay.
- Unique generated URL per endpoint; copy and call it in another local application.
- Built-in HTTP tester showing actual response and elapsed time.
- Request history (latest 100 entries), seven-day request/error counts and average server response time.
- Search and method filters, responsive dark UI, validation and JSON error responses.

## Architecture

```text
React dashboard (Vite)
  ├── /api/mocks, /api/logs, /api/stats → Express routes/controllers
  └── /mock/<id>/<path> → mock service → configured HTTP response
                                      │
                           Mongoose → MongoDB Atlas
                           ApiDefinition + RequestLog
```

The development server proxies `/api` and `/mock` to Express. The backend uses the database record's ID, exact path and method to choose a response. A delay is awaited asynchronously; the response is returned with the configured status and body. Completed matching requests are logged without storing headers, query strings or bodies. The management API does not execute user-provided code or fetch arbitrary external URLs.

## Prerequisites

Node.js 20.19+ (prefer a currently supported Node LTS), npm and a MongoDB Atlas cluster with your current IP on its access list. Use a database user scoped to read/write the `apiforge` database where possible. Never commit database credentials.

## Local setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` privately with your own MongoDB URI and `PORT=5000`. Replace the sample username, password and host; URL-encode special characters in passwords. The API listens only on loopback by default. Then:

```bash
npm test
npm run dev
```

Open a second terminal in the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). If port 5000 is unavailable, set `PORT=5001` in `backend/.env` and `VITE_BACKEND_URL=http://127.0.0.1:5001` in `frontend/.env`; restart both servers.

For a single-server local demo, run `npm run build` in `frontend` and then `npm start` in `backend`. Open `http://localhost:5000` (or your configured port).

## Demo

Create an endpoint named `Menu`, method `GET`, path `/menu`, status `200`, delay `500`, response:

```json
[{"item":"Pizza","price":250},{"item":"Burger","price":150}]
```

Save, click **Send request**, copy the generated URL, and open it in a browser. Change the status to `503` and body to `{"message":"Maintenance"}` and test again. Open Request history to see both calls. The URL stays the same if the path stays the same.

### Application screenshots

**Mock endpoint configuration and built-in tester**

![APIForge endpoint tester](docs/screenshots/api-tester.png)

**Request history and analytics after real GET and POST calls**

![APIForge request history](docs/screenshots/request-history.png)

## REST API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Database connection status |
| GET, POST | `/api/mocks` | List/create mock configs |
| PUT, DELETE | `/api/mocks/:id` | Replace/delete configuration |
| GET | `/api/logs` | Latest 100 matching request logs |
| GET | `/api/stats` | Endpoint and seven-day request metrics |
| Configured method | `/mock/:id/<path>` | Return saved response |

## Testing

`cd backend && npm test` runs Node's built-in test runner. Tests cover validation, URL parsing, mock response selection, status codes, delay and log creation with test doubles. See [manual test checklist](docs/TESTING.md) for actual MongoDB/HTTP/UI checks. Verified on macOS on 12 December 2026: **20 automated tests passed, 0 failed**; `npm audit` reported 0 known vulnerabilities in both packages; `npm run build` completed successfully. Live checks confirmed MongoDB connectivity, mock creation, GET/POST execution, simulated HTTP 503 responses, configurable delays, updates and request logging. See the checklist for remaining manual checks. These results do not constitute a comprehensive security audit.

## AI-assisted development

This project uses both ChatGPT and the required Frigga CodeZero extension. CodeZero was used in the original workspace for architecture planning and creating a basic Express/Mongoose integration; the initial MongoDB connection was independently verified after updating the Atlas IP access list. ChatGPT produced the consolidated implementation and its isolated tests. CodeZero also reviewed the consolidated code and expanded the test suite. Its suggestions were checked against observed behavior rather than blindly applied. The final suite was independently run on the developer’s Mac (20/20 passed). See the [development activity log](docs/CODEZERO.md) for four specific activities, verification steps and outcomes.

## Limitations and future work

- Local, single-user developer tool: no authentication, authorization or public hosting. Do not expose management APIs publicly until these controls are implemented.
- Exact paths only (no path parameter substitution, wildcard routes or conditional responses). Custom response bodies are static JSON; 204/205/304 have no body.
- Requests are logged asynchronously after the response; a refresh may be necessary. Unknown routes and wrong-method calls are not logged. MongoDB TTL cleanup is asynchronous. List UI shows the 200 most recently updated endpoints.
- Public repo contains source code only, not a live deployed application. Add authentication, per-user quotas, retention controls and production security before deployment.
