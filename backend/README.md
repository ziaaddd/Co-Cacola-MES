# Coca-Cola MES backend

Express API backed by the existing Mongoose models. Aggregated dashboard values
are calculated in MongoDB; metrics records are hourly. All `/api` endpoints
require a Bearer JWT except `POST /api/auth/login` and `GET /api/health`.

## Run locally

Requires Node.js 20+ and a reachable MongoDB instance.

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Configure `MONGODB_URI`, `JWT_SECRET` (at least 32 characters in production),
`JWT_EXPIRES_IN`, and optionally `CORS_ORIGIN` in `.env`.

Open the interactive Swagger UI at [http://localhost:4000/api-docs](http://localhost:4000/api-docs).
The OpenAPI JSON document for Postman is available at
[http://localhost:4000/api-docs.json](http://localhost:4000/api-docs.json).
Port 6000 is blocked by Chrome and Firefox (`ERR_UNSAFE_PORT`), so do not use it
for an API called from a browser.

When the Next.js app calls the API from the browser, its origin must be listed
in `CORS_ORIGIN`. Calls from Next.js Server Components or Route Handlers are
server-to-server, so CORS does not apply.

## Frontend integration notes

Use `http://localhost:4000/api` as the base URL and send
`Authorization: Bearer <token>` on protected requests. Token lifetime is
configured by `JWT_EXPIRES_IN`.

Errors use `{ success: false, message, errors? }`. A 401 means the user must log
in again, including when their account was deleted or changed; a 403 means they
cannot access that factory; a 429 means they should wait `retryAfterSeconds`.
After a page refresh, use `GET /api/auth/me` to load the user and role.
Identifiers are returned as string `id` values, and dashboard filters use
`?period=today|yesterday|last_week`.

Set `CORS_ORIGIN` to the exact frontend origin (`http://localhost:3000` for
Next.js in development). For this project, calling the API directly from the
browser is recommended because the API sees the real client IP and login rate
limits apply per user. If Next.js server-side code calls the API instead, the
API sees the Next.js server's IP: set `TRUST_PROXY` to the actual number of
proxy hops and forward the real client IP in `X-Forwarded-For`. The per-IP limit
(100 failed attempts per 15 minutes) is shared by users behind that IP.

## Login rate limit

Login allows 10 failed attempts per email per IP per 15 minutes and 100 failed
attempts per IP per 15 minutes. Successful logins are not counted. The limiter
is disabled when `NODE_ENV=test`.

## Troubleshooting

Only if MongoDB Atlas SRV lookup fails on your network with `querySrv ECONNREFUSED`,
you may optionally set `DNS_SERVERS=8.8.8.8,8.8.4.4` locally. Do not set
`DNS_SERVERS` on the hosting platform.

The shared `period` query accepts `today` (default), `yesterday`, or `last_week`.
Invalid values return HTTP 400. Responses use `{ "success": true, "data": ... }`
or `{ "success": false, "message": "..." }`. Non-admin users are limited to
their assigned factory and its lines.

## Endpoints

| Method and path | Example response |
|---|---|
| `POST /api/auth/login` | `{"success":true,"data":{"token":"<JWT>","user":{"id":"...","name":"Admin","email":"admin@cocacola.com","role":"admin","assignedFactory":null,"createdAt":"..."}}}` |
| `POST /api/auth/register` (admin only) | `{"success":true,"data":{"user":{"id":"...","name":"Supervisor","email":"supervisor@example.com","role":"line_supervisor","assignedFactory":{"id":"...","name":"Cairo Plant"},"createdAt":"..."}}}` |
| `GET /api/auth/me` | `{"success":true,"data":{"user":{"id":"...","name":"Admin","email":"admin@cocacola.com","role":"admin","assignedFactory":null}}}` |
| `PATCH /api/auth/me` | `{"success":true,"data":{"user":{"id":"...","name":"New Name","email":"admin@cocacola.com","role":"admin","assignedFactory":null}}}` |
| `PATCH /api/auth/change-password` | `{"success":true,"message":"Password updated"}` |
| `GET /api/machines?factoryId=&lineId=&status=&type=&page=1&limit=50` | `{"success":true,"data":[{"id":"...","name":"Cairo-L1 Filler","type":"filler","status":"running","mtbf":100,"uptime":12,"line":{"id":"...","name":"Line 1","lineCode":"L1"},"factory":{"id":"...","name":"Cairo Plant","code":"CAI-01"}}],"meta":{"page":1,"limit":50,"total":69,"statusCounts":{"running":66,"faulty":1,"idle":2}}}` |
| `GET /api/machines/:id` | `{"success":true,"data":{"id":"...","name":"Cairo-L1 Filler","type":"filler","status":"running","mtbf":100,"uptime":12,"line":{"id":"...","name":"Line 1","lineCode":"L1","status":"active"},"factory":{"id":"...","name":"Cairo Plant","code":"CAI-01"}}}` |
| `GET /api/users?role=&factoryId=&search=&page=1&limit=20` (admin only) | `{"success":true,"data":[{"id":"...","name":"Supervisor","email":"supervisor@example.com","role":"line_supervisor","assignedFactory":{"id":"...","name":"Cairo Plant"},"createdAt":"..."}],"meta":{"page":1,"limit":20,"total":1}}` |
| `GET /api/users/:id` (admin only) | `{"success":true,"data":{"user":{"id":"...","name":"Supervisor","email":"supervisor@example.com","role":"line_supervisor","assignedFactory":{"id":"...","name":"Cairo Plant"},"createdAt":"..."}}}` |
| `PATCH /api/users/:id` (admin only) | `{"success":true,"data":{"user":{"id":"...","name":"Supervisor","email":"supervisor@example.com","role":"maintenance_engineer","assignedFactory":{"id":"...","name":"Cairo Plant"},"createdAt":"..."}}}` |
| `DELETE /api/users/:id` (admin only) | `{"success":true,"data":{"id":"..."}}` |
| `GET /api/factories?period=today` | `{"success":true,"data":[{"id":"...","name":"Cairo Plant","code":"CAI-01","activeLines":4,"totalLines":4,"activeLineRatio":100,"metrics":{"productionVolume":{"bottles":120000}},"lastCompletedHour":{"speed":4000}}],"meta":{"period":"today"}}` |
| `GET /api/factories/:id?period=today` | `{"success":true,"data":{"factory":{"id":"...","name":"Cairo Plant"},"lines":[{"id":"...","name":"Line 1"}],"metrics":{"oee":{"overall":81.23},"lossTree":{"breakdown":2.1},"uptimeSplit":{"on":91.2,"off":8.8},"usageKpi":{"energyPerLiter":0.09}}}}` |
| `GET /api/factories/:id/metrics?period=last_week&metric=speed` | `{"success":true,"data":[{"timestamp":"...","recordCount":96,"oee":73.14,"availability":85.47,"performance":87.56,"quality":97.77,"mtbf":97.59,"speed":{"avg":3502.54,"min":3291,"max":3749},"cycleTime":{"avg":1.03,"min":0.55,"max":2.22},"uptimeMinutes":1230.73,"onPercent":85.47,"value":3502.54,"lineCount":4}],"meta":{"period":"last_week","metric":"speed","interval":"day","start":"...","end":"..."}}` |
| `GET /api/factories/:id/timeline?period=today` | `{"success":true,"data":[{"lineId":"...","name":"Line 1","lineCode":"L1","statusTimeline":[{"status":"running","startedAt":"...","endedAt":"..."}]}]}` |
| `GET /api/factories/:id/lines` | `{"success":true,"data":[{"id":"...","name":"Line 1","lineCode":"L1","status":"active"}]}` |
| `GET /api/lines/:id?period=today` | `{"success":true,"data":{"line":{"id":"...","name":"Line 1"},"machines":[{"name":"CAI-01-L1 Filler","type":"filler","status":"running","mtbf":100,"uptime":12}],"metrics":{"productionVolume":{"bottles":30000},"oee":{"overall":81.23},"power":{"kWh":210,"powerFactor":0.98}}}}` |
| `GET /api/lines/:id/metrics?period=today&metric=oee` | `{"success":true,"data":[{"timestamp":"...","oee":81.23,"value":81.23}],"meta":{"metric":"oee","interval":"hour"}}` |
| `GET /api/lines/:id/timeline?period=today` | `{"success":true,"data":{"lineId":"...","statusTimeline":[{"status":"running","startedAt":"...","endedAt":"..."}]}}` |
| `GET /api/lines/:id/production-by-sku?period=today` | `{"success":true,"data":[{"sku":"COKE-500ML-PET","productionVolume":{"bottles":30000,"packs":1250,"pallets":20}}]}` |
| `GET /api/lines/:id/planning` | `{"success":true,"data":[{"id":"...","lineId":"...","productSKU":"COKE-500ML-PET","targetQuantity":50000,"producedQuantity":12000,"startTime":"...","endTime":"...","status":"in_progress","progress":24}]}` |
| `GET /api/reports?factoryId=...&type=daily_summary&page=1&limit=20` | `{"success":true,"data":[{"id":"...","title":"Daily Summary","type":"daily_summary","factory":{"id":"...","name":"Cairo Plant"},"lineId":null,"generatedBy":{"id":"...","name":"Admin"},"fileUrl":"...","period":{"start":"...","end":"..."},"createdAt":"..."}],"meta":{"page":1,"limit":20,"total":1,"totalPages":1}}` |
| `GET /api/health` | `{"success":true,"data":{"status":"ok","database":"connected"}}` |

`metric` accepts `oee`, `mtbf`, `uptime`, `speed`, or `cycleTime`. Series are
hourly for `today`/`yesterday` and daily for `last_week`. Timeline status events
are ordered and adjacent events with the same status are merged.

Registration requires an admin Bearer token and an existing factory assignment
for non-admin roles. Public self-registration is disabled. Login is public;
`/auth/me` requires a valid Bearer token.

Machine reads are available to authenticated users; non-admin roles are
restricted to machines in their assigned factory. User management is admin-only.
The User model has no active flag, so user deletion is permanent. An admin cannot
delete themselves or demote themselves, and the final administrator cannot be
deleted or demoted.

## Data and indexes

The `ProductionMetrics` model defines the compound `{ lineId: 1, timestamp: -1 }`
and `{ factoryId: 1, timestamp: -1 }` indexes used by dashboard queries.
`npm run seed` is destructive: it clears and repopulates MES collections. Run
it only against a disposable development database.

### Keeping the demo data fresh

Use `npm run seed:refresh` to regenerate only ProductionMetrics, Planning, and
Report data while preserving existing users and MES entity IDs. Use
`npm run seed` only when you want to rebuild the complete demo database. Time
based data is generated up to the moment the refresh runs, so run it again
tomorrow to keep Today, Yesterday, and Last Week populated.

Removing an index from a model does not drop it from Atlas. Run
`npm run sync:indexes` to review the index changes, then
`npm run sync:indexes -- --apply` to apply them. `syncIndexes` also drops any
index created manually in the database that is not declared in the schemas.
The dry run connects with `autoIndex` disabled, so it never changes the
database. The normal app start still builds the declared indexes automatically.

Unknown `/api` routes return 401 without a token and 404 with a valid token.

## Running the tests

Tests require a MongoDB database that can be reached from this environment.
Set `TEST_MONGODB_URI` in `.env` to the same MongoDB cluster as `MONGODB_URI`,
but use a **different database whose name contains `test`** (for example
`coca_cola_mes_test`). The safety checks stop the test run unless this URI is
present, the database name contains `test`, and it differs from the database
in `MONGODB_URI`. The test setup replaces `MONGODB_URI` with
`TEST_MONGODB_URI` before loading the app; global setup and per-file setup also
verify the connected database name before deleting test collections.

Run the suite with:

```powershell
npm test
```

The first run is slower because it connects to Atlas, initializes indexes, and
seeds the test database.
