# Architecture

`compliance-browser` is a **statically exported Next.js 16 application**. It has no server runtime — all pages are pre-rendered to HTML at build time and served as static files.

---

## High-Level Overview

```
┌─────────────────────────────────────────────┐
│              compliance-browser             │
│            (Next.js 16, App Router)         │
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ /catalog │  │ /compose │  │ /assess  │  │
│  │ /results │  │ /about   │  │ /roadmap │  │
│  └──────────┘  └──────────┘  └──────────┘  │
│                                             │
│  lib/            components/    public/     │
│  types.ts        FindingRow     data/       │
│  utils.ts        RegulCard      regulations │
│                  SourceLink     .json       │
└─────────────────────────────────────────────┘
         │                         │
         │ (CLI tool)              │ (catalog JSON)
         ▼                         ▼
  compliance-assess         compliance-catalog
  (Python CLI)              (OSCAL YAML files)
```

---

## Directory Structure

```
repos/compliance-browser/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout — AGPL footer injected here
│   ├── page.tsx            # Home page
│   ├── about/              # About page
│   ├── roadmap/            # Roadmap page
│   ├── catalog/            # Regulation catalog browser
│   │   ├── page.tsx        # Server component — loads JSON, renders CatalogClient
│   │   └── CatalogClient.tsx  # "use client" — search, filter, map view
│   ├── compose/            # Profile composer
│   │   ├── page.tsx
│   │   └── ComposeClient.tsx
│   ├── assess/             # Assessment runner (JSON upload)
│   │   ├── page.tsx
│   │   └── AssessClient.tsx
│   └── results/            # Results viewer
│       ├── page.tsx
│       ├── ResultsClient.tsx  # Table, grouped views, CSV/MD/PDF export
│       └── compare/        # Side-by-side diff view
├── components/             # Shared UI components
│   ├── FindingRow.tsx
│   ├── RegulationCard.tsx
│   └── SourceLink.tsx      # AGPL §13 attribution link
├── lib/
│   ├── types.ts            # TypeScript interfaces (Regulation, AssessmentResult, …)
│   └── utils.ts            # Pure functions (serialize, group, diff, export)
├── public/
│   └── data/
│       ├── regulations.json
│       └── use-cases.json
├── __tests__/              # Jest unit tests
├── next.config.ts          # output: 'export' — forces static generation
└── tailwind.config.js
```

---

## Key Design Decisions

### 1. Static Export (`output: 'export'`)

All pages are statically generated (`next build` → `out/`). This means:
- No Node.js server needed at runtime.
- No server actions, API routes, or dynamic segments at request time.
- Catalog data is loaded at **build time** from `public/data/`.

### 2. Server / Client Split

Pages use the **App Router** pattern:

| File type | Runs at | Responsibility |
|-----------|---------|----------------|
| `page.tsx` (no `"use client"`) | Build time | Load static data, render shell |
| `*Client.tsx` (`"use client"`) | Browser | Interactivity — filter, sort, export |

### 3. Assessment Data Flow

The assessment runner does **not** call `compliance-assess` directly. Instead:

1. User runs `compliance-assess` locally and gets a `.json` output file.
2. User uploads or pastes the JSON into `/assess`.
3. The JSON is validated client-side and stored in `sessionStorage`.
4. The `/results` page reads `sessionStorage` and renders findings.

This keeps the static export constraint intact while supporting real assessment data.

### 4. Data Model

Core types are defined in `lib/types.ts`:

- **`Regulation`** — catalog entry (shortCode, jurisdiction, controlCount, …)
- **`AssessmentFinding`** — one control result (controlId, status, severity, …)
- **`AssessmentResult`** — top-level container (uuid, findings[], summary{})
- **`ComposeProfile`** — user-built profile (title, version, regulations[], …)

### 5. AGPL Compliance

The `SourceLink` component is rendered in `app/layout.tsx` (the root layout) and therefore appears on every page. It links to the public source repository, satisfying the AGPL-3.0 §13 network-use disclosure requirement.

---

## Data Flow Diagrams

### Catalog Browse

```
Build time:
  regulations.json ──► page.tsx (server component) ──► CatalogClient.tsx (hydrated)

Runtime:
  User types search ──► useMemo filter ──► RegulationCard grid
  User clicks Map tab ──► MapTile grid ──► click sets jurisdiction ──► switches to List view
```

### Profile Compose → Export

```
User selects regulations ──► ComposeClient state
                          ──► serializeProfileToYaml() ──► .yaml download
                          ──► sessionStorage ──► /assess page
```

### Assessment Run → Results

```
compliance-assess run --format json --output result.json
                     │
                     ▼
             User uploads result.json
                     │
                     ▼
             AssessClient validates JSON
                     │
                     ▼
             sessionStorage["compliance-assessment-result"]
                     │
                     ▼
             ResultsClient renders findings table
               ├── Export CSV
               ├── Export Markdown
               └── Export PDF (window.print())
```

---

## Testing Strategy

- **Unit tests** (Jest + jsdom): `lib/utils.ts` pure functions — serialize, group, diff, export.
- **Component tests**: `components/` snapshot and behaviour tests.
- **Static export validation**: `npm run build` must succeed with zero errors.
- **AGPL gate**: verified by `__tests__/components/SourceLink.test.tsx`.

Run all tests:

```bash
npm test
```
