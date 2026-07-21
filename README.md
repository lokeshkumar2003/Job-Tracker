# Job Tracker

A full-stack web app to track your job applications, visualize your pipeline, and generate tailored resumes.

Built with Next.js, PostgreSQL, Prisma, shadcn/ui, Tailwind CSS, and Motion.

## Features

- **Dashboard** — overview stats, searchable/filterable application list, and a kanban-style pipeline view
- **Application management** — add, edit, delete applications with status, source, salary range, notes, and resume version tracking
- **Status timeline** — automatic history log of every status change per application
- **Tailored resume generator** — paste a job description to generate a custom resume PDF (AI-powered)
- **Export** — download all applications as an Excel spreadsheet
- **Auth** — email/password authentication with NextAuth.js

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Auth | NextAuth.js v5 |
| UI | shadcn/ui, Tailwind CSS 4, Motion |
| Icons | Lucide React |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted, e.g. Supabase)

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/Job-Tracker.git
cd Job-Tracker
npm install
```

### 2. Configure environment

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/job_tracker"
AUTH_SECRET="generate-a-random-secret-here"
```

Generate `AUTH_SECRET` with:

```bash
npx auth secret
```

### 3. Set up the database

```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the login page to create an account.

## Project Structure

```
src/
  app/
    (auth)/          # Login and signup pages
    applications/    # New, detail, and edit views
    dashboard/       # Main dashboard (stats, list, pipeline, filters)
    resume/          # Tailored resume generator
    api/             # Auth, export, resume generation endpoints
    actions.ts       # Server actions (CRUD, status updates)
  components/
    ui/              # shadcn/ui primitives (Button, Card, Badge, etc.)
    animated.tsx     # Motion animation wrappers
  lib/               # Auth config, DB client, constants, utilities
prisma/
  schema.prisma      # Database schema
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## License

MIT
