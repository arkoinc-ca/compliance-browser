# API Reference

`compliance-browser` is a static-export application with no server-side API endpoints. This document describes:

1. **Data schemas** — the JSON structures the app consumes.
2. **Utility functions** — the `lib/utils.ts` pure-function API consumed by client components.
3. **Component props** — the TypeScript interfaces for shared components.

---

## 1. Data Schemas

### `regulations.json`

Location: `public/data/regulations.json`  
Shape: `Regulation[]`

```typescript
interface Regulation {
  id: string;               // Unique slug, e.g. "ca-pipeda"
  shortCode: string;        // Display code, e.g. "PIPEDA"
  title: string;            // Full regulation name
  jurisdiction: string;     // ISO-style code, e.g. "CA", "CA-QC", "EU"
  jurisdictionLabel: string; // Human label, e.g. "Canada"
  effectiveDate: string;    // ISO 8601 date string
  sourceUrl: string;        // Authoritative source URL
  description: string;      // Short description (1–3 sentences)
  controlCount: number;     // Total controls in catalog
  severitySummary: {
    high: number;
    medium: number;
    low: number;
  };
  tags: string[];           // e.g. ["privacy", "data-protection"]
  regions: string[];        // Sub-region codes, e.g. ["ca-on", "ca-bc"]
  isPlaceholder?: boolean;  // True if regulation is proposed / not yet released
}
```

### `use-cases.json`

Location: `public/data/use-cases.json`  
Shape: `UseCase[]`

```typescript
interface UseCase {
  id: string;               // Slug, e.g. "saas-canada-b2c"
  title: string;
  description: string;
  regulations: string[];    // Regulation shortCodes to include
  regions: string[];        // Target region codes
}
```

### Assessment Result JSON

Produced by `compliance-assess` CLI and consumed by the `/assess` page.  
Shape: `AssessmentResult`

```typescript
interface AssessmentResult {
  uuid: string;             // Assessment run UUID
  title: string;            // Human-readable label
  generatedAt: string;      // ISO 8601 timestamp
  targetSystem?: string;    // Optional system label
  profile?: string;         // Profile slug used for assessment
  findings: AssessmentFinding[];
  summary: {
    total: number;          // Total controls assessed
    passed: number;
    failed: number;
    notApplicable: number;
    unknown: number;
  };
}

interface AssessmentFinding {
  id: string;               // Finding UUID
  controlId: string;        // OSCAL control ID, e.g. "CA-PIPEDA-001"
  title: string;            // Control title
  status: "pass" | "fail" | "not-applicable" | "unknown";
  severity: "high" | "medium" | "low";
  jurisdiction: string;     // e.g. "CA", "EU"
  regulation: string;       // Regulation short code, e.g. "PIPEDA"
  description?: string;     // Finding description
  remediationGuidance?: string; // Optional remediation steps
}
```

**Minimum valid JSON** accepted by the assessment runner:

```json
{
  "uuid": "my-run-001",
  "title": "My Assessment",
  "generatedAt": "2026-05-09T00:00:00Z",
  "findings": [],
  "summary": {
    "total": 0,
    "passed": 0,
    "failed": 0,
    "notApplicable": 0,
    "unknown": 0
  }
}
```

> **Validation:** The app checks for the presence of a `findings` key before accepting the JSON. Malformed payloads are rejected with a user-visible error message.

---

## 2. Utility Functions (`lib/utils.ts`)

All functions are **pure** (no side effects, no DOM access) and are covered by unit tests.

### `serializeProfileToYaml(profile: ComposeProfile): string`

Converts a `ComposeProfile` to an OSCAL-compatible YAML string consumable by `compliance-assess`.

```typescript
const yaml = serializeProfileToYaml({
  title: "My Profile",
  version: "1.0.0",
  generatedAt: new Date().toISOString(),
  regulations: ["pipeda", "casl"],
  regions: ["ca-on"],
  useCases: ["saas-canada-b2c"],
});
// Returns a YAML string with profile metadata and imports
```

### `isValidProfile(obj: unknown): obj is ComposeProfile`

Type guard. Returns `true` if `obj` has `title: string`, `version: string`, and `regulations: unknown[]`.

### `groupBySeverity(result: AssessmentResult)`

Returns `{ high, medium, low }` — three arrays of findings grouped by severity.

```typescript
const { high, medium, low } = groupBySeverity(result);
```

### `groupByJurisdiction(result: AssessmentResult): Record<string, AssessmentFinding[]>`

Groups findings by `finding.jurisdiction`. Returns a plain object keyed by jurisdiction code.

```typescript
const groups = groupByJurisdiction(result);
// groups["CA"] → [...findings]
// groups["EU"] → [...findings]
```

### `diffAssessments(base, head): { newFailures, resolved, unchanged }`

Computes a diff between two assessment results.

| Field | Description |
|-------|-------------|
| `newFailures` | Findings that are `fail` in `head` but not in `base` |
| `resolved` | Findings that were `fail` in `base` but not `fail` in `head` |
| `unchanged` | Findings that appear in both `base` and `head` |

### `exportResultToCsv(result: AssessmentResult): string`

Returns a CSV string with columns: `Control ID, Title, Status, Severity, Jurisdiction, Regulation`.

### `exportResultToMarkdown(result: AssessmentResult): string`

Returns a Markdown string with a summary table and findings table.

---

## 3. Component Props

### `<RegulationCard regulation={r} />`

| Prop | Type | Description |
|------|------|-------------|
| `regulation` | `Regulation` | Regulation to render |

### `<FindingRow finding={f} />`

| Prop | Type | Description |
|------|------|-------------|
| `finding` | `AssessmentFinding` | Finding to render as a `<tr>` |

### `<CatalogClient regulations={regs} />`

| Prop | Type | Description |
|------|------|-------------|
| `regulations` | `Regulation[]` | Full catalog loaded at build time |

Features: text search, jurisdiction filter tabs, map view, "Hide proposed" toggle.

### `<ResultsClient result={r} />`

| Prop | Type | Description |
|------|------|-------------|
| `result` | `AssessmentResult` | Assessment result from sessionStorage |

Features: sortable table, grouped-severity view, grouped-jurisdiction view, status filter, CSV/Markdown/PDF export, compare link.

### `<SourceLink />`

No props. Renders the AGPL §13 attribution footer link. Always present in the root layout.

---

## 4. SessionStorage Contract

The assessment runner uses `sessionStorage` to pass data between `/assess` and `/results`:

| Key | Value | Written by | Read by |
|-----|-------|-----------|---------|
| `compliance-assessment-result` | `JSON.stringify(AssessmentResult)` | `AssessClient` | `ResultsLoader` |

The key is cleared when the browser tab is closed (session storage lifetime).
