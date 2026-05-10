// SPDX-License-Identifier: AGPL-3.0-or-later
// Catalog regulation entry
export interface Regulation {
  id: string;
  shortCode: string;
  title: string;
  jurisdiction: string;
  jurisdictionLabel: string;
  effectiveDate: string;
  sourceUrl: string;
  description: string;
  controlCount: number;
  severitySummary: {
    high: number;
    medium: number;
    low: number;
  };
  tags: string[];
  regions: string[];
  isPlaceholder?: boolean;
}

// Use-case profile
export interface UseCase {
  id: string;
  title: string;
  description: string;
  regulations: string[];
  regions: string[];
}

// Compose profile (what user builds in /compose)
export interface ComposeProfile {
  title: string;
  version: string;
  generatedAt: string;
  regulations: string[];
  regions: string[];
  useCases: string[];
}

// OSCAL Assessment Finding (from compliance-assess output)
export interface AssessmentFinding {
  id: string;
  controlId: string;
  title: string;
  status: "pass" | "fail" | "not-applicable" | "unknown";
  severity: "high" | "medium" | "low";
  jurisdiction: string;
  regulation: string;
  description?: string;
  remediationGuidance?: string;
}

// OSCAL Assessment Result (from compliance-assess JSON output)
export interface AssessmentResult {
  uuid: string;
  title: string;
  generatedAt: string;
  targetSystem?: string;
  profile?: string;
  findings: AssessmentFinding[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    notApplicable: number;
    unknown: number;
  };
}
