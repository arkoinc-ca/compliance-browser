// SPDX-License-Identifier: AGPL-3.0-or-later
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ResultsClient } from "./ResultsClient";
import { isValidAssessmentResult } from "@/lib/utils";
import type { AssessmentResult } from "@/lib/types";

export function ResultsLoader() {
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Intentional setState-in-effect: reads from sessionStorage (an external
  // system) on mount and initializes component state. This is the correct
  // React pattern for syncing with browser storage; the rule fires false
  // positives here because all setState calls are inside an effect body
  // that reads an external system.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = sessionStorage.getItem("compliance-assessment-result");
    if (!stored) {
      setError("No assessment result found. Please run an assessment first.");
      setLoading(false);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(stored);
      // V-D fix: validate shape before treating sessionStorage payload as
      // AssessmentResult. AssessClient validates on write, but a stale-session
      // or cross-tab actor could write malformed data via devtools.
      if (!isValidAssessmentResult(parsed)) {
        setError("Stored assessment result is malformed. Please run a new assessment.");
      } else {
        setResult(parsed);
      }
    } catch {
      setError("Failed to parse assessment result. Please try uploading again.");
    }
    setLoading(false);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (loading) {
    return (
      <div
        className="flex items-center justify-center py-24"
        role="status"
        aria-label="Loading assessment results"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="rounded-xl border border-dashed border-surface-border p-12 text-center">
        <p className="text-2xl mb-2" aria-hidden="true">📋</p>
        <p className="text-white font-medium mb-1">No results to display</p>
        <p className="text-slate-500 text-sm mb-6">
          {error ?? "Run an assessment to view results."}
        </p>
        <Link
          href="/assess"
          id="results-go-assess"
          className="btn-primary text-sm"
        >
          Run assessment →
        </Link>
      </div>
    );
  }

  return <ResultsClient result={result} />;
}
