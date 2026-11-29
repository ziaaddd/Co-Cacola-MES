# Coca-Cola MES – Frontend Plan

Put this file at `front-end/docs/FRONTEND_PLAN.md`. Every frontend task (prompt) must start by reading it.
Backend contract (source of truth for shapes): `back-end/docs/openapi.yaml`, `back-end/src/controllers/*`, `back-end/src/services/metricsService.js`.

---

## 1. Decisions (agreed with the project owner)

| Topic | Decision |
|---|---|
| Scope | All screens. The 4 designed screens (Login, Dashboard, Factory, Line) follow the Adobe XD design. Machines, Planning, Reports and Settings have no design: they are designed by us in the same visual language. |
| SLE / USLE | Not shown. Only OEE, with Availability / Performance / Quality as bars. |
| Responsive | Yes, every screen (design is desktop 1920x1080 only). |
| Language | English only (no i18n layer, no RTL). |
| Loading UX | Skeleton loaders for every data block + Lottie animations for page loader, empty state and error state. The Login hero uses the real XD artwork (no Lottie). |
| API calls | Browser calls the API directly (not through Next.js server code), so the backend rate limit sees the real client IP. |
| Token | JWT in `localStorage` (`mes_token`), sent as `Authorization: Bearer`. Session user always comes from `GET /auth/me`. |

---

## 2. Design tokens

Source: `Coca-cola new.css` exported from XD (colors only). Fonts, spacing and radii were NOT available (XD "Character Styles" not exported), so they are derived from the screenshots and marked *(assumed)*.

### Colors

| Token (Tailwind `@theme`) | Hex | Used for |
|---|---|---|
| `brand-red` | `#F40009` | Sidebar background, primary button, faulty status, active "Production" toggle |
| `page` | `#F4F7FE` | App background |
| `surface` | `#FFFFFF` | Cards, top bar |
| `ink` | `#2C3E50` | Main text |
| `navy` | `#08415C` | Factory card header, "Today" pill, dropdown buttons |
| `navy-deep` | `#003F5C` | Hover/pressed state of navy *(assumed)* |
| `steel` | `#457B9D` | Current Activity line chart |
| `teal` | `#2EC4B6` | Running status, Uptime chart |
| `orange` | `#FF9F1C` | OEE ring, Cycle Time chart |
| `pink` | `#CA4E82` | Speed chart |
| `cyan` | `#00D1DE` | Secondary ring/accent |
| `flame` | `#FF5400` | Progress bars (A/P/Q), stopped status |
| `mist` | `#CDD5E1` | Idle/waiting status, skeleton base |
| `fog` | `#B2BEC3` | Axis labels, disabled |
| `muted` | `#707070` / `#8D9192` / `#9D9D9D` | Secondary text, icons |
| `line` | `#EFEFEF` | Borders, progress tracks |
| `navy-ink` | `#2E4A79` | Links / small accents *(assumed)* |
| soft fills | `#FF9F1C33`, `#CA4E8233`, `#2EC4B633`, `#FF540033` | Area fills under charts, tinted tracks |
| `on-red-strong/soft` | `#FFFFFF99`, `#FFFFFF66` | Text and active item on the red sidebar |
| `shadow` | `#00000029` | Card shadow (0 2px 8px) *(assumed offsets)* |

### Status colors (timeline, chips)

| Status | Color |
|---|---|
| `running` | `teal` |
| `idle` | `mist` |
| `stopped` | `flame` |
| `faulty` | `brand-red` |
| `maintenance` | `steel` |

Machine/line statuses reuse the same map (`active` = running, `stopped` = stopped).

### Typography *(assumed)*
Poppins via `next/font/google` (weights 400/500/600/700), tabular numbers for KPIs. Defined in one place, so changing it is a one-line change. Sizes: page title 20/28, card title 14/20 semi-bold, KPI value 24/32 semi-bold, label 12/16, micro 10/14.

### Shape *(assumed)*
Card radius 12px, pill radius 9999px, input height 44px, card padding 16px, page padding 24px (16px on mobile).

### Assets (real files exported from XD, 4 zips: Login, Dashboard, Factory, Line)

Copy the unique files into the project (the Dashboard zip has 47 files but only 7 unique icons; `Activity-1.svg` equals `Activity.svg`; `machines.svg`, `product.svg`, `pereformance.svg` are identical across zips).

| Group | Files | Where they go | Notes |
|---|---|---|---|
| Brand | `Coca-Cola-Logo.svg` (200x65, fill `#f40009`) | `public/brand/` + `BrandLogo` component | Login uses the red version; the sidebar uses a white, translucent version (design). So `BrandLogo` is an inline SVG with `fill="currentColor"`. |
| MES mark | `factoryIcon.svg` (red sawtooth) | `src/components/icons/` | The icon next to the "MES" text on Login and in the sidebar (white there). |
| Login hero | `platform.svg` (917x917) | `public/images/` | Complete artwork: red rings, Coca-Cola watermark, swoosh and 7 icon circles (already contains the grid, warning, wrench, crane, warehouse, route and gear icons). Used as-is, scaled with `object-cover`. |
| Hero icons | `Resources` (warehouse), `manifacturing` (crane), `Issues` (warning), `machine` (wrench), `planning` (route), `setting` (gear) | `src/components/icons/` | Red strokes in the export. Converted to `currentColor`. Reused: wrench = Machines nav, route = Planning nav and the Line dropdown, gear = Settings nav, warning = error/alert states, warehouse = factory dropdown and factory cards. |
| Dashboard card rows | `speed`, `production`, `cycle`, `active`, `volume`, `quality` | `src/components/icons/` | Actual speed, Actual production, Last-hour cycle time, Active lines ratio, Production volume, Production quality. |
| Factory | `product`, `bottle`, `pack`, `pallete`, `usage`, `pereformance`, `energy`, `water` | `src/components/icons/` | Total Production header, Bottle/Pack/Pallete rows, Usage KPI header, Performance Indicator header, Energy, Water. |
| Line | `Activity` | `src/components/icons/` | Current Activity and Time line headers. |
| Topbar | `machines.svg` (it is a ROCKET icon despite its name) | `src/components/icons/` | See decision in 4.2. |

All 24x24 icons use `stroke="#2c3e50"` (our `ink`), `fill="none"` and a transparent first path used only as a bounding box. Convert each one to a React component: keep the viewBox and stroke widths, delete the empty bounding-box path, set `stroke="currentColor"`, accept `className` and `...props`, and export from `src/components/icons/index.ts`. Do not use SVGR or a bundler loader.

Icons NOT supplied (use `lucide-react`): Dashboard grid (`LayoutGrid`), Reports (`ClipboardList`), Logout (`LogOut`), Calendar, chevrons, close, search, refresh (`RotateCw`), plus any new icon of the screens we design.

Lottie files (put in `public/lottie/`): `loader.json`, `empty.json`, `error.json`. Free animations from LottieFiles must have a license that allows use; each file is optional because `LottiePlayer` falls back to a CSS spinner when the file is missing.

---

## 3. Sitemap, routes and access

| Route | Screen | Who |
|---|---|---|
| `/login` | Login | public |
| `/dashboard` | All factories | admin (others are redirected to their factory) |
| `/factories/[factoryId]` | Factory | admin, or the user's own factory |
| `/factories/[factoryId]/lines/[lineId]` | Line | same rule |
| `/machines` | Machines | all logged-in |
| `/planning` | Planning | all logged-in |
| `/reports` | Reports | all logged-in |
| `/settings` | Settings (Profile, Security, Users*) | all; *Users tab admin only |
| `/403`, not-found | Error pages | any |

- After login: admin goes to `/dashboard`; every other role goes to `/factories/<assignedFactory.id>`.
- Route protection is a client-side guard (token is in localStorage, so the server cannot see it). The real security is the API (`401/403`). Hiding UI is only for usability.
- Period filter lives in the URL: `?period=today|yesterday|last_week` (default `today`), shared across Dashboard, Factory and Line.

Route groups: `(auth)/login`, `(app)/...` with a shared shell layout.

---

## 4. Screens

Common states for EVERY data block: **loading** (skeleton with the final layout size, no layout jump), **error** (`ErrorState` with Retry), **empty** (`EmptyState` + message), **stale refresh** (small spinner, keep old data).

### 4.1 Login (designed)
Split layout (hero about 70% of the width on desktop): left, the red hero = `platform.svg` scaled to cover; right, white form panel with the MES mark + "MES", email field (mail icon), password field (lock icon), red LOGIN pill and the red Coca-Cola logo at the bottom. Mobile and tablet portrait: hero hidden or reduced to a short red banner with the logo, form full width. Errors: 401 "Invalid email or password"; 429 "Too many attempts, try again in N min" with a countdown from `retryAfterSeconds`; network error. Submit disabled while loading; Enter submits.

### 4.2 App shell (designed, made responsive)
- Sidebar (red): MES mark + "MES", Dashboard (`LayoutGrid`), Machines (wrench), Planning (route), Reports (`ClipboardList`), then Settings (gear) and Logout (`LogOut`) at the bottom, white translucent Coca-Cola logo at the very bottom. Active item = rounded translucent pill.
- Top bar: Factory dropdown (hidden for non-admin: fixed to their factory), Line dropdown (only on factory/line screens), the rocket icon button from the XD (tooltip "Machines": opens `/machines` filtered by the current factory/line; this is our assumption because the XD file is named `machines`, to be confirmed with the project owner), a Refresh control next to an "Updated hh:mm" label in the page header (refetches all queries), period tabs Today / Yesterday / Last Week, calendar icon shown disabled with tooltip "Custom range coming soon" (API supports only the 3 periods).
- Breadcrumb under the top bar: `Factory Name / Line Name`.
- Responsive: ≥1280 full sidebar; 768–1279 icon-only sidebar (tooltips); <768 off-canvas drawer opened by a hamburger, top bar controls wrap/scroll.

### 4.3 Dashboard – all factories (designed)
Grid of factory cards (4 cols ≥1536, 3 ≥1280, 2 ≥768, 1 below). Card: navy header with factory name (click → factory), rows: Actual speed (bph), Production (bottles), Last-hour cycle time (s), Active lines (`a:b`); divider labeled with the selected period; OEE ring + A/P/Q bars; footer: Packs, Pallets. The SKU/Production toggle is NOT shown (no factory-level SKU endpoint; see gaps).

### 4.4 Factory (designed)
Total Production (bottles, packs, pallets) · Performance Indicator (OEE ring + A/P/Q bars) · Usage KPI (Energy and Water, per liter and per bottle) · Loss Tree (ON/OFF stacked bar, Quality loss, Speed loss, Breakdown, Cleansing, Changeover, Idle, Minor stops, as % of time) · right column: Cycle Time, Speed, Uptime charts with Avg/Min/Max · Time line (one row per line, merged status segments, tooltip with status, reason, start–end). Clicking a line row/name → Line screen.

### 4.5 Line (designed)
Total Production · Performance Indicator (OEE ring + A/P/Q bars) · Power KPI (Energy used kWh, Power factor) · Current Activity chart with tabs OEE / MTBF[h] / UPTIME[%] · right column: Cycle Time, Speed, Uptime charts with Avg/Min/Max · Time line (one row) · below (new, not in the XD): Machines of the line (name, type, status chip, MTBF, uptime) and Production by SKU (bar list).

### 4.6 Machines (designed by us)
Status summary chips from `meta.statusCounts` (click to filter) · filters: factory (admin), line, status, type · table (name, type, status chip, MTBF h, uptime h, line, factory) with pagination · row click opens a side drawer with `GET /machines/:id`. Mobile: table becomes stacked cards.

### 4.7 Planning (designed by us)
Line selector (factory then line; non-admin has a fixed factory) · list of plans from `GET /lines/:id/planning`: SKU, status chip (in progress / planned), start–end, produced / target with a progress bar. The in-progress plan is highlighted on top. Empty state when nothing is planned.

### 4.8 Reports (designed by us)
Filters: type, factory (admin) · table: title, type chip, factory, period, generated by, created at, pagination (`meta.totalPages`). The file column shows the file name with a disabled Download button and tooltip "File storage is not connected yet" (the API only stores a placeholder `fileUrl`).

### 4.9 Settings (designed by us)
Tabs: **Profile** (edit name; email, role and factory read-only) · **Security** (change password: current, new, confirm; min 8 chars; new ≠ current) · **Users** (admin only): search + role + factory filters, paginated table, "Add user" (register), edit (name, role, factory), delete with confirmation. Show server safety errors as messages (cannot delete yourself / last admin / change own role).

---

## 5. Screen → API map

All requests go through one axios instance; every success body is `{ success: true, data, meta? }`. Periods use `?period=`.

| Screen / block | Endpoint(s) |
|---|---|
| Login | `POST /auth/login` → `data: { token, user }` |
| Session bootstrap | `GET /auth/me` → `data.user` |
| Factory dropdown, Dashboard cards | `GET /factories?period=` (cards: `metrics`, `lastCompletedHour`, `activeLines`, `totalLines`) |
| Factory screen KPIs, Loss Tree, Usage | `GET /factories/:id?period=` → `{ factory, lines, metrics }` |
| Line dropdown | `GET /factories/:id/lines` |
| Factory timeline | `GET /factories/:id/timeline?period=` → `[{ lineId, name, lineCode, statusTimeline }]` |
| Line KPIs, machines, Loss Tree | `GET /lines/:id?period=` → `{ line, machines, metrics }` |
| Line charts (ALL 5 from ONE call) | `GET /lines/:id/metrics?period=&metric=oee` — every point already contains `oee, availability, performance, quality, mtbf, speed{avg,min,max}, cycleTime{avg,min,max}, uptimeMinutes, onPercent`; `metric` only changes `value`. Use one request and pick fields on the client. |
| Line timeline | `GET /lines/:id/timeline?period=` → `{ lineId, statusTimeline }` |
| SKU breakdown | `GET /lines/:id/production-by-sku?period=` |
| Planning | `GET /lines/:id/planning` |
| Machines | `GET /machines?factoryId=&lineId=&status=&type=&page=&limit=` · `GET /machines/:id` |
| Reports | `GET /reports?factoryId=&type=&page=&limit=` |
| Settings → Profile / Security | `PATCH /auth/me` (name only) · `PATCH /auth/change-password` |
| Settings → Users | `GET/PATCH/DELETE /users`, `/users/:id` · `POST /auth/register` |

Series buckets: hourly for `today` / `yesterday`, daily for `last_week` (`meta.interval`).

### Error contract
`{ success: false, message, errors?: [{ field, message }] }`. `401` → clear session and go to `/login` (except on the login request itself). `403` → "No access" page/toast. `429` → show `retryAfterSeconds` (also `Retry-After` header). Network failure → "Cannot reach the server".

### Derived values (compute on the client)
- Loss Tree %, per category: `minutes / (periodMinutes × metrics.lineCount) × 100`, where `periodMinutes = (meta.end − meta.start) / 60000`. ON/OFF uses `metrics.uptimeSplit.on` / `.off`. Speed loss and quality loss are in minutes too.
- Uptime chart: series `onPercent` (%); Avg/Min/Max from the series values.
- Cycle time and Speed Avg/Min/Max: from `metrics.cycleTime` and `metrics.speed` of the details response.
- Active lines text: `activeLines:totalLines`.

---

## 6. Gaps between the XD design and the API (and the decision)

| # | Gap | Decision |
|---|---|---|
| 1 | Calendar icon (custom date range) | API only supports today / yesterday / last_week. Icon shown disabled. |
| 2 | SLE and USLE rings | Removed (no data). OEE ring + A/P/Q bars everywhere. |
| 3 | Production in liters (`L`) | API gives bottles/packs/pallets. Show those units. |
| 4 | SKU / Production toggle on Dashboard | No factory-level SKU endpoint. Toggle hidden; SKU breakdown shown on the Line screen. Optional backend task later: `GET /factories/:id/production-by-sku`. |
| 5 | "Uptime [bottle]" unit | API gives running minutes and `onPercent`. Chart unit is `%`. |
| 6 | "Last Shift" label | No shift data. Label shows the selected period. |
| 7 | Rocket icon next to the dropdowns (XD file name: `machines`) | Machines shortcut with the current filters; Refresh lives in the page header. To be confirmed. |
| 8 | No real-time data | Manual refresh + optional auto-refresh every 60 s on the current screen (off for `yesterday`/`last_week`). |
| 9 | Report files | `fileUrl` points to nothing. Download disabled. |
| 10 | Timezone | The server computes "today" in the SERVER timezone. On a UTC host, "Today" starts at 02:00 Cairo time. Backend follow-up: add a `TZ`/`APP_TIMEZONE` setting. The frontend shows timestamps in the browser timezone. |
| 11 | Machines / Planning / Reports / Settings screens | Designed by us in the same style (section 4). |
| 12 | Icons missing from the exports (Dashboard, Reports, Logout, Calendar and more) | `lucide-react` with the same stroke style (2px, rounded). |

---

## 7. Technical architecture

**Stack:** Next.js 16 (App Router, `cacheComponents` and `partialPrefetching` already enabled), React 19, TypeScript (strict, no `any`), Tailwind 4, axios, `@tanstack/react-query`, `recharts` (area/line charts), `lottie-react`, `lucide-react`, `react-hook-form` + `zod` (forms, added in the Login task).
Rings, A/P/Q bars, Loss Tree, and the Time line are small custom SVG/CSS components (no library).
Radix UI primitives are used for the drawer, dropdowns and tooltips.

**Important Next.js notes (this version differs from older ones; read `node_modules/next/dist/docs/` before using any API):**
- `middleware` is now `proxy`. We do not use it (client-side session).
- With `cacheComponents`, anything that reads request data or `useSearchParams` must be inside `<Suspense>`. Protected screens are client components; the layout shell stays static.

**Folder structure**
```
src/
  app/
    (auth)/login/page.tsx
    (app)/layout.tsx              # shell + auth guard
    (app)/dashboard/page.tsx
    (app)/factories/[factoryId]/page.tsx
    (app)/factories/[factoryId]/lines/[lineId]/page.tsx
    (app)/machines|planning|reports|settings/page.tsx
  components/
    icons/       # SVG icons from XD converted to React components (currentColor)
    ui/          # Skeleton, Card, Button, StatusChip, EmptyState, ErrorState, LottiePlayer, BrandLogo
    layout/      # Sidebar, Topbar, Breadcrumb, PeriodTabs
    widgets/     # KpiRing, MetricBar, AreaMiniChart, TimelineBar, LossTree, UsageCard, ProductionCard
    features/    # dashboard/, factory/, line/, machines/, planning/, reports/, settings/
  context/       # AuthProvider
  hooks/         # useAuth, usePeriod, queries (useFactories, useLine, ...)
  services/      # api.ts (axios + interceptors), one file per resource
  types/         # api.ts (envelope, errors), domain types
  utils/         # cn, format, period, lossTree math
public/brand/ public/images/ public/lottie/
```

**Data layer:** one axios instance (`NEXT_PUBLIC_API_URL`), request interceptor adds the token, response interceptor converts failures into an `ApiError { status, message, fieldErrors, retryAfterSeconds }`. React Query: `staleTime` 30 s, no retry on 4xx, query keys include the period, factory and line ids.

**Types:** no `_id`, no `__v`. Ids are `id: string`. Copy the exact shapes from the backend (openapi + services). `login` returns `assignedFactory` as a string id, `/auth/me` returns `{ id, name } | null`; type both.

**Formatting:** thousands separators, 0 decimals for counts, 1–2 for rates; percentages with `%`; durations as `h m`; dates in the browser locale with 24 h time.

**Accessibility/quality:** semantic landmarks, visible focus, color is never the only signal (status chips have text), charts have text summaries, `prefers-reduced-motion` disables Lottie and chart animation.

---

## 8. Work breakdown (one prompt per task, each ends with lint + build passing and a commit)

| # | Task | Done when |
|---|---|---|
| T0 | Foundation: fix types and API client, providers, theme tokens, fonts, UI primitives (Skeleton, Card, Button, StatusChip, EmptyState, ErrorState, LottiePlayer), `/dev/ui` playground, AGENTS.md rules | `/dev/ui` shows tokens and primitives; types match the API; build and lint pass |
| T0b | Assets: copy the XD exports, convert icons to components, real `BrandLogo` and MES mark, `platform.svg` hero, update `/dev/ui` | All icons visible in `/dev/ui` in `ink` and in white; logo in red and white; build and lint pass |
| T1 | Auth: Login screen, AuthProvider (`/auth/me` bootstrap, 401 handling), route guard, role-based redirect, logout, 429 countdown | Admin and manager redirect correctly; refresh keeps the session; deleted/expired token returns to login |
| T2 | App shell: responsive Sidebar, Topbar (dropdowns, period tabs, refresh), breadcrumb, 403/404 pages | Navigation works on desktop, tablet and phone; period lives in the URL |
| T3 | Shared widgets: KpiRing, MetricBar, AreaMiniChart (Avg/Min/Max), TimelineBar, LossTree, UsageCard, ProductionCard, with skeletons | Each widget rendered in `/dev/ui` with sample data and its loading state |
| T4 | Dashboard (all factories) | Matches XD, real data, click opens Factory |
| T5 | Factory screen | Matches XD, Loss Tree % correct, timeline per line |
| T6 | Line screen (+ machines list, SKU breakdown) | Charts from one metrics call; tabs OEE/MTBF/UPTIME |
| T7 | Machines | Filters, status chips, pagination, detail drawer |
| T8 | Planning | Line selector, progress bars |
| T9 | Reports | Filters, pagination |
| T10 | Settings: Profile, Security, Users (admin) | All error messages from the API shown |
| T11 | Polish: responsive pass on all screens, Lottie files wired, empty/error states, auto-refresh, accessibility pass | Checked at 375, 768, 1280 and 1920 px |
| T12 | Final QA: role matrix test, README (run, env), build, remove `/dev/ui` from production | Role matrix passes |

**Working rules for each task:** commit before starting; read `AGENTS.md` and this file first; do not edit `back-end/`; if something needed is missing from the API, stop and report it instead of inventing it; compare the result with the XD screenshot; run `npm run lint` and `npm run build`; end with a short report (files changed, decisions, anything not done).

---

## 9. Role matrix for QA (T12)

| Action | admin | plant_manager / supervisor / engineer |
|---|---|---|
| See `/dashboard` | all factories | redirected to own factory |
| Open another factory by URL | yes | 403 page |
| Machines / Planning / Reports | all factories | own factory only |
| Settings → Users tab and register | yes | hidden, API returns 403 |
| Edit own name / change password | yes | yes |
