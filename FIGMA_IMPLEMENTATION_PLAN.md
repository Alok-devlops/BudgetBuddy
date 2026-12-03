# BudgetBuddy — Figma Implementation Plan

> **Status:** READ-ONLY analysis complete. Awaiting approval before modifying any source code.
> **Session ID:** 29b89abd-6250-4bb6-a2b6-6e5e1ef30ac3
> **File Key:** MseoLbGOEctiTREWV6y5wZ
> **Figma URL:** https://www.figma.com/design/MseoLbGOEctiTREWV6y5wZ/Untitled?node-id=0-1

---

## 1. Figma Document Structure

### Pages
| Page | Node ID | Description |
|------|---------|-------------|
| Page 1 | `0:1` | Only page — contains all screens and design system |

### Top-Level Frames on Page 1

| Frame Name | Node ID | Dimensions | Category |
|---|---|---|---|
| BudgetBuddy • Design system | `2:117` | 1440 × 1330 | Design System / Foundations |
| BudgetBuddy / Dashboard / Desktop | `2:217` | 1440 × 1080 | Screen |
| BudgetBuddy / Dashboard / Mobile | `2:272` | 390 × 1460 | Screen |
| BudgetBuddy / AI Assistant / Desktop | `2:302` | 1440 × 1080 | Screen |
| BudgetBuddy / AI Assistant / Mobile | `2:357` | 390 × 1120 | Screen |
| BudgetBuddy / Transactions / Desktop | `2:387` | 1440 × 1080 | Screen |
| BudgetBuddy / Transactions / Mobile | `2:442` | 390 × 1200 | Screen |
| BudgetBuddy / Analytics / Desktop | `2:472` | 1440 × 1080 | Screen |
| BudgetBuddy / Analytics / Mobile | `2:527` | 390 × 1390 | Screen |
| BudgetBuddy / Budgets / Desktop | `2:557` | 1440 × 1080 | Screen |
| BudgetBuddy / Budgets / Mobile | `2:612` | 390 × 1450 | Screen |
| BudgetBuddy / Settings / Desktop | `2:642` | 1440 × 1080 | Screen |
| BudgetBuddy / Settings / Mobile | `2:697` | 390 × 1200 | Screen |
| BudgetBuddy • Component states | `2:1691` | 1440 × 1330 | Component Library |

**Summary:** 6 desktop screens + 6 mobile screens + 1 design system frame + 1 component states frame.

---

## 2. Screen-by-Screen Design Analysis

### 2.1 Design System / Foundations (`2:117`)

**Purpose:** Defines the BudgetBuddy visual language.

#### Color Swatches (from frame)
| Token Name | Hex | Use |
|---|---|---|
| Primary text | `#F8FAFC` | Main text |
| Emerald | `#10B981` | Primary action / accent |
| Sky | `#38BDF8` | Chart / food category color |
| Canvas | `#0B0F14` | App background |
| Border | `#263341` | Subtle borders |
| Card | `#151D27` | Card surface |

#### Reusable Components Catalogued in Design System
| Component | Node ID | Dimensions |
|---|---|---|
| Button / Primary | `2:140` | 174 × 44 |
| Button / Secondary | `2:144` | 150 × 44 |
| Input / Search | `2:146` | 300 × 44 |
| Badge / Positive | `2:151` | 116 × 28 |
| Navigation / Active | `2:153` | 196 × 46 |
| Card / Metric | `2:160` | 260 × 132 |
| Card / Budget progress | `2:164` | 330 × 132 |
| Row / Transaction | `2:172` | 770 × 66 |
| Control / Toggle on | `2:179` | 44 × 26 |
| Modal / Confirm expense | `2:181` | 480 × 300 |
| Chart / Spending trend | `2:195` | 770 × 280 |
| Profile / Avatar | `2:212` | 40 × 40 |

#### Typography Scale (from design system description)
> `Display / 32–36    Heading / 20–24    Body / 14–16    Caption / 11–12`

---

### 2.2 Dashboard / Desktop (`2:217`) — 1440 × 1080

#### Layout Regions
| Region | Node ID | Dimensions | Position |
|---|---|---|---|
| Sidebar | `2:218` | 232 × 1080 | x:0, y:0 |
| Top navigation | `2:261` | 1208 × 82 | x:232, y:0 |
| Page body | `2:271` | 1136 × 922 | x:268, y:114 |

#### Sidebar Structure (`2:218`)
- **Brand mark:** 34 × 34 at (24, 31) — wallet icon + "BudgetBuddy" text
- **Tagline:** "YOUR MONEY, IN FOCUS" (11px, all caps)
- **Navigation items** (each at x:32, spaced 54px apart vertically starting y:132):
  - Dashboard (grid icon) — Active state uses `Navigation / Active` component
  - AI Assistant (spark icon)
  - Transactions (arrows icon)
  - Analytics (chart icon)
  - Budgets (wallet icon)
  - Settings (settings icon)
- **AI Helper card** (`2:249`) at (18, 804) — 196 × 146: spark icon + "Less admin. More life." + "Meet your assistant →"
- **Profile divider** at y:980
- **Profile / Avatar** (40 × 40) + "Ananya Sharma" + "Personal account" + chevron

#### Top Navigation (`2:261`)
- Page title "Dashboard" — 36px, SemiBold
- Search input (`Input / Search`) at x:716, 300 × 44
- Bell icon at x:1044
- Profile avatar at x:1116

#### Page Body (`2:271`) — 1136 × 922
- **Section label:** "YOUR MONEY, IN FOCUS" (12px, emerald, caps)
- **Greeting:** "Good evening, Ananya" (36px, SemiBold, `#F8FAFC`)
- **Sub-greeting:** "Good evening! Here's your financial overview." (17px, secondary)
- **Period selector:** `2:730` — 214 × 40 at (922, 22): "01 – 10 Nov 2026 ⌄"
- **Add transaction button:** `Button / Primary` at (962, 76)
- **Metric cards row** (y:136, spaced 290px apart, each 266 × 132):
  - Monthly spending (`2:736`)
  - Budget remaining (`2:740`)
  - Avg daily spend (`2:744`)
  - Total transactions (`2:748`)
- **Buddy Insight banner** (`2:752`) — 1136 × 72 at y:292
  - "✧" glyph (34px) + heading + body + "Ask Buddy →"
- **Monthly spending chart** (`2:757`) — 770 × 280 at (0, 388) — instance of `Chart / Spending trend`
- **Spending by category** (`2:774`) — 342 × 280 at (794, 388)
  - Donut chart + legend (Housing, Food & dining, Shopping, Transport, Other)
- **Recent transactions** (`2:799`) — 770 × 230 at (0, 692)
  - 3 × `Row / Transaction` instances
- **Monthly budget** (`2:823`) — 342 × 230 at (794, 692)
  - Large remaining amount + progress bar + spent/total labels
- **3D Buddy mascot placeholder** (`6:195`) — 142 × 108 at (742, 0)

---

### 2.3 Dashboard / Mobile (`2:272`) — 390 × 1460

#### Layout Regions
| Region | Node ID | Dimensions |
|---|---|---|
| Mobile navigation | `2:273` | 390 × 116 |
| Page body | `2:280` | 350 × 1224 (20px inset each side) |
| Bottom navigation | `2:281` | 390 × 80 |

#### Mobile Page Body
- Greeting: "Good evening, Ananya" (29px)
- **2 × 2 metric card grid** (each 169 × 110):
  - Monthly spending (`2:835`) + Remaining budget (`2:839`)
  - Average daily spending (`2:843`) + Total transactions (`2:847`)
- **Buddy insight banner** (`2:851`) — 350 × 88
- **Spending trend chart** (`2:854`) — 350 × 228
- **Category breakdown list** (`2:866`) — 350 × 190
- **Recent transactions** (`2:883`) — 350 × 172 (2 rows, simplified)
- **Monthly budget bar** (`2:891`) — 350 × 96

#### Bottom Navigation (Mobile)
Tabs: Home (grid) · Buddy (spark) · Activity (arrows) · Insights (chart) · Budgets (wallet)

---

### 2.4 AI Assistant / Desktop (`2:302`) — 1440 × 1080

#### Layout Regions
| Region | Node ID | Dimensions |
|---|---|---|
| Sidebar | `2:303` | 232 × 1080 |
| Top navigation | `2:346` | 1208 × 82 |
| Page body | `2:356` | 1136 × 922 |

#### Page Body
- **Section label:** "A LITTLE HELP. A LOT OF CLARITY."
- **Heading:** "Money talk, minus the money stress." (44px height)
- **Sub-heading:** "Track a purchase, spot a pattern, or simply ask a question."
- **Conversation panel** (`2:899`) — 826 × 800:
  - **Buddy identity header** (`2:900`) — 824 × 85: ✧ glyph (52px) + "Buddy" (29px) + "Your personal finance copilot" + "● Here for you" status
  - **Date separator** "TODAY · 10 NOV"
  - **Assistant welcome bubble** (`2:906`) — 600 × 68: "Hi Ananya! What can I help you with today?"
  - **User message bubble** (`2:908`) — 460 × 62: "I spent ₹450 on dinner yesterday."
  - **Buddy reply** (`2:912`): "I found an expense of ₹450 under Food. Would you like to save it?"
  - **Pending transaction card** (`2:913`) — 550 × 187:
    - Label: "REVIEW EXPENSE"
    - Description: "Dinner" (29px)
    - Amount: "₹450" (38px)
    - Meta: "Food & dining · 09 Nov 2026 · UPI"
    - `Button / Primary` ("Save expense") + `Button / Secondary` ("Cancel")
  - **Disclaimer:** "Nothing is added until you confirm."
  - **Suggested prompts** (3 chips, 248 × 34): "How much did I spend?", "Show my food budget", "Find subscriptions"
  - **Message composer** (`2:931`) — 773 × 60: placeholder text + mic icon + send button
  - **Privacy note:** "Your financial data stays private and encrypted."
- **Chat history panel** (`2:940`) — 286 × 367:
  - "Your conversations" heading
  - "New chat" button (`Button / Secondary`)
  - "TODAY" / "THIS WEEK" sections with conversation items
- **Assistant capabilities panel** (`2:950`) — 286 × 255:
  - "More than a spreadsheet."
  - Capability bullets: Log expenses naturally, Understand your patterns, Plan a little smarter
  - "Always review AI suggestions."

---

### 2.5 AI Assistant / Mobile (`2:357`) — 390 × 1120

- **Chat history selector** (`2:956`) — dropdown "Dinner expense ⌄" + "+ New chat" link
- **Buddy identity** — ✧ glyph + "Buddy" + "● Your private finance copilot" + mascot placeholder
- Same chat flow: user message → Buddy reply → `Pending expense` card (350 × 218) → suggested prompt → composer

---

### 2.6 Transactions / Desktop (`2:387`) — 1440 × 1080

#### Page Body Layout
- **Section label:** "THE DETAILS MAKE THE DIFFERENCE"
- **Heading:** "Every little thing, accounted for."
- **Buttons:** `Button / Primary` ("Add transaction") + `Button / Secondary` ("Export")
- **Monthly summary bar** (`2:1000`) — 1136 × 88: Total + Transaction count + Date range
- **Transactions table** (`2:1006`) — 1136 × 632:
  - Search input (300 × 44) + Date filter dropdown (230 × 44)
  - **Category filter chips** (32px height, pill shape): All expenses, Food & dining, Shopping, Transport, Housing, Other
  - **Table header:** TRANSACTION · CATEGORY · DATE · METHOD · AMOUNT · ACTIONS
  - **Transaction rows** (each separated by 1px divider):
    - Category icon tile (36 × 36, `#102c26` background) + name (14px, SemiBold) + description (11px, secondary)
    - Category badge (138 × 26)
    - Date (13px)
    - Method (13px): UPI / Card • 4242 / Bank transfer
    - Amount (16px, SemiBold, `−₹` prefix)
    - Actions: edit icon (20 × 20) + trash icon (20 × 20)
  - **Sample data:** The Green Bowl (₹450), Uber (₹280), Amazon (₹1,299), Blue Tokai (₹320), Monthly rent (₹15,000), Netflix (₹649)
  - **Pagination:** "Showing 1–6 of 86 transactions" + "← Previous 1 2 3 … 15 Next →"
- **Quick capture tip bar** (`2:1127`) — 1136 × 40

---

### 2.7 Transactions / Mobile (`2:442`) — 390 × 1200

- Buttons row + Search input (full-width, 350 × 44)
- **Mobile filter row** (`2:1142`) — 350 × 38: "All categories ⌄" + "01–10 Nov ⌄" (two dropdowns)
- **Expense summary** — ₹32,450 total + count
- **Transactions list** (`2:1152`) — vertically stacked rows with:
  - Category tile (34 × 34) + name (16px) + meta (12px: Category · date)
  - Amount (15px, right-aligned)
  - "Edit" text link + trash icon
- **Load more** button (`2:1214`)

---

### 2.8 Analytics / Desktop (`2:472`) — 1440 × 1080

#### Page Body Layout
- **Section label:** "LESS GUESSWORK. MORE PERSPECTIVE."
- **Heading:** "See the bigger picture."
- **Period selector** (`2:1219`) — 206 × 42: "November 2026 ⌄"
- **4 metric cards** (y:125, same as Dashboard, 260 × 132 each)
- **Monthly spending trends** (`2:1237`) — 662 × 310: 6-month bar chart (Jun–Nov), gridlines at ₹0/₹20k/₹40k/₹60k
- **Category comparison** (`2:1260`) — 450 × 310: Side-by-side horizontal bars for Nov vs Oct per category
- **Spending distribution** (`2:1284`) — 420 × 307: Donut chart + % legend (Housing 46.2%, Food 21.1%, Shopping 16.6%, Transport 9.9%, Other 6.2%)
- **Buddy financial insights** (`2:1309`) — 692 × 307: Narrative insight cards (commute down, shopping watch)

---

### 2.9 Analytics / Mobile (`2:527`) — 390 × 1390

- 2 metric summary cards (Month-to-date + vs October comparison)
- Monthly spending trends (350 × 250 — 6-month bar chart)
- Category comparisons (350 × 263 — Nov vs Oct bars)
- Spending distribution (350 × 188 — donut + legend)
- Buddy insight card (350 × 180)

---

### 2.10 Budgets / Desktop (`2:557`) — 1440 × 1080

#### Page Body Layout
- **Section label:** "A PLAN FOR THE THINGS THAT MATTER"
- **Heading:** "Make room for more."
- **Button:** `Button / Secondary` ("Manage budget")
- **Monthly budget overview** (`2:1407`) — 1136 × 180:
  - "NOVEMBER 2026" label
  - Remaining amount "₹17,550" (51px height — display size)
  - "remaining from your ₹50,000 budget"
  - Right side: "64.9% used", "₹32,450 spent", progress bar (354 × 8), "20 days left"
- **"Your category budgets" header** + "5 categories · ₹50,000 allocated" + `Button / Primary` ("Add budget")
- **Budget cards** in 3-column grid (each 362 × 204):
  - Food & dining (`2:1422`): ₹6,850 / ₹10,000 · 68.5% · "On track" badge
  - Shopping (`2:1433`): ₹5,400 / ₹9,000 · 60% · "On track" badge
  - Transport (`2:1444`): ₹3,200 / ₹8,000 · 40% · "On track" badge
  - Housing (`2:1455`): ₹15,000 / ₹15,000 · 100% · "Fully used" badge
  - Other (`2:1466`): ₹2,000 / ₹8,000 · 25% · "On track" badge
  - Buddy guidance card (`2:1477`): "✧ Keep your future in mind." + daily budget calc
- **Budget reassurance bar** (`2:1481`) — 1136 × 52: "Budgets are a guide, not a guilt trip."

---

### 2.11 Budgets / Mobile (`2:612`) — 390 × 1450

- Monthly budget overview (350 × 178) with progress bar
- 5 budget category items stacked (each 350 × 130)
- Buddy guidance card (350 × 122)

---

### 2.12 Settings / Desktop (`2:642`) — 1440 × 1080

#### Page Body Layout (`2:696`) — 1136 × 922
- **Section label:** "PERSONAL FINANCE, PERSONALISED"
- **Heading:** "Make yourself at home."
- **Button:** `Button / Primary` ("Save changes")
- **Profile settings** (`2:1552`) — 704 × 337:
  - Avatar (64 × 64) + name + "Personal account · Member since June 2026" + "Change photo"
  - Form fields (318 × 44 each): Full name, Email address, Country/region (India ⌄), Currency (INR — Indian Rupee ₹ ⌄)
- **Preferences** (`2:1570`) — 408 × 337:
  - "Little details. A better daily rhythm."
  - Toggle rows (separated by 1px dividers): Budget alerts, Weekly insights, Voice input
- **Appearance** (`2:1587`) — 704 × 274:
  - 3 theme options (each 210 × 130): Light (hidden ✓), Dark (✓ active), System
- **Privacy & security** (`2:1609`) — 408 × 274:
  - "Your money. Your business." heading
  - Checkmarks: Review before Buddy saves, Export your data
  - "Manage privacy →"
- **Assistant preferences** (`2:1614`) — 1136 × 140:
  - Language: English (India), Week starts on: Monday, Date format: DD MMM YYYY

---

### 2.13 Settings / Mobile (`2:697`) — 390 × 1200

- Profile card (350 × 298): avatar (50 × 50) + name + Full name field + Email field + "India · INR (₹) Edit region →"
- Preferences card (350 × 220): Budget alerts, Weekly insights, Voice input toggles
- Appearance card (350 × 182): 3 theme option thumbnails (100 × 105 each)
- Language preference row (350 × 52)

---

### 2.14 Component States (`2:1691`) — 1440 × 1330

#### Sections
1. **01 / BUTTONS** — Button/Primary states: Default, Hover, Disabled (all 174 × 44)
2. **02 / INPUTS** — Input/Amount states: Default, Focus, Error (each 420 × 104)
3. **03 / FEEDBACK & STATUS** badges: On track, Fully used, Needs review, Pending (each 150 × 32)
4. **04 / CONFIRMATION & EMPTY STATES:**
   - `Modal / Confirm expense` (480 × 300)
   - `Empty state / Transactions` (`2:1753`) — 406 × 300
   - `Toast / Expense saved` (`2:1761`) — 402 × 92
   - `Voice / Listening` (`2:1764`) — 402 × 184
5. **SPACING SCALE:** 4 · 8 · 12 · 16 · 24 · 32 · 48 px
6. **NOTES:** Radii 12–16px, Controls 44px, Desktop 1440px, Mobile 390px

---

## 3. Design Tokens

> All tokens extracted from `get_variable_defs` on file `MseoLbGOEctiTREWV6y5wZ`. All are **measured values**.

### 3.1 Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `action/primary` | `#10B981` | Emerald — buttons, active nav, progress bars, positive metrics |
| `text/primary` | `#F8FAFC` | Main text color |
| `text/secondary` | `#94A3B8` | Sub-text, captions, metadata |
| `text/on-accent` | `#0B0F14` | Text on emerald buttons (dark on bright) |
| `surface/canvas` | `#0B0F14` | App-level background |
| `surface/card` | `#151D27` | Card and panel surfaces |
| `surface/accent` | `#102C26` | Subtle emerald tint for active states |
| `border/subtle` | `#263341` | Card borders, dividers, input borders |
| `chart/food` | `#38BDF8` | Sky blue — used for food category chart |
| `chart/area-top` | `#10B98133` | Chart area fill gradient top (20% alpha emerald) |
| `chart/area-bottom` | `#10B98100` | Chart area fill gradient bottom (fully transparent) |

> **No dark/light mode toggle defined in variables.** The design is exclusively dark-themed. The Settings screen shows Light/Dark/System appearance options as a _UI preference_, but no separate light-mode token set exists in the Figma variable collection.

### 3.2 Typography Tokens

All text uses **Inter** typeface. All `lineHeight: 100` (tight), `letterSpacing: 0`.

| Token | Size | Weight | Style |
|---|---|---|---|
| `BudgetBuddy/36px/Semi Bold` | 36px | 600 | Display heading |
| `BudgetBuddy/30px/Semi Bold` | 30px | 600 | Metric value (large) |
| `BudgetBuddy/28px/Semi Bold` | 28px | 600 | Section heading |
| `BudgetBuddy/22px/Semi Bold` | 22px | 600 | Card heading / modal heading |
| `BudgetBuddy/18px/Medium` | 18px | 500 | Sub-heading |
| `BudgetBuddy/17px/Semi Bold` | 17px | 600 | Subsection title |
| `BudgetBuddy/15px/Regular` | 15px | 400 | Body text |
| `BudgetBuddy/14px/Semi Bold` | 14px | 600 | Transaction name, row primary |
| `BudgetBuddy/14px/Medium` | 14px | 500 | Category label, card primary |
| `BudgetBuddy/14px/Regular` | 14px | 400 | Body text |
| `BudgetBuddy/13px/Semi Bold` | 13px | 600 | Button label |
| `BudgetBuddy/13px/Medium` | 13px | 500 | Chip / badge text |
| `BudgetBuddy/13px/Regular` | 13px | 400 | Table data |
| `BudgetBuddy/12px/Semi Bold` | 12px | 600 | Section label (caps) |
| `BudgetBuddy/12px/Regular` | 12px | 400 | Caption |
| `BudgetBuddy/11px/Medium` | 11px | 500 | Sub-caption |
| `BudgetBuddy/11px/Regular` | 11px | 400 | Fine print, secondary rows |
| `BudgetBuddy/10px/Medium` | 10px | 500 | Axis labels |
| `BudgetBuddy/10px/Regular` | 10px | 400 | Axis labels |

### 3.3 Spacing Scale (from Component States frame)

| Step | Value | Typical Use |
|---|---|---|
| xs | 4px | Inner micro-gaps |
| sm | 8px | Base unit |
| md | 12px | Small padding |
| lg | 16px | Card inner padding |
| xl | 24px | Section gap |
| 2xl | 32px | Major section gap |
| 3xl | 48px | Page-level separation |

### 3.4 Border Radius

| Use | Value |
|---|---|
| Cards, buttons, inputs | 12px |
| Avatar | 20px (pill) |
| Progress bars, toggles | 3–12px |
| Controls height | 44px |

### 3.5 Shadows & Effects

| Use | Value |
|---|---|
| `Button / Primary` glow | `drop-shadow(0px 0px 7px rgba(16,185,129,0.08))` |
| Cards | No shadow — rely on background color contrast |

---

## 4. Component Inventory

### 4.1 Reusable Base Components (defined in Design System)

| Component | Node ID | Size | Notes |
|---|---|---|---|
| `Button / Primary` | `2:140` | 174 × 44 | Emerald bg, `text/on-accent`, SemiBold 13px, r-12px; has states: Default/Hover/Disabled |
| `Button / Secondary` | `2:144` | 150 × 44 | `surface/card` bg + `border/subtle` border, `text/primary`, Medium 13px |
| `Input / Search` | `2:146` | 300 × 44 | `surface/card` + `border/subtle`, search icon (20×20) + placeholder 13px secondary |
| `Badge / Positive` | `2:151` | 116 × 28 | `surface/accent` bg, emerald text, 11px Medium |
| `Navigation / Active` | `2:153` | 196 × 46 | `surface/accent` bg, r-12px, emerald label SemiBold 13px |
| `Card / Metric` | `2:160` | 260 × 132 | `surface/card` + `border/subtle` border, r-12px; label (13px), value (30px), trend (11px emerald) |
| `Card / Budget progress` | `2:164` | 330 × 132 | category icon + name + "X / Y" amount + progress bar 6px |
| `Row / Transaction` | `2:172` | 770 × 66 | category tile (40×40, `surface/accent`) + name (14px SemiBold) + meta (11px) + amount (14px SemiBold) |
| `Control / Toggle on` | `2:179` | 44 × 26 | Emerald bg, white thumb, r-12px |
| `Modal / Confirm expense` | `2:181` | 480 × 300 | `surface/card` + spark icon + heading (22px) + meta + buttons |
| `Chart / Spending trend` | `2:195` | 770 × 280 | `surface/card`, gridlines (`border/subtle`), cumulative area chart SVG |
| `Profile / Avatar` | `2:212` | 40 × 40 | Circular (r-20px), image |

### 4.2 Badge States (from Component States)

| Badge | Node ID | Appearance |
|---|---|---|
| On track | `2:1730` | 150 × 32 |
| Fully used | `2:1732` | 150 × 32 |
| Needs review | `2:1734` | 150 × 32 |
| Pending | `2:1736` | 150 × 32 |

### 4.3 Overlay Components (from Component States)

| Component | Node ID | Size |
|---|---|---|
| `Empty state / Transactions` | `2:1753` | 406 × 300 |
| `Toast / Expense saved` | `2:1761` | 402 × 92 |
| `Voice / Listening` | `2:1764` | 402 × 184 |

---

## 5. Layout Specifications

### 5.1 Desktop Layout Grid

```
┌──────────────────────────────────────────┐  1440px
│ Sidebar: 232px │  Top bar: 1208px × 82px │
│                ├──────────────────────────┤
│                │  Page body: 1136px       │
│                │  (x:268, y:114)          │
│                │  Padding-left: 36px      │
└────────────────┴──────────────────────────┘
```

- **Sidebar width:** 232px fixed
- **Content area start:** x=268 (sidebar 232 + 36px gap)
- **Top bar height:** 82px
- **Page body dimensions:** 1136 × 922
- **Page body left padding:** ~36px from content start → nav items at x:64 from sidebar edge

### 5.2 Mobile Layout

```
┌──────────┐  390px
│ Nav: 116px│
├──────────┤
│ Body:     │
│ 20px inset│
│ → 350px   │
│ content   │
├──────────┤
│ BottomNav │
│   80px    │
└──────────┘
```

- **Mobile viewport:** 390px
- **Body inset:** 20px each side → 350px content width
- **Top nav height:** 116px (status bar 60px + header ~56px)
- **Bottom nav height:** 80px + 4px home indicator

### 5.3 Metric Card Layout (Desktop, 266 × 132)

- 4 cards, x positions: 0, 290, 580, 870 (290px step)
- Each card is actually 266px wide with 24px gap

### 5.4 Budget Card Layout (Desktop, 362 × 204)

- 3 columns, x positions: 0, 386, 772 (386px step = 362 + 24px gap)
- 2 rows: y:414 and y:638 (204 + 30px gap)

### 5.5 Two-Column Layout (Analytics, Transactions)

- Left panel: ~770px wide (chart / table)
- Right panel: ~342–366px wide (category panel / budget panel)
- Gap: 24px

---

## 6. Asset Inventory

### 6.1 SVG Icons (extracted from Design Context — temporary Figma URLs)

> ⚠️ All URLs below are **temporary** (expire in 7 days). They must be downloaded during implementation.

| Asset | Constant Name | Figma URL |
|---|---|---|
| Profile avatar image | `imgProfileAvatar` | `https://www.figma.com/api/mcp/asset/fdffe2c8-dd9b-4952-9be2-bf876a4fef62.png` |
| Cumulative spending SVG | `imgCumulativeSpending32450` | `https://www.figma.com/api/mcp/asset/caa93f1c-53a4-43bb-b3fa-2ba772a17386.svg` |
| Plus icon | `imgPlusIcon` | `https://www.figma.com/api/mcp/asset/4bb29489-6f82-4a44-83ac-757daa69be07.svg` |
| Spark icon | `imgSparkIcon` | `https://www.figma.com/api/mcp/asset/213fcc70-18ac-4b71-ac46-9208013172c1.svg` |
| Food icon | `imgFoodIcon` | `https://www.figma.com/api/mcp/asset/20c8ee5c-d69c-491a-85c8-7ceca07cb4a0.svg` |
| Grid icon | `imgGridIcon` | `https://www.figma.com/api/mcp/asset/cd8feb31-92bd-4c32-9dae-a315f30f3e51.svg` |
| Search icon | `imgSearchIcon` | `https://www.figma.com/api/mcp/asset/dc5599f2-b62d-4649-b5b1-46356e00f96a.svg` |

### 6.2 Icon Set Referenced (by name, not yet extracted)

The following icons are referenced by name in the layer tree and need to be extracted or replaced with an icon library equivalent:
- `wallet icon` (sidebar brand, Budgets nav)
- `grid icon` (Dashboard nav)
- `spark icon` (AI Assistant nav, AI helper card)
- `arrows icon` (Transactions nav)
- `chart icon` (Analytics nav)
- `settings icon` (Settings nav)
- `bell icon` (top bar notifications)
- `down icon` (profile chevron)
- `mic icon` (voice input in AI Assistant composer)
- `send icon` (AI Assistant composer)
- `food icon` (transaction rows)
- `car icon` (transport rows)
- `bag icon` (shopping rows)
- `house icon` (housing rows)
- `other icon` (other rows)
- `edit icon` (transaction table actions)
- `trash icon` (transaction table actions)
- `menu icon` (mobile hamburger)
- `plus icon` (primary button)
- `search icon` (input)

**Recommendation:** Use `lucide-react` (already common in shadcn/ui projects) for all icons — map to equivalents.

### 6.3 Special Assets

| Asset | Location | Notes |
|---|---|---|
| 3D Buddy Mascot (desktop) | `6:195` — 142 × 108 | Placeholder only — white + emerald, "reserved" per design |
| 3D Buddy Mascot (mobile) | `6:199` — 72 × 76 | Placeholder only |
| Buddy Mascot (AI, desktop) | `6:202` — 286 × 130 | Placeholder only |
| Buddy Mascot (AI, mobile) | `6:206` — 60 × 59 | Placeholder only |
| Spending line chart SVG | `2:862`, `2:863` | Vector paths — will be replaced by Recharts |
| Donut charts | `2:1673`, `2:1679`, `2:1685` | Will be replaced by Recharts PieChart |
| Bar charts | `2:1248–2:1258` | Will be replaced by Recharts BarChart |

---

## 7. Existing Frontend Architecture Mapping

### 7.1 Stack vs Design Requirements

| Design Need | Frontend Stack | Status |
|---|---|---|
| Dark-only theme | Tailwind CSS v4 (`dark` class / CSS vars) | Needs Tailwind CSS vars for design tokens |
| Inter font | Currently not explicitly loaded | Add Google Fonts / local Inter |
| `surface/card` cards | shadcn/ui `Card` component | ✅ Available — needs color override |
| Modal / Confirm expense | shadcn/ui `Dialog` | ✅ Available |
| Toggle | shadcn/ui `Switch` | ✅ Available |
| Input / Search | shadcn/ui `Input` | ✅ Available |
| Sidebar | Custom `Sidebar.tsx` exists but never rendered | ⚠️ Needs update + render |
| Spending trend chart | Recharts `AreaChart` | ✅ Available |
| Donut chart | Recharts `PieChart` | ✅ Available |
| Bar chart | Recharts `BarChart` | ✅ Available |
| Toast / Expense saved | shadcn/ui `Toaster` | ⚠️ Installed but never mounted |
| Progress bar | shadcn/ui `Progress` | ✅ Available |
| Badge variants | shadcn/ui `Badge` | ✅ Available |
| Avatar | shadcn/ui `Avatar` | ✅ Available |
| Responsive mobile nav | None currently | ❌ Needs creation |
| Bottom navigation | None currently | ❌ Needs creation |
| Chat interface | None currently | ❌ Needs creation |
| NL expense input | `NLExpenseInput.tsx` exists | ⚠️ Has bugs (no error handler) |

### 7.2 Route-to-Screen Mapping

| Figma Screen | Current Route | Required Route | Status |
|---|---|---|---|
| Dashboard | `/` → `routes/index.tsx` | `/` | ⚠️ Exists, needs redesign |
| AI Assistant | None | `/assistant` | ❌ Not created |
| Transactions | None | `/transactions` | ❌ Not created |
| Analytics | None | `/analytics` | ❌ Not created |
| Budgets | None | `/budgets` | ❌ Not created |
| Settings | None | `/settings` | ❌ Not created |

### 7.3 Existing Components vs Figma Equivalents

| Existing Component | Figma Equivalent | Action Needed |
|---|---|---|
| `StatCard.tsx` | `Card / Metric` (`2:160`) | Redesign to match: 266×132, correct font sizes |
| `CategoryBreakdown.tsx` | Spending by category panel (`2:774`) | Redesign with Recharts PieChart |
| `NLExpenseInput.tsx` | Message composer (`2:931`) | Redesign as chat composer, fix bugs |
| `RecentExpenses.tsx` | Recent transactions (`2:799`) | Redesign to match Row/Transaction style |
| `Sidebar.tsx` | Sidebar (`2:218`) | Redesign to match Figma; mount in `__root.tsx` |
| `Navbar.tsx` | Top navigation (`2:261`) | Redesign to match Figma TopBar |
| `TopBar.tsx` | Top navigation | Merge with Navbar or replace |
| None | AI Assistant screen | Create from scratch |
| None | Transactions table | Create from scratch |
| None | Analytics charts | Create from scratch |
| None | Budget cards | Create from scratch |
| None | Settings panels | Create from scratch |

### 7.4 API Integration Requirements

| Feature | Backend Endpoint | Status |
|---|---|---|
| Dashboard metrics | `GET /summary` | ✅ Available |
| Category breakdown | `GET /category-breakdown` | ✅ Available |
| Recent transactions | `GET /expenses?limit=5` | ✅ Available |
| All transactions (paginated) | `GET /expenses?limit=N` | ✅ Available (no server-side pagination yet) |
| Add transaction (NL) | `POST /chat` | ✅ Available |
| Edit transaction | `PUT /expenses/{id}` | ✅ Available |
| Delete transaction | `DELETE /expenses/{id}` | ✅ Available |
| Budget data | None | ❌ Backend endpoint missing |
| Analytics trends | None | ❌ Backend endpoint missing (only basic summary exists) |
| Settings persistence | None | ❌ Not planned yet |

---

## 8. Implementation Sequence

### Phase 1 — Design Token Foundation
1. Define CSS custom properties from Figma tokens in `frontend/src/styles/tokens.css` (or `index.css`)
2. Add Inter font import
3. Configure Tailwind v4 to use the token CSS vars
4. Fix `VITE_API_URL` env var name in `client.ts`

### Phase 2 — Layout Shell
1. Update `__root.tsx`: mount `<Toaster>`, remove Lovable scaffold
2. Redesign `Sidebar.tsx` to match Figma (232px, all nav items, AI helper card, profile footer)
3. Render `<Sidebar>` in `__root.tsx` layout
4. Create responsive layout: `<SidebarLayout>` for desktop + `<BottomNav>` for mobile
5. Create `TopBar.tsx` matching Figma top navigation

### Phase 3 — Dashboard (Route `/`)
1. Redesign `StatCard.tsx` as `MetricCard` matching `Card / Metric`
2. Redesign `CategoryBreakdown.tsx` with Recharts PieChart donut
3. Create `BuddyInsight.tsx` banner component
4. Create `SpendingTrendChart.tsx` with Recharts AreaChart
5. Create `RecentTransactionRow.tsx` matching `Row / Transaction`
6. Create `MonthlyBudgetBar.tsx`
7. Wire all to backend APIs via TanStack Query

### Phase 4 — AI Assistant (Route `/assistant`)
1. Create `ChatBubble.tsx` (user + assistant variants)
2. Create `PendingExpenseCard.tsx` (review before save flow)
3. Create `SuggestedPrompts.tsx`
4. Create `MessageComposer.tsx` (text + mic + send)
5. Create `ChatHistoryPanel.tsx`
6. Create `AssistantCapabilitiesPanel.tsx`
7. Wire to `POST /chat` → show pending card → `POST /expenses` on confirm

### Phase 5 — Transactions (Route `/transactions`)
1. Create `TransactionTable.tsx` with shadcn/ui `Table`
2. Create `CategoryFilterChip.tsx`
3. Create `TransactionRow.tsx` with edit/delete actions
4. Add date range filter
5. Add search + filter logic
6. Wire to `GET /expenses`, `PUT /expenses/{id}`, `DELETE /expenses/{id}`

### Phase 6 — Analytics (Route `/analytics`)
1. Create `MonthlySpendingTrendsChart.tsx` (BarChart, 6-month)
2. Create `CategoryComparisonChart.tsx` (horizontal bars, Nov vs Oct)
3. Create `SpendingDistributionChart.tsx` (PieChart donut)
4. Create `BuddyInsightsPanel.tsx`
5. Backend: add `GET /analytics` endpoint or extend `/summary`

### Phase 7 — Budgets (Route `/budgets`)
1. Create `MonthlyBudgetOverview.tsx`
2. Create `BudgetCategoryCard.tsx` (with progress bar + badge)
3. Create `BuddyGuidanceCard.tsx`
4. Backend: add budgets model + CRUD endpoints

### Phase 8 — Settings (Route `/settings`)
1. Create `ProfileSettingsForm.tsx`
2. Create `PreferencesPanel.tsx` with toggles
3. Create `AppearanceSelector.tsx` (theme picker)
4. Create `PrivacyPanel.tsx`
5. Create `AssistantPreferences.tsx`

### Phase 9 — Component States & Polish
1. Add hover/focus states to all interactive elements
2. Implement `Empty state / Transactions` component
3. Implement `Toast / Expense saved`
4. Implement `Voice / Listening` overlay (speech-to-text)
5. Add mobile bottom navigation
6. Responsive breakpoints (< 768px → mobile layout)

---

## 9. Missing Information and Potential Ambiguities

### 9.1 Design Gaps (not in Figma)

| Gap | Impact | Recommendation |
|---|---|---|
| Light theme token set | Unclear — no light variables exist despite Settings having a Light option | Implement dark-only for now; derive light tokens later |
| Budget entity model | No backend endpoint or Figma form for creating budgets | Need a `budgets` table in schema; design an "Add budget" modal |
| "Add transaction" modal / form | `Button / Primary` exists but the form itself isn't designed (only NL chat flow shown) | Use NL chat as the primary add method; fall back to `Modal / Confirm expense` structure |
| Pagination API | Figma shows 86 results with page numbers; backend only supports `limit` | Add `skip`/`offset` to `GET /expenses` |
| Currency | Figma uses ₹ (INR) exclusively | Currently backend stores plain numbers — no currency field |
| Payment method field | Figma shows UPI / Card • 4242 / Bank transfer | Not in current DB schema |
| Analytics historical data | 6-month bar chart needs June–November data | Backend `GET /expenses` by date range needed |
| "Needs review" badge | Shown in Component States but no trigger condition defined | Ambiguous — could be >90% budget used |
| `Voice / Listening` state | `2:1764` exists in Component States; mic button exists in AI composer | Speech-to-text implementation is currently broken (see AUDIT.md) |
| 3D Buddy mascot | Marked as "reserved white-and-emerald asset" placeholder | No actual asset — either commission one or use ✧ glyph |
| Input / Amount component | `2:1713` (420 × 104) in Component States — large amount-entry field | Not seen in screen designs; may be for a future quick-add modal |

### 9.2 Color Inconsistencies

| Issue | Location |
|---|---|
| `chart/food` token is `#38BDF8` (sky blue) but the legend labels all 5 categories — only one chart color is defined | Category donut charts need 5 colors; only 1 chart color token defined |
| No category-specific color tokens other than food | Need to derive or define: housing, shopping, transport, other colors |

**Suggested additional chart colors (derived, not from Figma):**
- Housing: `#8B5CF6` (violet)
- Shopping: `#F59E0B` (amber)
- Transport: `#EF4444` (red)
- Other: `#6B7280` (gray)
- Food & dining: `#38BDF8` (sky — from Figma)

### 9.3 Responsiveness

- Figma defines Desktop (1440px) and Mobile (390px) breakpoints only
- No tablet design exists — will need to decide: sidebar collapses at ~768px or follows mobile pattern
- Recommended: `< 768px` → mobile layout (bottom nav, full-width cards); `≥ 768px` → desktop layout (sidebar)

### 9.4 Interaction States Missing

The Component States frame shows button states (hover, disabled), input states (focus, error) but:
- No navigation item hover state shown
- No card hover state shown
- No transaction row hover / selected state
- No form validation error messages (only visual error state for Input/Amount)

### 9.5 Data Format Concerns

| Data Point | Figma Shows | Backend Returns | Action |
|---|---|---|---|
| Currency symbol | ₹ prefix | None (bare number) | Localize in frontend |
| Date format | "10 Nov 2026" | ISO 8601 `created_at` | Format with `date-fns` |
| Amount sign | "−₹450" (minus prefix) | Positive float | Frontend renders as negative |
| Transaction count | "86 transactions" | No count endpoint | Add `count` to `GET /summary` |
| Month label | "November 2026" | Derived from dates | Compute from query |

---

## Appendix A: Node ID Quick Reference

| Screen | Key Nodes |
|---|---|
| Design System | `2:117` (frame), `2:140` (btn-primary), `2:160` (card-metric), `2:172` (row-tx), `2:181` (modal-confirm) |
| Dashboard Desktop | `2:217` (frame), `2:218` (sidebar), `2:271` (body), `2:752` (buddy-insight), `2:757` (chart), `2:774` (category), `2:799` (recent-tx), `2:823` (budget) |
| Dashboard Mobile | `2:272` (frame), `2:280` (body), `2:281` (bottom-nav) |
| AI Assistant Desktop | `2:302` (frame), `2:899` (conversation), `2:913` (pending-tx-card), `2:931` (composer), `2:940` (history) |
| AI Assistant Mobile | `2:357` (frame), `2:968` (pending-expense) |
| Transactions Desktop | `2:387` (frame), `2:1006` (table) |
| Transactions Mobile | `2:442` (frame), `2:1152` (list) |
| Analytics Desktop | `2:472` (frame), `2:1237` (bar-chart), `2:1260` (comparison), `2:1284` (donut), `2:1309` (insights) |
| Analytics Mobile | `2:527` (frame) |
| Budgets Desktop | `2:557` (frame), `2:1407` (overview), `2:1422`–`2:1477` (budget cards) |
| Budgets Mobile | `2:612` (frame) |
| Settings Desktop | `2:642` (frame), `2:1552` (profile), `2:1570` (prefs), `2:1587` (appearance) |
| Settings Mobile | `2:697` (frame) |
| Component States | `2:1691` (frame), `2:1730`–`2:1736` (badges), `2:1753` (empty-state), `2:1761` (toast), `2:1764` (voice) |

---

*Analysis completed. No Figma files or source code modified. Waiting for approval to begin implementation.*
