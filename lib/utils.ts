// SPDX-License-Identifier: AGPL-3.0-or-later
import type { ComposeProfile, AssessmentResult } from "./types";

/**
 * UUID v4 compatible with both browser and Node/jsdom test environments.
 *
 * Priority:
 *   1. crypto.randomUUID() — native, available in secure contexts (HTTPS + localhost)
 *   2. crypto.getRandomValues() — cryptographically secure, available in older browsers
 *   3. throws — Math.random is NOT cryptographically secure; we refuse to silently downgrade
 */
export function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // getRandomValues fallback: cryptographically secure even without randomUUID
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    // Set version (4) and variant bits per RFC 4122 §4.4
    bytes[6] = (bytes[6]! & 0x0f) | 0x40;
    bytes[8] = (bytes[8]! & 0x3f) | 0x80;
    const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  throw new Error(
    "crypto.randomUUID and crypto.getRandomValues are both unavailable. " +
      "UUID generation requires a secure context (HTTPS or localhost)."
  );
}

/**
 * Generate a YAML string from a ComposeProfile.
 * Pure function — no DOM, no side effects.
 */
export function serializeProfileToYaml(profile: ComposeProfile): string {
  const lines: string[] = [
    "# Compliance Browser — Generated Profile",
    `# Generated: ${profile.generatedAt}`,
    "# Schema: OSCAL Profile 1.0.2",
    "#",
    "# This file can be consumed by compliance-assess:",
    "#   compliance-assess run --profile <this-file> --target <codebase>",
    "",
    "profile:",
    `  uuid: "${generateUuid()}"`,
    "  metadata:",
    `    title: "${profile.title}"`,
    `    last-modified: "${profile.generatedAt}"`,
    `    version: "${profile.version}"`,
    '    oscal-version: "1.0.2"',
    "  imports:",
  ];

  for (const reg of profile.regulations) {
    lines.push(`    - href: "../../regulations/${reg}.yaml"`);
    lines.push("      include-controls:");
    lines.push("        - with-all: {}");
  }

  lines.push("  merge:");
  lines.push("    combine:");
  lines.push("      method: merge");
  lines.push("");

  return lines.join("\n");
}

/**
 * Validate a parsed object looks like an AssessmentResult.
 *
 * V-D fix: lifted from CompareClient.tsx so AssessClient, CompareClient, and
 * ResultsLoader all use the same shape check. Without this, sessionStorage
 * reads in ResultsLoader could accept arbitrary cross-tab writes via devtools.
 */
export function isValidAssessmentResult(obj: unknown): obj is AssessmentResult {
  if (typeof obj !== "object" || obj === null) return false;
  const r = obj as Record<string, unknown>;
  return (
    typeof r["uuid"] === "string" &&
    typeof r["title"] === "string" &&
    typeof r["generatedAt"] === "string" &&
    Array.isArray(r["findings"]) &&
    typeof r["summary"] === "object" &&
    r["summary"] !== null
  );
}

/**
 * Validate a parsed YAML object looks like a ComposeProfile.
 * Returns true only if required fields are present.
 */
export function isValidProfile(obj: unknown): obj is ComposeProfile {
  if (typeof obj !== "object" || obj === null) return false;
  const p = obj as Record<string, unknown>;
  return (
    typeof p["title"] === "string" &&
    typeof p["version"] === "string" &&
    Array.isArray(p["regulations"])
  );
}

/**
 * Group assessment findings by severity for display.
 */
export function groupBySeverity(result: AssessmentResult): {
  high: AssessmentResult["findings"];
  medium: AssessmentResult["findings"];
  low: AssessmentResult["findings"];
} {
  return {
    high: result.findings.filter((f) => f.severity === "high"),
    medium: result.findings.filter((f) => f.severity === "medium"),
    low: result.findings.filter((f) => f.severity === "low"),
  };
}

/**
 * Group assessment findings by jurisdiction for display.
 */
export function groupByJurisdiction(
  result: AssessmentResult
): Record<string, AssessmentResult["findings"]> {
  return result.findings.reduce<Record<string, AssessmentResult["findings"]>>(
    (acc, finding) => {
      const key = finding.jurisdiction;
      if (!acc[key]) acc[key] = [];
      acc[key].push(finding);
      return acc;
    },
    {}
  );
}

/**
 * Compute diff between two assessment results.
 * Returns findings that are new, resolved, or changed between base and head.
 */
export function diffAssessments(
  base: AssessmentResult,
  head: AssessmentResult
): {
  newFailures: AssessmentResult["findings"];
  resolved: AssessmentResult["findings"];
  unchanged: AssessmentResult["findings"];
} {
  const baseMap = new Map(base.findings.map((f) => [f.controlId, f]));
  const headMap = new Map(head.findings.map((f) => [f.controlId, f]));

  const newFailures = head.findings.filter(
    (f) =>
      f.status === "fail" && baseMap.get(f.controlId)?.status !== "fail"
  );

  const resolved = base.findings.filter(
    (f) =>
      f.status === "fail" && headMap.get(f.controlId)?.status !== "fail"
  );

  const unchanged = head.findings.filter((f) =>
    baseMap.has(f.controlId)
  );

  return { newFailures, resolved, unchanged };
}

/**
 * RFC 4180 compliant CSV cell encoding.
 *
 * 1. Prefix injection-triggering prefixes (=, +, -, @, \t, \r) with a single quote.
 * 2. Quote any field containing a comma, double-quote, or newline.
 * 3. Double any embedded double-quote characters.
 */
export function csvCell(value: string): string {
  // Neutralise spreadsheet formula injection
  if (value.length > 0 && "=+-@\t\r".includes(value[0]!)) {
    value = "'" + value;
  }
  // Quote fields that require it
  if (value.includes(",") || value.includes('"') || value.includes("\n") || value.includes("\r")) {
    value = '"' + value.replace(/"/g, '""') + '"';
  }
  return value;
}

/**
 * Export assessment result as CSV string (RFC 4180 compliant).
 */
export function exportResultToCsv(result: AssessmentResult): string {
  const header = "Control ID,Title,Status,Severity,Jurisdiction,Regulation";
  const rows = result.findings.map((f) =>
    [f.controlId, f.title, f.status, f.severity, f.jurisdiction, f.regulation]
      .map(csvCell)
      .join(",")
  );
  return [header, ...rows].join("\n");
}

/**
 * Export assessment result as Markdown string.
 */
export function exportResultToMarkdown(result: AssessmentResult): string {
  const lines = [
    `# ${result.title}`,
    ``,
    `Generated: ${result.generatedAt}`,
    ``,
    `## Summary`,
    ``,
    `| Metric | Count |`,
    `|--------|-------|`,
    `| Total Controls | ${result.summary.total} |`,
    `| Passed | ${result.summary.passed} |`,
    `| Failed | ${result.summary.failed} |`,
    `| Not Applicable | ${result.summary.notApplicable} |`,
    `| Unknown | ${result.summary.unknown} |`,
    ``,
    `## Findings`,
    ``,
    `| Control ID | Title | Status | Severity | Jurisdiction |`,
    `|-----------|-------|--------|----------|-------------|`,
    ...result.findings.map(
      (f) =>
        `| ${f.controlId} | ${f.title} | ${f.status} | ${f.severity} | ${f.jurisdiction} |`
    ),
  ];
  return lines.join("\n");
}
