import type { ComposeProfile, AssessmentResult } from "./types";

/** UUID v4 compatible with both browser and Node/jsdom test environments. */
function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for jsdom/Node environments without crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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
 * Export assessment result as CSV string.
 */
export function exportResultToCsv(result: AssessmentResult): string {
  const header = "Control ID,Title,Status,Severity,Jurisdiction,Regulation";
  const rows = result.findings.map((f) =>
    [f.controlId, `"${f.title}"`, f.status, f.severity, f.jurisdiction, f.regulation].join(",")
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
