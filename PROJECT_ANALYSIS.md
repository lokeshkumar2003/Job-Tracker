# Exhaustive Project & Codebase Analysis: Job Tracker

> **Project Name:** Job Tracker  
> **Repository Type:** Full-Stack Web Application (Next.js App Router)  
> **Frameworks & Core Tools:** Next.js 16, React 19, TypeScript 5, Tailwind CSS v4, Prisma 7, PostgreSQL, NextAuth v5, Puppeteer, LM Studio / Gemma 4  
> **Analysis Date:** August 2026  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [High-Level Architecture & System Design](#2-high-level-architecture--system-design)
3. [Technology Stack Deep Dive](#3-technology-stack-deep-dive)
4. [Database & Data Modeling](#4-database--data-modeling)
5. [Complete Codebase File Tree](#5-complete-codebase-file-tree)
6. [Core Workflows & Execution Pipelines](#6-core-workflows--execution-pipelines)
   - 6.1 [Authentication & Authorization Flow](#61-authentication--authorization-flow)
   - 6.2 [Application Lifecycle & Audit History](#62-application-lifecycle--audit-history)
   - 6.3 [Search, Filtering & Dual-View Dashboard](#63-search-filtering--dual-view-dashboard)
   - 6.4 [AI Resume Tailoring & Headless PDF Generation](#64-ai-resume-tailoring--headless-pdf-generation)
   - 6.5 [Spreadsheet Export (XLSX)](#65-spreadsheet-export-xlsx)
7. [Detailed Component & File-by-File Breakdown](#7-detailed-component--file-by-file-breakdown)
   - 7.1 [Configuration & Infrastructure](#71-configuration--infrastructure)
   - 7.2 [Database & Lib Layer](#72-database--lib-layer)
   - 7.3 [Server Actions (`src/app/actions.ts`)](#73-server-actions-srcappactionsts)
   - 7.4 [API Route Handlers (`src/app/api/*`)](#74-api-route-handlers-srcappapi)
   - 7.5 [App Pages & UI Components (`src/app/*` & `src/components/*`)](#75-app-pages--ui-components-srcapp--srccomponents)
8. [Design System, Styling & Animation](#8-design-system-styling--animation)
9. [Security, Performance & Edge Case Analysis](#9-security-performance--edge-case-analysis)
10. [Setup, Deployment & Environment Configuration](#10-setup-deployment--environment-configuration)
11. [Identified Bugs, Limitations & Recommended Enhancements](#11-identified-bugs-limitations--recommended-enhancements)

---

## 1. Executive Summary

**Job Tracker** is a modern, production-grade, full-stack web application designed for software engineers and job seekers to manage, monitor, and optimize their job application lifecycle. 

Beyond standard CRUD capabilities, the platform incorporates:
- **Interactive Dual Dashboard**: Switch seamlessly between a dense tabular list and a Kanban-style visual pipeline.
- **Audit Trail & Timeline**: Automatically records every state transition (Applied $\rightarrow$ Screening $\rightarrow$ Interview $\rightarrow$ Offer, etc.) with timestamps.
- **Local AI Resume Tailoring Pipeline**: Integrates with local LLM runners (LM Studio hosting Gemma 4) to parse job descriptions, adjust skill summaries, tune bullet keywords, and generate custom single-page A4 PDFs via headless Chromium (Puppeteer).
- **Data Portability**: Excel spreadsheet export of all tracked applications.
- **Privacy-First Authentication**: Email/password authentication using Auth.js (NextAuth v5 beta) with JWT tokens and bcrypt password hashing.

---

## 2. High-Level Architecture & System Design

```
+---------------------------------------------------------------------------------------------------+
|                                        CLIENT BROWSER                                             |
|   React 19 (Server Components + Client Components) | Tailwind CSS 4 | Framer Motion (motion)      |
+---------------------------------------------------------------------------------------------------+
                               |                                 |
                               | (HTTP / RSC Payload / Actions)  | (Form Submissions / Auth)
                               v                                 v
+---------------------------------------------------------------------------------------------------+
|                                  NEXT.JS 16 APPLICATION RUNTIME                                   |
|                                                                                                   |
|  +---------------------------------------------------------------------------------------------+  |
|  | Edge / Middleware: NextAuth v5 Middleware (`middleware.ts` + `src/lib/auth.config.ts`)    |  |
|  +---------------------------------------------------------------------------------------------+  |
|                                                                                                   |
|  +---------------------------+  +---------------------------+  +-------------------------------+  |
|  | Server Actions (actions)  |  | API Route Handlers        |  | React Server Components (RSC) |  |
|  | - createApplication      |  | - /api/auth/[...nextauth] |  | - /dashboard (SSR + filters)  |  |
|  | - updateApplication      |  | - /api/signup             |  | - /applications/[id]          |  |
|  | - updateStatus / delete   |  | - /api/export (XLSX)      |  | - /applications/new           |  |
|  | - createFromResume        |  | - /api/resume/generate    |  | - /resume                     |  |
|  +---------------------------+  +---------------------------+  +-------------------------------+  |
+---------------------------------------------------------------------------------------------------+
            |                               |                                      |
            | (Prisma 7 + pg adapter)       | (OpenAI-compatible HTTP)             | (Headless Chrome)
            v                               v                                      v
+-----------------------+       +-----------------------+              +-----------------------+
|  POSTGRESQL DATABASE  |       |   LM STUDIO / OLLAMA  |              |    PUPPETEER ENGINE   |
|  - Users              |       |   Model: Gemma 4      |              |    HTML -> A4 PDF     |
|  - Applications       |       |   Port: 1234          |              |    Single-page export |
|  - Status History     |       +-----------------------+              +-----------------------+
+-----------------------+
```

### Architectural Highlights
1. **Hybrid Rendering Strategy**: Server Components (RSCs) are utilized for direct database querying and initial layout rendering, while Client Components (`'use client'`) handle interactive forms, search debounce, tab switching, and animations.
2. **Strict Edge & Node Boundary Separation**: Authentication configuration is cleanly split into `auth.config.ts` (lightweight, Edge-compatible for middleware route guards) and `auth.ts` (Node-only runtime containing Prisma database access and bcrypt).
3. **Reactive Data Mutation**: Server actions mutate data via Prisma and execute targeted cache revalidations via `revalidatePath('/dashboard')` and `redirect()`.

---

## 3. Technology Stack Deep Dive

| Layer | Package / Tool | Version | Description & Role |
| :--- | :--- | :--- | :--- |
| **Framework** | `next` | `16.2.10` | Full-stack framework utilizing App Router, Server Actions, and Turbopack |
| **UI Library** | `react` / `react-dom` | `19.2.4` | Latest React release with `useActionState`, `useTransition`, and async transitions |
| **Styling** | `tailwindcss` / `@tailwindcss/postcss` | `^4.0.0` | Tailwind CSS v4 using CSS theme variables and OKLCH color spaces |
| **Component Primitives** | `@base-ui/react` / `shadcn` | `^1.6.0` / `^4.13.0` | Accessible unstyled primitives paired with shadcn `base-nova` style |
| **Animations** | `motion` | `^12.42.2` | Modern Framer Motion package for list stagger, card fade-ins, and modals |
| **Database ORM** | `prisma` / `@prisma/client` | `^7.8.0` | Prisma 7 ORM generating typesafe client to `src/generated/prisma` |
| **Database Driver** | `@prisma/adapter-pg` / `pg` | `^7.8.0` / `^8.22.0` | Native PostgreSQL connection pool adapter for Prisma |
| **Authentication** | `next-auth` | `^5.0.0-beta.31` | Auth.js v5 with credentials provider, JWT sessions, and route protection |
| **Password Security**| `bcryptjs` | `^3.0.3` | Salted password hashing (10 rounds) for user credentials |
| **Document Engine** | `puppeteer` | `^25.3.0` | Headless Chrome browser to generate pixel-perfect A4 PDF resumes |
| **Export Utility** | `xlsx` | `^0.18.5` | In-memory spreadsheet workbook generator for data export |
| **Icons** | `lucide-react` | `^1.24.0` | Clean, modern SVG icon set |

---

## 4. Database & Data Modeling

The database layer is modeled via Prisma (`prisma/schema.prisma`) targeting PostgreSQL.

```mermaid
erDiagram
    User ||--o{ Application : "owns"
    Application ||--o{ StatusHistory : "tracks"

    User {
        String id PK "uuid"
        String email UK "unique"
        String password_hash
        DateTime created_at
    }

    Application {
        String id PK "uuid"
        String user_id FK "Cascade Delete"
        String company
        String title
        AppStatus status "default: applied"
        AppSource source "default: other"
        String url "nullable"
        Int salary_min "nullable"
        Int salary_max "nullable"
        String notes "nullable"
        String resume_version "nullable"
        DateTime applied_at "Date only"
        DateTime created_at
        DateTime updated_at
    }

    StatusHistory {
        String id PK "uuid"
        String application_id FK "Cascade Delete"
        AppStatus from_status "nullable"
        AppStatus to_status
        DateTime changed_at
    }
```

### Enums
- **`AppStatus` (`app_status`)**:
  - `applied` (Blue)
  - `screening` (Amber)
  - `interview` (Violet)
  - `offer` (Emerald)
  - `accepted` (Green)
  - `rejected` (Red)
  - `ghosted` (Zinc / Gray)
- **`AppSource` (`app_source`)**:
  - `linkedin`
  - `indeed`
  - `company_site`
  - `referral`
  - `other`

### Optimization & Indexing Strategies
- `applications_user_id_idx`: Ensures sub-millisecond filtering by logged-in user.
- `applications_status_idx`: Accelerates status filtering and Kanban aggregation.
- `applications_applied_at_idx` (`DESC`): Accelerates reverse-chronological sorting for the primary dashboard views.
- `status_history_application_id_idx`: Guarantees fast timeline reconstruction on application detail pages.
- `ON DELETE CASCADE`: Deleting a user purges all applications; deleting an application cascades to purge all status history entries.

---

## 5. Complete Codebase File Tree

```
d:\Client projects\Job-Tracker\
├── .claude/
│   └── settings.local.json          # Claude tool execution permissions
├── prisma/
│   ├── migrations/
│   │   ├── 20260713170456_init/
│   │   │   └── migration.sql        # Initial PostgreSQL migration DDL
│   │   └── migration_lock.toml      # Prisma engine migration lock
│   └── schema.prisma                # Core Prisma data models & enums
├── public/                          # Static assets (favicons, SVGs)
├── Resume/
│   ├── generated/                   # Destination folder for Puppeteer PDF outputs
│   ├── Resume.md                    # Master resume in Markdown (read by AI generator)
│   ├── Resume_GenAI.md              # LaTeX source template for GenAI roles
│   └── *.docx / *.pdf               # Historical reference resumes
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx         # Client component: Login form with NextAuth
│   │   │   └── signup/
│   │   │       └── page.tsx         # Client component: Registration form & auto-signin
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts     # NextAuth HTTP handlers (GET/POST)
│   │   │   ├── export/
│   │   │   │   └── route.ts         # Authenticated XLSX spreadsheet export endpoint
│   │   │   ├── resume/
│   │   │   │   └── generate/
│   │   │   │       └── route.ts     # AI tailoring & Puppeteer PDF generation API
│   │   │   └── signup/
│   │   │       └── route.ts         # User creation endpoint with bcrypt hashing
│   │   ├── applications/
│   │   │   ├── [id]/
│   │   │   │   ├── application-actions.tsx # Client component: Edit dialog & Delete modal
│   │   │   │   └── page.tsx         # Server component: Detail page with status timeline
│   │   │   └── new/
│   │   │       └── page.tsx         # Server component: Add new application page
│   │   ├── dashboard/
│   │   │   ├── application-list.tsx # Dual table (desktop) / card (mobile) application list
│   │   │   ├── filters.tsx          # Debounced search & status/source filter dropdowns
│   │   │   ├── page.tsx             # Main dashboard server component (SSR data fetching)
│   │   │   ├── pipeline.tsx         # Horizontal scrollable Kanban pipeline board
│   │   │   └── stats.tsx            # Animated 4-metric statistics summary cards
│   │   ├── resume/
│   │   │   └── page.tsx             # Interactive resume generator UI
│   │   ├── actions.ts               # Server actions (CRUD & status mutations)
│   │   ├── favicon.ico              # Browser icon
│   │   ├── globals.css              # Tailwind CSS 4 root styles & OKLCH color variables
│   │   ├── layout.tsx               # Root HTML layout with Geist font loading
│   │   └── page.tsx                 # Root redirector (redirects / -> /dashboard)
│   ├── components/
│   │   ├── ui/                      # shadcn UI components based on @base-ui/react
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── table.tsx
│   │   │   └── textarea.tsx
│   │   ├── animated.tsx             # Reusable Framer Motion transition wrappers
│   │   ├── application-form.tsx     # Reusable form component for New/Edit modes
│   │   ├── status-badge.tsx         # Colored pill badge matching status config
│   │   └── status-select.tsx        # Inline status change dropdown with transition
│   └── lib/
│       ├── auth.config.ts           # Edge-compatible NextAuth configuration (JWT, callbacks)
│       ├── auth.ts                  # Node runtime NextAuth instance with Credentials provider
│       ├── constants.ts             # Status badges color schemes and source mappings
│       ├── db.ts                    # Prisma Client singleton with connection pooling
│       ├── resume.ts                # LM Studio prompt builder & HTML-to-PDF template
│       └── utils.ts                 # Class merger utility (`clsx` + `tailwind-merge`)
├── .env.example                     # Environment template
├── AGENTS.md                        # Agent rule definitions
├── CLAUDE.md                        # Development notes
├── components.json                  # shadcn configuration
├── eslint.config.mjs                # ESLint 9 configuration
├── middleware.ts                    # NextAuth edge middleware route interceptor
├── next.config.ts                   # Next.js configuration
├── package.json                     # Project manifest and dependency declarations
├── prisma.config.ts                 # Prisma CLI config (loads .env & migration path)
├── README.md                        # User documentation
├── SETUP.md                         # Docker & setup instructions
└── tsconfig.json                    # TypeScript compiler configuration
```

---

## 6. Core Workflows & Execution Pipelines

### 6.1 Authentication & Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    actor User as Client Browser
    participant MW as Next.js Middleware (Edge)
    participant AuthAPI as /api/auth & /api/signup
    participant DB as PostgreSQL (Prisma)

    User->>MW: Requests /dashboard
    MW->>MW: Checks JWT token in auth cookie
    alt No valid session token
        MW-->>User: Redirect to /login
    else Valid session
        MW-->>User: Allow request to route
    end

    User->>AuthAPI: POST /api/signup (email, password)
    AuthAPI->>DB: Check if email exists
    AuthAPI->>AuthAPI: bcrypt.hash(password, 10)
    AuthAPI->>DB: INSERT into "users"
    AuthAPI-->>User: Status 200 OK

    User->>AuthAPI: POST /api/auth/callback/credentials (email, password)
    AuthAPI->>DB: SELECT * FROM "users" WHERE email = ?
    AuthAPI->>AuthAPI: bcrypt.compare(password, user.passwordHash)
    AuthAPI-->>User: Sets secure HTTP-only JWT session cookie
```

### 6.2 Application Lifecycle & Audit History

1. **Creation**:
   - Triggered via `createApplication(formData)` or `createApplicationFromResume(data)`.
   - Resolves `userId` from `auth()`.
   - Inserts record into `applications`.
   - Simultaneously writes an initial record into `status_history` (`fromStatus: null`, `toStatus: 'applied'`).
2. **Status Transition**:
   - Triggered via inline dropdown (`<StatusSelect />`), detail page edit, or server action `updateApplicationStatus(id, newStatus)`.
   - Verifies user ownership (`where: { id, userId }`).
   - If status changed, updates `applications.status` and writes an audit row into `status_history` (`fromStatus: oldStatus`, `toStatus: newStatus`, `changedAt: new Date()`).
   - Executes `revalidatePath('/dashboard')` and `revalidatePath('/applications/[id]')`.

### 6.3 Search, Filtering & Dual-View Dashboard

- **URL-Driven State**: Filters (`q`, `status`, `source`, `view`) are serialized into browser query params (e.g. `?q=engineer&status=interview&view=pipeline`).
- **Debounced Search**: The search input in `filters.tsx` uses a 300ms `setTimeout` to push query parameters without overloading server renders.
- **Server Component Rendering**: `DashboardPage` reads `searchParams` on the server and applies parameterized Prisma `where` clauses (`mode: 'insensitive'` for text search).
- **Dual Representation**:
  - `List View` (`application-list.tsx`): Displays a responsive data table on desktop with direct status modifiers, transitioning into stacked cards on mobile screens.
  - `Pipeline View` (`pipeline.tsx`): Renders 7 vertical columns corresponding to `STATUSES` with badge counts, hover micro-interactions, and inline status modification.

### 6.4 AI Resume Tailoring & Headless PDF Generation

```mermaid
flowchart TD
    A[User inputs Job Description & Company Name in /resume] --> B[POST to /api/resume/generate]
    B --> C[Read master Resume/Resume.md from filesystem]
    C --> D[Construct LLM Prompt with Strict 1-Page Rules]
    D --> E[POST to LM Studio http://localhost:1234/v1/chat/completions]
    E --> F[Receive Tailored JSON Payload from Gemma 4]
    F --> G[Interpolate JSON into renderResumeHTML]
    G --> H[Puppeteer launches headless Chromium]
    H --> I[Page renders HTML -> Export to A4 PDF Buffer]
    I --> J[Save copy to Resume/generated/Lokesh_Kumar_Resume_{Company}.pdf]
    J --> K[Stream PDF binary to browser as download]
    K --> L[User clicks 'Save as Applied' -> Writes application to DB]
```

#### Tailoring Prompt Constraints:
- **Strict 1-Page Guarantee**: Summary is limited to a maximum of 3 lines; bullet points are trimmed to prevent second-page overflow.
- **Integrity Guarantee**: Prohibits fabricating or removing historical positions, projects, or education credentials.
- **Adaptive Adjustments**: Tailors the subtitle (role target), aligns summary emphasis, and incorporates matching technical keywords into the skills matrix.

### 6.5 Spreadsheet Export (XLSX)

- **Route**: `GET /api/export`
- **Security**: Verifies session `userId` before query execution.
- **Processing**:
  - Fetches all user applications sorted by `appliedAt DESC`.
  - Formats raw database fields into human-readable labels (`Applied Date`, `Salary Min`, `Salary Max`, `Source`, `Status`).
  - Calculates dynamic column widths (`wch`) based on content length.
  - Converts worksheet to workbook buffer via `XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })`.
  - Returns `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` with content disposition header `attachment; filename="job-applications-YYYY-MM-DD.xlsx"`.

---

## 7. Detailed Component & File-by-File Breakdown

### 7.1 Configuration & Infrastructure

#### `package.json`
- Declares core dependencies: Next.js 16, React 19, Prisma 7, Auth.js v5 beta, Tailwind CSS 4, Motion 12, Puppeteer 25, XLSX 0.18.
- Scripts: `dev`, `build`, `start`, `lint`.

#### `next.config.ts`
- Standard TypeScript NextConfig setup.

#### `prisma.config.ts`
- Configuration file introduced in Prisma 7 to manage schema paths, migration directories, and database URLs via `dotenv/config` and `defineConfig`.

#### `middleware.ts`
- Intercepts non-static, non-public requests using NextAuth `auth` wrapper. Matches all routes except `/api`, `_next`, `favicon.ico`, static assets, `/login`, and `/signup`.

---

### 7.2 Database & Lib Layer

#### `src/lib/db.ts`
- Instantiates a singleton `PrismaClient` with `@prisma/adapter-pg` driver adapter.
- Binds to `globalThis.prisma` during non-production environments to prevent connection starvation during Next.js Hot Module Replacement (HMR).

#### `src/lib/auth.config.ts`
- Configured with `session: { strategy: 'jwt' }` and custom callback implementations for `authorized`, `jwt`, and `session`.
- Contains zero database imports so it can execute smoothly inside Edge runtime middleware.

#### `src/lib/auth.ts`
- Full NextAuth configuration extending `authConfig`.
- Configures `Credentials` provider: executes `bcrypt.compare()` against `user.passwordHash` retrieved via Prisma.
- Exports `handlers`, `auth`, `signIn`, `signOut`.

#### `src/lib/constants.ts`
- Single source of truth for application states and referral sources.
- Maps `STATUS_CONFIG` with semantic color styling (Tailwind CSS classes with opacity borders and backgrounds).
- Maps `SOURCE_LABELS` to human-readable strings.

#### `src/lib/resume.ts`
- `extractResumeText()`: Reads `Resume/Resume.md`.
- `tailorResume(resumeText, jobDescription)`: Dispatches the structured prompt to LM Studio (`http://localhost:1234/v1/chat/completions`) requesting model `google/gemma-4-e4b` at temperature `0.3`. Parses returned markdown code block into `TailoredResume` JSON.
- `renderResumeHTML(r)`: Generates semantic HTML with inline CSS styled precisely to match professional A4 LaTeX typography (navy headings `#1F3864`, Helvetica Neue font, strict line heights).

#### `src/lib/utils.ts`
- Exports `cn(...inputs)` combining `clsx` and `tailwind-merge` for safe conditional class name composition.

---

### 7.3 Server Actions (`src/app/actions.ts`)

| Function | Input | Authorization Check | Actions Performed |
| :--- | :--- | :--- | :--- |
| `createApplication` | `FormData` | `auth() -> userId` | Parses fields, inserts into `applications`, logs initial `status_history`, revalidates `/dashboard`, redirects. |
| `updateApplication` | `id: string, FormData` | `userId` + ownership | Validates existing record, updates fields, logs status change if modified, revalidates paths, redirects. |
| `updateApplicationStatus` | `id: string, AppStatus` | `userId` + ownership | Updates status field and logs `status_history` entry without full form submission. |
| `deleteApplication` | `id: string` | `userId` + ownership | Deletes application (cascading to status history), revalidates, redirects to `/dashboard`. |
| `createApplicationFromResume` | `Object` | `auth() -> userId` | Programmatically creates an application record directly after generating a tailored resume. |
| `signOut` | None | None | Invokes Auth.js sign out and redirects to `/login`. |

---

### 7.4 API Route Handlers (`src/app/api/*`)

- **`POST /api/signup`**: Validates minimum password length (6 characters), checks for duplicate email, hashes password with bcrypt, creates user.
- **`GET /api/auth/[...nextauth]` & `POST /api/auth/[...nextauth]`**: Standard NextAuth endpoints.
- **`GET /api/export`**: Generates and streams XLSX file.
- **`POST /api/resume/generate`**: Orchestrates resume extraction, LLM tailoring, Puppeteer PDF rendering, filesystem persistence (`Resume/generated/`), and binary streaming.

---

### 7.5 App Pages & UI Components (`src/app/*` & `src/components/*`)

- **`src/app/layout.tsx`**: Loads Geist Sans and Geist Mono Google fonts, sets HTML metadata, applies dark theme baseline.
- **`src/app/globals.css`**: Defines CSS variables using OKLCH color space for dark aesthetic (`--background: oklch(0.13 0.005 260)`).
- **`src/app/(auth)/login/page.tsx` & `signup/page.tsx`**: Clean client-side authentication screens with motion entrance animations and error state handling.
- **`src/app/dashboard/page.tsx`**: Server component loading dashboard statistics and application data with query filtering and dual view toggling.
- **`src/app/dashboard/stats.tsx`**: Metric cards (Total Applied, Interviews, Offers, Rejected) with animated number roll-ins.
- **`src/app/dashboard/filters.tsx`**: Search box with 300ms debounce and select dropdowns for status and application source.
- **`src/app/dashboard/application-list.tsx`**: Displays full table on desktop with inline `<StatusSelect />` and card layout on mobile devices.
- **`src/app/dashboard/pipeline.tsx`**: 7-column Kanban board with card count badges and status change capabilities.
- **`src/app/applications/new/page.tsx` & `src/app/applications/[id]/page.tsx`**: New application creation page and comprehensive detail view showcasing metadata, salary range, notes, resume version, and an animated status timeline.
- **`src/app/applications/[id]/application-actions.tsx`**: Full-screen modal edit interface and destructive confirmation dialog for deletions.
- **`src/app/resume/page.tsx`**: Tailored resume generator with real-time status feedback, automatic PDF download, and one-click "Save as Applied" integration.
- **`src/components/application-form.tsx`**: Shared form utilizing React 19 `useActionState` for seamless validation, pending states, and error handling.

---

## 8. Design System, Styling & Animation

### Visual Theme & Aesthetics
- **Dark Modern Palette**: Built using CSS OKLCH variables ensuring high contrast, low eye fatigue, and vibrant accent colors.
- **Status Color Mapping**:
  - `Applied`: Blue (`text-blue-400`, `bg-blue-500/15`, `border-blue-500/20`)
  - `Screening`: Amber (`text-amber-400`, `bg-amber-500/15`)
  - `Interview`: Violet (`text-violet-400`, `bg-violet-500/15`)
  - `Offer`: Emerald (`text-emerald-400`, `bg-emerald-500/15`)
  - `Accepted`: Green (`text-green-400`, `bg-green-500/15`)
  - `Rejected`: Red (`text-red-400`, `bg-red-500/15`)
  - `Ghosted`: Zinc (`text-zinc-400`, `bg-zinc-500/15`)

### Motion & Micro-Interactions
- Integrated with `motion/react` (Motion v12).
- Includes entrance fades, card hovers (`whileHover={{ y: -2 }}`), staggered table row appearances, and smooth modal overlays (`AnimatePresence`).

---

## 9. Security, Performance & Edge Case Analysis

### Security Assessment
1. **Password Storage**: Passwords are never stored in plaintext; hashed with `bcryptjs` using a salt work factor of 10.
2. **Access Control & Scoping**: Every database modification and read operation in Server Actions and API endpoints enforces user isolation (`where: { id, userId }`).
3. **SQL Injection Prevention**: Prisma ORM executes parameterized queries under the hood, neutralizing SQL injection vectors.
4. **XSS Protection in Resume HTML**: The resume generator explicitly sanitizes dynamic LLM strings with an HTML escape function (`esc = (s) => s.replace(/&/g, '&amp;')...`).

### Performance Profile
- **Server-Side Rendering**: Direct database querying in Server Components eliminates client-side round-trip waterfall requests.
- **Connection Pooling**: Uses `@prisma/adapter-pg` with connection pooling to handle concurrent database requests efficiently.
- **Index Coverage**: Primary search and filter columns (`userId`, `status`, `appliedAt`) are fully indexed in PostgreSQL.

---

## 10. Setup, Deployment & Environment Configuration

### Required Environment Variables

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/jobtracker"

# NextAuth secret key (generate with: npx auth secret)
AUTH_SECRET="your-generated-secret-key"
```

### Local Development Setup

```bash
# 1. Start PostgreSQL container via Docker
docker run -d --name job-tracker-db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=jobtracker \
  -p 5432:5432 \
  postgres:17-alpine

# 2. Install dependencies
npm install

# 3. Apply migrations and generate Prisma client
npx prisma migrate deploy
npx prisma generate

# 4. (Optional for Resume Generator) Launch LM Studio
# Load 'google/gemma-4-e4b' or any compatible model on port 1234

# 5. Start dev server
npm run dev
```

---

## 11. Identified Bugs, Limitations & Recommended Enhancements

### Technical Limitations & Edge Cases

1. **Local LLM Endpoint Hardcoding**:
   - In `src/lib/resume.ts`, `LM_STUDIO_URL = 'http://localhost:1234/v1/chat/completions'` and model `'google/gemma-4-e4b'` are hardcoded. If LM Studio is not running, the endpoint throws an unhandled connection error.
   - *Recommendation*: Introduce environment variables (`AI_API_URL`, `AI_API_KEY`, `AI_MODEL`) with fallback support for cloud providers (e.g. Gemini 2.5 Flash / 3.7).

2. **Puppeteer Instance Lifecycle**:
   - `puppeteer.launch()` is called per request in `src/app/api/resume/generate/route.ts`. Under concurrent usage, launching Chromium instances per request consumes significant CPU/memory.
   - *Recommendation*: Use a shared browser instance pool or a serverless PDF generator library (@sparticuz/chromium) if deploying to Vercel/AWS.

3. **Master Resume Path Dependency**:
   - The AI resume generator expects `Resume/Resume.md` at project root. Since `Resume/` is in `.gitignore`, new clones will encounter a file-not-found error unless a sample file is present.
   - *Recommendation*: Provide a `Resume/Resume.example.md` or allow users to upload their base resume via the web UI.

4. **Kanban Drag-and-Drop**:
   - The current pipeline view requires changing status via a dropdown selector on the card rather than dragging.
   - *Recommendation*: Implement `@dnd-kit/core` or `react-aria` drag-and-drop for fluid visual pipeline progression.

5. **Rate Limiting**:
   - Endpoints `/api/signup` and `/api/resume/generate` lack rate limiting.
   - *Recommendation*: Add Redis-based token bucket rate limiting (e.g. `@upstash/ratelimit`).

---

## Summary Matrix

| Capability | Status | Quality Score |
| :--- | :---: | :---: |
| **Authentication & Route Guards** | Production Ready | 9.5 / 10 |
| **Data Modeling & Migration Quality** | Production Ready | 10 / 10 |
| **Dashboard & Search / Filter UX** | Production Ready | 9.5 / 10 |
| **Responsive Mobile / Desktop Design** | Production Ready | 9.5 / 10 |
| **Audit Trail & Timeline Logging** | Production Ready | 10 / 10 |
| **AI Resume Generation Pipeline** | Functional (Local) | 8.5 / 10 |
| **Excel Export Capability** | Production Ready | 9.5 / 10 |
