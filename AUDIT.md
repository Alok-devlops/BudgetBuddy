# BudgetBuddy — Comprehensive Codebase Audit

> **Status:** Read-only audit. No files were modified.
> **Audited on:** 2026-11-10 · Auditor: AI Architect (Antigravity)

---

## 1. Current Architecture

```
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND  (TanStack Start + React 19 + Vite 7 + TS 5.8)    │
│  Port: :8080 (dev, via Lovable config) or :5173 (plain Vite) │
│                                                              │
│  TanStack Router (file-based)                                │
│    └── / (Dashboard)                                         │
│          ├── Navbar                                          │
│          ├── TopBar                                          │
│          ├── StatCard × 3                                    │
│          ├── NLExpenseInput   ← posts to /chat               │
│          ├── CategoryBreakdown ← fetches /category-breakdown │
│          └── RecentExpenses   ← fetches /expenses            │
│                                                              │
│  TanStack Query → Axios → FastAPI                            │
└────────────────────────┬─────────────────────────────────────┘
                         │  HTTP (CORS)
┌────────────────────────▼─────────────────────────────────────┐
│  BACKEND  (FastAPI 0.136 + SQLAlchemy 2.0 + Python 3.13)    │
│  Port: :8000                                                 │
│                                                              │
│  Endpoints                                                   │
│    POST /chat              → parse_expense() → DB insert     │
│    GET  /expenses          → DB query (all, desc)            │
│    GET  /expenses/{id}     → DB query (single)               │
│    PUT  /expenses/{id}     → DB update                       │
│    DELETE /expenses/{id}   → DB delete                       │
│    GET  /summary           → aggregate query                 │
│    GET  /category-breakdown→ GROUP BY query                  │
│                                                              │
│  parser.py  (regex-only, no AI)                              │
│  SQLAlchemy ORM → PyMySQL → MySQL 8                          │
└──────────────────────────────────────────────────────────────┘
```

---

## 2. Existing Folder Structure

```
BudgetBuddy/
├── backend/
│   ├── main.py          FastAPI app + all 7 endpoints
│   ├── database.py      SQLAlchemy engine + session
│   ├── models.py        Expense ORM model
│   ├── schemas.py       Pydantic request/response models
│   ├── parser.py        Regex NL parser
│   ├── .env             DB credentials (NOT committed)
│   ├── .gitignore
│   └── venv/            Python 3.13 virtualenv
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts       Axios instance + typed API fns
│   │   │   └── mock.ts         Fallback mock data
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── CategoryBreakdown.tsx
│   │   │   │   ├── NLExpenseInput.tsx
│   │   │   │   └── StatCard.tsx
│   │   │   ├── expenses/
│   │   │   │   └── RecentExpenses.tsx
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.tsx
│   │   │   │   ├── Sidebar.tsx   ← BUILT but NEVER RENDERED
│   │   │   │   └── TopBar.tsx
│   │   │   └── ui/              44 shadcn/ui components
│   │   ├── hooks/
│   │   │   ├── use-mobile.tsx
│   │   │   └── useDashboard.ts
│   │   ├── lib/
│   │   │   ├── api/example.functions.ts
│   │   │   ├── config.server.ts
│   │   │   ├── error-capture.ts
│   │   │   ├── error-page.ts
│   │   │   ├── lovable-error-reporting.ts
│   │   │   └── utils.ts
│   │   ├── routes/
│   │   │   ├── __root.tsx       Root layout + QueryClientProvider
│   │   │   └── index.tsx        Dashboard page (only route)
│   │   ├── router.tsx
│   │   ├── routeTree.gen.ts     Auto-generated
│   │   ├── server.ts            SSR error wrapper
│   │   ├── start.ts             TanStack Start middleware
│   │   └── styles.css           Tailwind v4 + design tokens
│   ├── .env                     VITE_API_URL (NOT committed)
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── bunfig.toml
│
└── README.md
```

---

## 3. Working Components

| Component | File | Status |
|---|---|---|
| FastAPI server startup | `backend/main.py` | ✅ Working |
| Database connection | `backend/database.py` | ✅ Working (requires MySQL running) |
| Expense model | `backend/models.py` | ✅ Working |
| Pydantic schemas | `backend/schemas.py` | ✅ Working |
| `GET /expenses` | `backend/main.py:64` | ✅ Working |
| `GET /expenses/{id}` | `backend/main.py:69` | ✅ Working |
| `PUT /expenses/{id}` | `backend/main.py:81` | ✅ Working |
| `DELETE /expenses/{id}` | `backend/main.py:108` | ✅ Working |
| `GET /summary` | `backend/main.py:131` | ✅ Working |
| `GET /category-breakdown` | `backend/main.py:150` | ✅ Working |
| Axios client + base URL | `frontend/src/api/client.ts` | ✅ Working |
| TanStack Query hooks | `frontend/src/hooks/useDashboard.ts` | ✅ Working |
| Mock data fallback | `frontend/src/api/mock.ts` | ✅ Working (always fires when backend down) |
| Dashboard route | `frontend/src/routes/index.tsx` | ✅ Renders |
| Navbar | `frontend/src/components/layout/Navbar.tsx` | ✅ Working |
| TopBar | `frontend/src/components/layout/TopBar.tsx` | ✅ Working |
| StatCard | `frontend/src/components/dashboard/StatCard.tsx` | ✅ Working |
| CategoryBreakdown | `frontend/src/components/dashboard/CategoryBreakdown.tsx` | ✅ Working |
| NLExpenseInput | `frontend/src/components/dashboard/NLExpenseInput.tsx` | ✅ Renders (parser issues below) |
| RecentExpenses | `frontend/src/components/expenses/RecentExpenses.tsx` | ⚠️ Renders with mock only (schema mismatch) |
| Design system (CSS vars) | `frontend/src/styles.css` | ✅ Working |
| shadcn/ui components | `frontend/src/components/ui/` | ✅ All 44 present |

---

## 4. Broken Components

### 4.1 `Sidebar.tsx` — Built, Never Rendered

**File:** [`frontend/src/components/layout/Sidebar.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/layout/Sidebar.tsx)

The `Sidebar` component is a fully-built, 116-line component with budget progress ring, navigation items, and user profile section. However, **it is never imported or rendered anywhere** — not in `__root.tsx`, not in `index.tsx`, not in any layout wrapper.

```
// Sidebar is completely disconnected. No file imports it.
```

---

### 4.2 `NLExpenseInput` — Mutation Has No Error Handling

**File:** [`frontend/src/components/dashboard/NLExpenseInput.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/dashboard/NLExpenseInput.tsx#L11-L18)

The `useMutation` only defines `onSuccess`. There is **no `onError` callback**. When the backend returns HTTP 400 (parse failure) or HTTP 500 (DB error), the UI remains in a silent broken state — the input clears (it doesn't, since `setValue("")` is in `onSuccess`) but nothing tells the user what went wrong. The send button returns to enabled state with no feedback.

```ts
// Missing:
onError: (err) => { /* show toast or error message */ }
```

Additionally, the `Toaster` component from `src/components/ui/sonner.tsx` exists and is wired up, but **is never mounted in the app** (not in `__root.tsx`). So even if `toast()` was called, it would not display.

---

### 4.3 `RecentExpenses` — Schema Mismatch with Backend

**File:** [`frontend/src/components/expenses/RecentExpenses.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/expenses/RecentExpenses.tsx#L31-L35)
**Backend:** [`backend/schemas.py`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/backend/schemas.py#L13-L19)
**Frontend type:** [`frontend/src/api/client.ts`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/api/client.ts#L35-L41)

The frontend `Expense` interface and `RecentExpenses` component expect these fields:
```ts
{ id, title, category, amount, date }
```

The backend `ExpenseResponse` schema returns:
```python
{ id, amount, category, description }  # NO title, NO date
```

When the backend is live, `e.title` and `e.date` are both **`undefined`**. The component renders blank title and blank date for every row. Only the mock data has these fields with correct values, so the UI looks fine when the backend is down (always shows mock).

---

### 4.4 `Navbar.tsx` — All Nav Links Point to `/`

**File:** [`frontend/src/components/layout/Navbar.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/layout/Navbar.tsx#L4-L10)

```ts
const nav = [
  { label: "Dashboard", to: "/", ... },
  { label: "Expenses",  to: "/", ... },   // ← wrong
  { label: "Analytics", to: "/", ... },   // ← wrong
  { label: "Budgets",   to: "/", ... },   // ← wrong
  { label: "Settings",  to: "/", ... },   // ← wrong
];
```

Identical issue in `Sidebar.tsx`. All five/seven nav items are hardcoded to `"/"`. Clicking any navigation item is a no-op. The `active: true` flag is hardcoded only on "Dashboard" and never computed dynamically from the router state.

---

### 4.5 `StatCard.tsx` — Arrow Always Points Up (No Negative Delta Handling)

**File:** [`frontend/src/components/dashboard/StatCard.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/dashboard/StatCard.tsx#L33-L38)

```tsx
<ArrowUpRight className="size-3.5" />
<span className="font-medium">{delta}%</span>
```

The `ArrowUpRight` icon is hardcoded — it **never rotates to `ArrowDownRight`** even when `delta` is negative. Text colour is always green (`oklch(0.78 0.17 150)`). A negative delta (spending went down = good, or transactions went down = bad depending on context) always renders as a green upward arrow, which is misleading.

---

### 4.6 `__root.tsx` — Page Title Still Shows "Lovable App"

**File:** [`frontend/src/routes/__root.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/routes/__root.tsx#L80-L87)

```ts
{ title: "Lovable App" },
{ property: "og:title", content: "Lovable App" },
{ name: "twitter:site", content: "@Lovable" },
{ name: "author", content: "Lovable" },
```

These are Lovable scaffold defaults. The actual `index.tsx` route correctly sets `{ title: "BudgetBuddy — AI-powered Personal Finance" }` in its own `head()`, but the root `__root.tsx` head metadata ships Lovable branding into the HTML shell (OG tags, Twitter card, author).

---

## 5. Incomplete Implementations

### 5.1 Natural-Language Expense Parser — Severely Limited

**File:** [`backend/parser.py`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/backend/parser.py)

```python
pattern = r"spent\s+(\d+)\s+on\s+(.+)"
```

**Problems:**
- **Only one pattern:** Only accepts `"Spent <number> on <thing>"`. All other phrasings fail.
- **No decimal support:** `\d+` captures only integers. `"Spent 150.50 on coffee"` returns `None`.
- **Category = raw user text:** `match.group(2)` is the literal tail of the input (e.g., `"pizza yesterday"`) — it is treated as the category unmodified with no normalization or mapping.
- **No date extraction:** No date parsing whatsoever. The `Expense` model has no `date` column either.
- **No category intelligence:** There is no category classification — if the user says `"Spent 200 on uber"` the category stored is literally `"uber"`.
- **Frontend examples don't match parser:** The input placeholder shows `"Spent 200 on pizza"` (matches), but the chip examples show `"Coffee for 120"` and `"Electricity bill 850"` — both of which **return `None`** from the parser and get a 400 error.
- **Planned Gemini Flash integration:** Per the project specification, Gemini Flash should replace or augment this regex parser. Currently there is **zero AI integration** — no `google-generativeai` package, no API key, no AI-related code anywhere.

### 5.2 Speech-to-Text — Does Not Exist

**Finding:** After a full recursive search of all `.tsx` and `.ts` files for keywords `speech`, `audio`, `microphone`, `MediaRecorder`, `SpeechRecognition`, `webkitSpeech`, `transcri`, `Mic`, `Voice`, `Record`, `upload`, `FormData`, and `multipart` — **zero matches were found in the frontend source code.**

There is no backend endpoint for audio upload or transcription either. The README mentions "Voice-Based Expense Logging" under "Future Enhancements." 

**Conclusion:** Speech-to-text is **not started, not broken — it simply does not exist yet.**

### 5.3 Budget System — UI Only, No Backend Support

**File:** [`frontend/src/components/layout/Sidebar.tsx`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/components/layout/Sidebar.tsx#L70-L100)

The Sidebar renders a circular budget progress indicator with an "Edit" button. The budget data comes from `summary?.budget ?? { spent: 12500, total: 17500 }`. The backend `GET /summary` does **not return a `budget` field** — the Pydantic `SummaryResponse` has no such field. This always falls through to the hardcoded mock `{ spent: 12500, total: 17500 }`.

The mock data in `mock.ts` also defines `budget`. There is no `budget` table, no budget CRUD endpoints, no budget model in the ORM.

### 5.4 Trend Sparklines — API Has No Trend Data

**File:** [`frontend/src/api/client.ts`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/api/client.ts#L16-L26)
**Backend:** [`backend/main.py:144`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/backend/main.py#L144-L148)

The `Summary` TypeScript interface includes optional `trends` and `vs_last_month` fields used by `StatCard` to render sparklines and delta badges. The backend `SummaryResponse` **does not include these fields**. When the backend is live, `summary?.trends` and `summary?.vs_last_month` are always `undefined`, so all three StatCards render with no sparkline data and no delta.

### 5.5 `GET /expenses` — Ignores `limit` Query Parameter

**File:** [`backend/main.py:64`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/backend/main.py#L64-L67)

```python
def get_expenses(db: Session = Depends(get_db)):
    expenses = db.query(Expense).order_by(Expense.id.desc()).all()
```

The frontend sends `GET /expenses?limit=5` and `GET /expenses?limit=10`, but the backend accepts **no `limit` parameter** — it always returns every expense in the table. This will degrade into a full table scan as data grows.

### 5.6 `top_category` in Mock — Not in `Summary` Interface

**File:** [`frontend/src/api/mock.ts:12`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/api/mock.ts#L12)

```ts
top_category: { name: "Food", amount: 4500, percent: 36 },
```

The `Summary` TypeScript interface in `client.ts` does **not** declare `top_category`. This field exists in the mock but is never consumed by any component. TypeScript does not catch it because `mockSummary` is typed as `Summary` and extra properties in an object literal are allowed when the type is applied by assignment rather than a direct literal. This is a silent dead field.

### 5.7 `trends.top_category` in Mock — Not Rendered

**File:** [`frontend/src/api/mock.ts:17`](file:///c:/Users/mralo/OneDrive/Desktop/Code%20World/BudgetBuddy/frontend/src/api/mock.ts#L17)

```ts
trends: {
    top_category: wave(45),  // extra field, never rendered
}
```

No StatCard or chart consumes `trends.top_category`.

### 5.8 Multi-User / Auth — Not Implemented

The `Expense` model has no `user_id` column. All expenses are global. The hardcoded user name `"Mayank B."` / `"Mayank"` appears in `Navbar.tsx`, `Sidebar.tsx`, and `TopBar.tsx`. There is no authentication system, no JWT, no user model.

---

## 6. Existing API Endpoint Inventory

| Method | Endpoint | Handler | Request | Response | Notes |
|---|---|---|---|---|---|
| `GET` | `/` | `home()` | — | `{ message: str }` | Health check |
| `POST` | `/chat` | `chat()` | `{ message: str }` | `{ message, amount, category, description }` | Calls parser; 400 if parse fails |
| `GET` | `/expenses` | `get_expenses()` | — | `list[ExpenseResponse]` | No pagination; ignores `?limit` |
| `GET` | `/expenses/{id}` | `get_expense()` | path `id: int` | `ExpenseResponse` | 404 if not found |
| `PUT` | `/expenses/{id}` | `update_expense()` | `{ amount, category, description }` | `ExpenseResponse` | Requires all 3 fields (no partial update) |
| `DELETE` | `/expenses/{id}` | `delete_expense()` | path `id: int` | `{ message: str }` | 404 if not found |
| `GET` | `/summary` | `get_summary()` | — | `{ total_spent, total_transactions, average_expense }` | No trends/budget fields |
| `GET` | `/category-breakdown` | `get_category_breakdown()` | — | `list[{ category, amount, percent }]` | Division-safe (grand_total check) |

---

## 7. Speech-to-Text Failure Analysis

**Finding: Speech-to-text has not been implemented yet.**

No files exist for:
- A microphone button UI component
- Browser `SpeechRecognition` / `webkitSpeechRecognition` API hooks
- `MediaRecorder` for audio blob capture
- A backend endpoint for audio file upload (`/transcribe` or `/speech`)
- Any external provider integration (Whisper, Google Speech-to-Text, Gemini Live Audio)
- `multipart/form-data` audio upload in `client.ts`

The README lists "Voice-Based Expense Logging" under **Future Enhancements**, not existing features. This was described in the task specification as "incomplete or malfunctioning", but the actual codebase shows it was never started.

**Recommended approach when implementing:**
1. Frontend: Browser `SpeechRecognition` API (zero-dependency, works in Chrome/Edge) OR `MediaRecorder` → blob → upload to backend.
2. Backend: New `POST /transcribe` endpoint accepting `multipart/form-data` audio → Gemini Flash audio input (or Whisper) → returns transcript string → feeds into `parse_expense()`.

---

## 8. Frontend / Backend Compatibility Issues

| # | Issue | Frontend | Backend | Severity |
|---|---|---|---|---|
| 1 | `Expense.title` doesn't exist in DB | `client.ts:37`, `RecentExpenses.tsx:31` | `schemas.py:13` (no `title` field) | 🔴 High |
| 2 | `Expense.date` doesn't exist in DB | `client.ts:40`, `RecentExpenses.tsx:35` | `models.py` (no `date` column) | 🔴 High |
| 3 | `GET /expenses?limit=N` ignored | `client.ts:46-47` | `main.py:64-67` | 🟡 Medium |
| 4 | `summary.trends` never returned | `index.tsx:23`, `StatCard.tsx` | `SummaryResponse` (no trends) | 🟡 Medium |
| 5 | `summary.vs_last_month` never returned | `index.tsx:24` | `SummaryResponse` (no vs_last_month) | 🟡 Medium |
| 6 | `summary.budget` never returned | `Sidebar.tsx:27` | `SummaryResponse` (no budget) | 🟡 Medium |
| 7 | `postChat` response type mismatch | `client.ts:49` → `{ expense?, reply? }` | `/chat` returns `ChatResponse` → `{ message, amount, category, description }` | 🟡 Medium |
| 8 | CORS origin hardcoded to `:8080` | Frontend runs on `:5173` or `:8080` | `main.py:16` → `allow_origins=["http://localhost:8080"]` | 🟡 Medium |
| 9 | `PUT /expenses/{id}` requires all 3 fields | No PATCH support | `ExpenseUpdateRequest` (all required) | 🟢 Low |
| 10 | `top_category` in mock not in interface | `mock.ts:12` | — | 🟢 Low |

> [!CAUTION]
> Issue #8 (CORS) is the most likely reason API calls fail in development if the frontend dev server runs on port 5173. Only requests from `http://localhost:8080` are allowed. Any other origin gets a CORS rejection, which falls back silently to mock data.

---

## 9. Technical Debt and Security Concerns

### Security Concerns

| Concern | File | Details |
|---|---|---|
| ⚠️ DB password in `.env` committed to working tree | `backend/.env` | `DB_PASSWORD=radhe`. `.env` is in `.gitignore` so it won't be pushed, but it is plaintext on disk. |
| ⚠️ No authentication on any endpoint | `backend/main.py` | All expenses CRUD and analytics endpoints are fully public. Any client can read, create, update, or delete any expense. |
| ⚠️ No input sanitisation beyond Pydantic | `backend/main.py` | The `description` field stores raw user message text up to 255 chars. No XSS concern (pure JSON API), but no length enforcement at model layer either. |
| ⚠️ No rate limiting | `backend/main.py` | `/chat` endpoint can be called at any frequency. Combined with the parser always returning 400 for many inputs, this could spam the DB unnecessarily. |
| ⚠️ Error body exposes implementation details | `backend/main.py:52` | `"Failed to Create expense"` leaks that failure occurred at DB layer. Full exception is swallowed (`except Exception`) with no logging. |

### Technical Debt

| Debt | File | Details |
|---|---|---|
| Bare `except Exception` with no logging | `main.py:49,99,118` | DB errors are silently swallowed. No `logging.exception()` call. Impossible to diagnose production DB issues. |
| No Alembic / migration system | `backend/` | `Base.metadata.create_all(bind=engine)` on startup auto-creates tables but provides no migration path. Any schema change (e.g., adding `date`, `user_id`) requires dropping and recreating the table or manual SQL. |
| No `date` column on `Expense` | `backend/models.py` | The model has `id`, `amount`, `description`, `category`. No `created_at` or `date` timestamp. |
| Hardcoded user name | `Navbar.tsx`, `Sidebar.tsx`, `TopBar.tsx` | `"Mayank"` / `"Mayank B."` / `"mayankb@email.com"` are hardcoded strings. |
| `active: true` hardcoded on nav items | `Navbar.tsx:5`, `Sidebar.tsx:16` | Active state never reflects actual router location. |
| Sidebar built but dead | `Sidebar.tsx` | 116-line component that is never rendered. |
| Toaster mounted but invisible | `sonner.tsx`, `__root.tsx` | `<Toaster>` is never added to the app shell, so `toast()` calls are silent. |
| `example.functions.ts` is scaffold code | `lib/api/example.functions.ts` | A `getGreeting` server function from the Lovable scaffold that is never used by the app. |
| Lovable branding in root meta | `__root.tsx:80-87` | `"Lovable App"`, `"@Lovable"` in OG/Twitter tags. |
| Mock fallback masks real API failures | `useDashboard.ts:9,18,27` | `catch { return mockData }` silently suppresses all API errors. Users and developers never see real errors. |
| `Expense.id` typed as `number | string` | `client.ts:36` | Backend always returns `int` for `id`. The union type is unnecessarily broad. |
| `(import.meta as any).env` | `client.ts:4` | Using `as any` to access `import.meta.env` bypasses TypeScript's type safety. Should use `import.meta.env.VITE_API_BASE_URL` directly. |
| Wrong env var name | `client.ts:4` vs `.env:1` | `client.ts` reads `VITE_API_BASE_URL`. The `.env` file defines `VITE_API_URL`. The names don't match — the env var is never resolved, always falling back to `"http://localhost:8000"`. |
| `PieChart` icon imported but unused | `index.tsx:2` | `import { Calendar, FileText, LineChart, PieChart } from "lucide-react"` — `PieChart` is imported but never used. TypeScript `noUnusedLocals: false` suppresses the error. |
| Framework is TanStack Start (SSR), not plain Vite | `vite.config.ts`, `start.ts` | The README describes plain Vite. The actual setup is TanStack Start with Nitro SSR. This impacts deployment significantly — it cannot be deployed as a simple static site. |

---

## 10. Recommended Implementation Sequence

### Priority 1 — Critical Data Fixes (Break Before Any New Feature)

1. **Add `date` / `created_at` column to `Expense` model and schema**
   - `backend/models.py` → add `Column(DateTime, default=datetime.utcnow)`
   - `backend/schemas.py` → add `created_at: datetime` to `ExpenseResponse`
   - `frontend/src/api/client.ts` → rename `title → description`, add `date: string`, update `Expense` interface

2. **Fix `RecentExpenses` component to use `description` not `title`**
   - `frontend/src/components/expenses/RecentExpenses.tsx:31` → `{e.description}` or `{e.title ?? e.description}`

3. **Fix CORS origin to include the actual dev port**
   - `backend/main.py:16` → add `"http://localhost:5173"` and `"http://localhost:5174"` or use an env var

4. **Fix env var name mismatch**
   - `frontend/src/api/client.ts:4` → change `VITE_API_BASE_URL` to `VITE_API_URL`

### Priority 2 — Parser Improvements

5. **Expand `parser.py` to handle more natural language patterns**
   - Add patterns: `"<item> for <amount>"`, `"paid <amount> for <item>"`, `"<amount> on <item>"`
   - Add decimal support: `\d+(?:\.\d+)?`
   - Add category classification map (keyword → canonical category)
   - Fix the chip examples to actually parse: `"Coffee for 120"`, `"Electricity bill 850"`

6. **Add `limit` query parameter support to `GET /expenses`**
   - `backend/main.py:64` → add `limit: int = Query(50, ge=1, le=500)` and `.limit(limit)` to query

### Priority 3 — UI/UX Fixes

7. **Render `<Sidebar>` in the dashboard layout**
   - `frontend/src/routes/index.tsx` → wrap main content in a flex container, render `<Sidebar>` alongside

8. **Mount `<Toaster>` in app shell**
   - `frontend/src/routes/__root.tsx` → add `<Toaster />` inside `RootComponent`

9. **Add `onError` callback to `NLExpenseInput` mutation**
   - `frontend/src/components/dashboard/NLExpenseInput.tsx:11` → add `onError: () => toast.error("...")`

10. **Fix `StatCard` delta direction indicator**
    - Replace hardcoded `<ArrowUpRight>` with conditional `{delta >= 0 ? <ArrowUpRight> : <ArrowDownRight>}`
    - Add conditional colour (green for positive, red for negative)

11. **Fix nav item active state and routes**
    - Create route files: `expenses.tsx`, `analytics.tsx`, `budgets.tsx`, `settings.tsx`
    - Use TanStack Router's `useMatch` or `Link`'s `activeProps` for dynamic active state

12. **Replace Lovable branding in `__root.tsx`**
    - Update `title`, `og:title`, `og:description`, `twitter:site`, `author` meta tags

### Priority 4 — Backend Enhancements

13. **Add Alembic for migrations**
    - Prevents table-drop-and-recreate on any future schema change

14. **Add proper error logging**
    - Replace bare `except Exception` with `logging.exception()` in all 3 try/catch blocks

15. **Add `GET /expenses/{id}` to the exposed frontend API** (currently missing from `client.ts`)

### Priority 5 — Feature Implementation

16. **Implement Gemini Flash integration** for natural language parsing
    - Backend: `pip install google-generativeai`; new `gemini_parser.py` or augment `parser.py`
    - Add `GEMINI_API_KEY` to `.env`

17. **Implement Speech-to-Text**
    - Frontend: Add mic button to `NLExpenseInput`, use browser `SpeechRecognition` API (simplest path) or `MediaRecorder` → blob → upload
    - Backend (optional): `POST /transcribe` multipart endpoint → Gemini audio or Whisper

18. **Add trend data to `GET /summary`**
    - Compute last-N-days daily totals in SQL; add to `SummaryResponse`

19. **Add budget management** (table + CRUD endpoints + UI)

20. **Add authentication** (JWT, user model, per-user expense isolation)

---

## Prioritized Change List (Quick Reference)

| Priority | Change | File(s) | Status |
|---|---|---|---|
| 🔴 P1 | Add `created_at` to Expense model + schema | `models.py`, `schemas.py` | ✅ Completed |
| 🔴 P1 | Fix `Expense` interface / backward-compatible computed `title` and `date` | `schemas.py` | ✅ Completed (backend) |
| 🔴 P1 | Fix CORS origins to include `:5173` | `main.py` | ✅ Completed |
| 🔴 P1 | Fix env var name mismatch (`VITE_API_URL` vs `VITE_API_BASE_URL`) | `client.ts` | ⏳ Pending Frontend Phase |
| 🟠 P2 | Separate extractor layer from DB persistence & prep Gemini | `extractor.py`, `main.py` | ✅ Completed |
| 🟠 P2 | Add `limit` param to `GET /expenses` | `main.py`, `crud.py` | ✅ Completed |
| 🟡 P3 | Add input validation & HTTP exceptions to all endpoints | `main.py`, `schemas.py` | ✅ Completed |
| 🟢 P4 | Evaluate Alembic for schema migrations | `AUDIT.md` | ✅ Evaluated |
| 🟢 P4 | Add structured logging to API & error handlers | `main.py`, `database.py` | ✅ Completed |
| 🟢 P4 | Integration test suite (FastAPI TestClient) | `test_backend.py` | ✅ 54/54 Passed |

---

## 11. Backend Stabilization Phase — Completed Implementation

### Summary of Completed Backend Tasks

1. **Database Schema & ORM Model (`models.py`, `database.py`):**
   - Added `created_at` timestamp column to SQLAlchemy `Expense` model (`server_default=func.now()`, default `datetime.now(timezone.utc)`).
   - MySQL table was inspected: existing `created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP` was verified.
   - All 4 existing MySQL records were preserved without data loss or table drop.
   - Added `init_db(engine)` in `database.py` with automatic schema reflection to ensure `created_at` is safely added via `ALTER TABLE` if missing in other environments.
   - Added connection pool parameters: `pool_pre_ping=True`, `pool_recycle=3600`.
   - Hardened `.env` resolution using `Path(__file__).resolve().parent / ".env"`.

2. **Alembic Evaluation for Schema Migrations:**
   - **Evaluation:** Alembic is the official, industry-standard migration engine for SQLAlchemy. It provides deterministic, version-controlled revision scripts (`alembic/versions/*.py`) and tracks applied revisions via an `alembic_version` table.
   - **Current State:** The database currently has 1 table (`expenses`). For single-table stabilization without introducing extra dependencies, the safe runtime check in `init_db()` via SQLAlchemy inspection safely ensures columns exist without table deletion.
   - **Recommendation:** As the project expands to multi-table architecture (e.g. Users, Budgets, Categories, Transactions), Alembic should be adopted with `alembic init alembic` to manage complex column migrations, foreign keys, and indexes.

3. **Pluggable Extractor Architecture (`extractor.py`):**
   - Decoupled natural language parsing from database insertion.
   - Defined `ExpenseExtractor` Protocol and `ExtractedExpense` schema.
   - Implemented `RegexExpenseExtractor` wrapping baseline `parse_expense()` logic.
   - Added `FutureGeminiExpenseExtractor` architecture placeholder ready for Gemini Flash integration.
   - Blocked automatic persistence of unparseable or ambiguous messages (`is_ambiguous=True`).

4. **API Contract & Frontend Compatibility (`schemas.py`, `main.py`, `crud.py`):**
   - **`GET /expenses`**: Added `limit: int = Query(50, ge=1, le=500)`.
   - **`ExpenseResponse`**: Standardized to return `id`, `amount` (float), `category`, `description`, `created_at` (ISO datetime), plus computed `@computed_field` properties `title` (matching `description`) and `date` (formatted as `"Nov 10"`).
   - **`POST /chat`**: Standardized response to return `{ message, reply, amount, category, description, title, expense }`. This satisfies both root properties and nested `{ expense, reply }` expected by `postChat` in `client.ts`.
   - **`PUT /expenses/{id}`**: Added validation via `ExpenseUpdateRequest` (`amount > 0`, non-empty trimmed category/description).
   - **`DELETE /expenses/{id}`**: Standardized JSON response with `{ message, id, success: True }`.
   - **`GET /summary`**: Clean aggregate response with rounded float averages.
   - **`GET /category-breakdown`**: Division-safe percentages summing to 100%.

5. **Structured Logging & Error Handling:**
   - Configured `logging.basicConfig` with timestamp, log level, and component names.
   - Replaced bare `except Exception:` passes with `logger.exception()` and standard `HTTPException` (400, 404, 422, 500).

6. **Test Execution (`test_backend.py`):**
   - 54 integration assertions executed via `FastAPI TestClient`.
   - **Result: 54/54 PASSED (100% pass rate).**
   - Live MySQL end-to-end endpoint verification confirmed 4/4 preserved records returned with correct data structures.

