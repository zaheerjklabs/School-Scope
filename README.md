# SchoolScope — Government School Visit & Educational Facilities Research

SchoolScope is a full-stack educational survey and analytics web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Recharts**, **TanStack Table**, **React Hook Form + Zod**, **jsPDF**, **SheetJS (`xlsx`)**, and **Supabase PostgreSQL / Local Persistent JSON Storage**.

It models and visualizes the dataset from `government_school_data_collection.pdf` covering 10 sample government primary schools in and around **Kalaburagi, Karnataka**.

---

## Dataset Integrity & Limitations

- The initial 10 school records seeded from `government_school_data_collection.pdf` are explicitly labeled **"Sample Dataset — Not Field Verified"**.
- Total sample student strength (`4,475`), average (`447.5`), subject difficulty classifications (`Easy` / `Medium` / `Hard`), and government scheme statuses (`Provided by Government?` and `Being Used?`) are illustrative sample records from the source PDF and **must not** be presented as verified field findings.
- `Provided by Government?` and `Being Used?` are stored and analyzed as two separate fields (`Yes`, `No`, `Not Verified`), allowing cases where a scheme is provided (`Yes`) but not used (`No`).
- The application does **not** fabricate exam scores, learning outcomes, achievement percentages, researcher names, institutions, or official endorsements.

---

## Implemented Modules

| Route | Description |
|---|---|
| `/` | Overview Dashboard with dynamically computed KPIs, dataset filter (`All`, `Sample Only`, `Verified Only`, `Pending Verification`), 7 Recharts visualizations & heatmap, top 3 strength cards, school ranking, and subject E/M/H summary |
| `/schools` | School Directory with search, strength & verification filters, sorting, Card View & TanStack Table View, pagination, and filtered CSV / Excel exports |
| `/schools/[id]` | Individual School Profile with 5 tabs (`Overview`, `Subject Difficulty`, `Government Schemes`, `Educational Facilities`, `Survey Records`) |
| `/subjects` | Subject Difficulty Analytics across the exact 10 subjects in PDF order (`Kannada` through `Physical Education`), heatmap, comparison table, and filterable charts |
| `/schemes` | Government Scheme & Facility Analytics across all 7 schemes separating `Provided` vs `Used`, `Provided but Not Used`, and `Not Provided & Not Used` |
| `/compare` | Side-by-side comparison for up to 5 schools with Radar chart, grouped bar comparison, and scheme status matrix |
| `/survey` | Field Survey Data Entry with React Hook Form + Zod validation, duplicate School ID checks, draft/submit/verify workflow, attachment uploads, audit log, and confirmed Reset to Sample Dataset |
| `/reports` | Reports & Export module generating 8 report types across PDF (`jsPDF` + `jspdf-autotable`), multi-sheet Excel (`.xlsx` with `School Summary`, `Subject Difficulty`, `Government Schemes`, `Survey Records`), CSV, and Print |

---

## Database Setup (Supabase PostgreSQL or Local Mode)

### Option A: Local Persistent Development Mode (Default)
Leave the Supabase environment variables blank in `.env.local` (see `.env.example`).
The API routes persist changes automatically to `data/local-db.json` seeded from `src/data/pdfSeed.ts`.

### Option B: Supabase PostgreSQL
1. Create a Supabase project and copy your URL and keys into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
2. Run the SQL migrations in order in the Supabase SQL Editor:
   - `supabase/migrations/0001_schoolscope_schema.sql`
   - `supabase/migrations/0002_seed_pdf_data.sql`

---

## Demo Authentication Credentials (Local Demo Mode)

When Supabase authentication is not configured, SchoolScope provides role-based demo switching in the top bar:

| Role | Email | Password | Capabilities |
|---|---|---|---|
| **Admin** | `admin@schoolscope.local` | `admin123` | Manage all schools, verify records, delete survey records, reset sample dataset, export all reports |
| **Surveyor** | `surveyor@schoolscope.local` | `survey123` | Enter and submit field surveys or drafts |
| **Viewer** | `viewer@schoolscope.local` | `viewer123` | Read-only access to dashboards, schools, analytics, comparisons, and exports |

---

## Running Locally

```bash
cd schoolscope
npm install
npm run dev
```

Or on Windows, double-click **`run-schoolscope.bat`** inside the `schoolscope` directory to install dependencies if missing, build/start the application, and launch `http://localhost:3000`.

### Verification Commands

```bash
npm test          # Run Vitest unit & persistence tests
npm run typecheck # Run TypeScript typechecking
npm run build     # Build production Next.js bundle
```
