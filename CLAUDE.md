# compliance-browser — Dev Instructions

> **Note:** The project root [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md) is Python-focused. This repo uses Next.js / TypeScript; Node/TS standards diverge from those Python patterns. The Python tooling (uv, ruff, mypy, pytest) does not apply here.

---

## Stack

| Component | Requirement |
|-----------|-------------|
| Framework | Next.js 15+ (App Router) |
| Language | TypeScript — strict mode (`"strict": true` in `tsconfig.json`) |
| Styling | Tailwind CSS |
| Export mode | Static only (`output: 'export'` in `next.config.ts`) — no server runtime |
| Linting | ESLint (Next.js recommended config) |
| Formatting | Prettier |
| Deployment | Vercel SSG |

Do not introduce a Next.js server runtime (API routes, middleware that requires Node server, etc.). Every page must be statically exportable.

---

## AGPL §13 — source link requirement (non-negotiable)

Every page must render a `<SourceLink />` component that displays a visible link to:

```
https://github.com/arkoinc-ca/compliance-browser
```

Requirements:
- `<SourceLink />` is a shared component placed in the root layout (`app/layout.tsx`), so it applies to every route automatically.
- The link must be visible in the rendered DOM — not hidden by CSS, not behind a toggle, not conditional on a feature flag.
- If a PR removes, comments out, or conditionally suppresses `<SourceLink />` from the layout, **reject it**. This is an AGPL §13 obligation, not a design preference.

---

## Privacy and analytics

No client-side analytics that could be deanonymized. No third-party tracking scripts. No user-identifying cookies without explicit user consent. If analytics are added in a future phase, they must be self-hosted (e.g., Plausible or Umami with a self-hosted instance) and disclosed.

---

## TypeScript

Enable strict mode and treat type errors as build failures:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noUncheckedIndexedAccess": true
  }
}
```

Do not use `as any` or `@ts-ignore` without a documented justification comment.

---

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Development server
npm run build        # Static export (produces out/)
npm run lint         # ESLint
npm run format       # Prettier
```

<!-- written-by: builder-sonnet | model: sonnet -->
