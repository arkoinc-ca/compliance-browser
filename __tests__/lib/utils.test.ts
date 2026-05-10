/**
 * RED tests for lib/utils.ts
 * Written before implementation to define expected behavior.
 */

import {
  serializeProfileToYaml,
  isValidProfile,
  groupBySeverity,
  groupByJurisdiction,
  diffAssessments,
  exportResultToCsv,
  exportResultToMarkdown,
  csvCell,
  generateUuid,
} from "@/lib/utils";
import type { ComposeProfile, AssessmentResult } from "@/lib/types";

const mockProfile: ComposeProfile = {
  title: "Test Profile",
  version: "0.1.0",
  generatedAt: "2026-05-09T00:00:00Z",
  regulations: ["pipeda", "casl"],
  regions: ["ca-on"],
  useCases: ["saas-canada-b2c"],
};

const mockResult: AssessmentResult = {
  uuid: "test-uuid",
  title: "Test Assessment",
  generatedAt: "2026-05-09T00:00:00Z",
  findings: [
    {
      id: "f1",
      controlId: "CA-PIPEDA-001",
      title: "Purpose Limitation",
      status: "pass",
      severity: "high",
      jurisdiction: "CA",
      regulation: "PIPEDA",
    },
    {
      id: "f2",
      controlId: "CA-CASL-001",
      title: "Express Consent",
      status: "fail",
      severity: "high",
      jurisdiction: "CA",
      regulation: "CASL",
    },
    {
      id: "f3",
      controlId: "CA-CASL-002",
      title: "Identification",
      status: "fail",
      severity: "medium",
      jurisdiction: "CA",
      regulation: "CASL",
    },
  ],
  summary: {
    total: 3,
    passed: 1,
    failed: 2,
    notApplicable: 0,
    unknown: 0,
  },
};

describe("serializeProfileToYaml", () => {
  it("produces a string containing the profile title", () => {
    const yaml = serializeProfileToYaml(mockProfile);
    expect(yaml).toContain("Test Profile");
  });

  it("includes each regulation as an import href", () => {
    const yaml = serializeProfileToYaml(mockProfile);
    expect(yaml).toContain("pipeda.yaml");
    expect(yaml).toContain("casl.yaml");
  });

  it("includes OSCAL version", () => {
    const yaml = serializeProfileToYaml(mockProfile);
    expect(yaml).toContain("oscal-version");
    expect(yaml).toContain("1.0.2");
  });

  it("includes merge combine method", () => {
    const yaml = serializeProfileToYaml(mockProfile);
    expect(yaml).toContain("method: merge");
  });
});

describe("isValidProfile", () => {
  it("returns true for a valid profile object", () => {
    expect(isValidProfile(mockProfile)).toBe(true);
  });

  it("returns false for null", () => {
    expect(isValidProfile(null)).toBe(false);
  });

  it("returns false for a string", () => {
    expect(isValidProfile("not a profile")).toBe(false);
  });

  it("returns false when title is missing", () => {
    const bad = { version: "0.1.0", regulations: [] };
    expect(isValidProfile(bad)).toBe(false);
  });

  it("returns false when regulations is not an array", () => {
    const bad = { title: "T", version: "0.1.0", regulations: "not-array" };
    expect(isValidProfile(bad)).toBe(false);
  });
});

describe("groupBySeverity", () => {
  it("groups high severity findings correctly", () => {
    const grouped = groupBySeverity(mockResult);
    expect(grouped.high).toHaveLength(2);
    expect(grouped.high.map((f) => f.controlId)).toContain("CA-PIPEDA-001");
    expect(grouped.high.map((f) => f.controlId)).toContain("CA-CASL-001");
  });

  it("groups medium severity findings correctly", () => {
    const grouped = groupBySeverity(mockResult);
    expect(grouped.medium).toHaveLength(1);
    expect(grouped.medium[0]?.controlId).toBe("CA-CASL-002");
  });

  it("returns empty array for low when no low findings", () => {
    const grouped = groupBySeverity(mockResult);
    expect(grouped.low).toHaveLength(0);
  });
});

describe("groupByJurisdiction", () => {
  it("groups all findings under CA jurisdiction", () => {
    const grouped = groupByJurisdiction(mockResult);
    expect(grouped["CA"]).toHaveLength(3);
  });

  it("handles multiple jurisdictions", () => {
    const result: AssessmentResult = {
      ...mockResult,
      findings: [
        { ...mockResult.findings[0]!, jurisdiction: "CA" },
        { ...mockResult.findings[1]!, jurisdiction: "EU" },
      ],
    };
    const grouped = groupByJurisdiction(result);
    expect(Object.keys(grouped)).toHaveLength(2);
    expect(grouped["CA"]).toHaveLength(1);
    expect(grouped["EU"]).toHaveLength(1);
  });
});

describe("diffAssessments", () => {
  const baseResult: AssessmentResult = {
    ...mockResult,
    findings: [
      { ...mockResult.findings[0]!, status: "fail" },
      { ...mockResult.findings[1]!, status: "fail" },
    ],
    summary: { total: 2, passed: 0, failed: 2, notApplicable: 0, unknown: 0 },
  };
  const headResult: AssessmentResult = {
    ...mockResult,
    findings: [
      { ...mockResult.findings[0]!, status: "pass" }, // resolved
      { ...mockResult.findings[1]!, status: "fail" }, // unchanged fail
      { ...mockResult.findings[2]!, status: "fail" }, // new failure
    ],
    summary: { total: 3, passed: 1, failed: 2, notApplicable: 0, unknown: 0 },
  };

  it("identifies resolved findings", () => {
    const diff = diffAssessments(baseResult, headResult);
    expect(diff.resolved).toHaveLength(1);
    expect(diff.resolved[0]?.controlId).toBe("CA-PIPEDA-001");
  });

  it("identifies new failures", () => {
    const diff = diffAssessments(baseResult, headResult);
    expect(diff.newFailures).toHaveLength(1);
    expect(diff.newFailures[0]?.controlId).toBe("CA-CASL-002");
  });
});

describe("exportResultToCsv", () => {
  it("includes CSV header row", () => {
    const csv = exportResultToCsv(mockResult);
    expect(csv).toContain("Control ID,Title,Status,Severity,Jurisdiction,Regulation");
  });

  it("includes a row for each finding", () => {
    const csv = exportResultToCsv(mockResult);
    const rows = csv.split("\n");
    expect(rows).toHaveLength(4); // header + 3 findings
  });
});

describe("exportResultToMarkdown", () => {
  it("starts with the assessment title as H1", () => {
    const md = exportResultToMarkdown(mockResult);
    expect(md).toMatch(/^# Test Assessment/);
  });

  it("includes a summary table", () => {
    const md = exportResultToMarkdown(mockResult);
    expect(md).toContain("| Total Controls |");
    expect(md).toContain("| Passed |");
    expect(md).toContain("| Failed |");
  });

  it("includes a findings table", () => {
    const md = exportResultToMarkdown(mockResult);
    expect(md).toContain("| Control ID |");
    expect(md).toContain("CA-PIPEDA-001");
  });
});

describe("csvCell — formula-injection prefix guard", () => {
  it.each([
    ["=SUM(A1)", "'=SUM(A1)"],
    ["+123", "'+123"],
    ["-456", "'-456"],
    ["@foo", "'@foo"],
    ["\tcell", "'\tcell"],
    ["\rcell", "\"'\rcell\""],
    ["normal value", "normal value"],
  ])("csvCell(%j) => %j", (input, expected) => {
    expect(csvCell(input)).toBe(expected);
  });
});

describe("generateUuid", () => {
  it("returns a v4-shaped UUID string", () => {
    const uuid = generateUuid();
    expect(uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
  });
});
