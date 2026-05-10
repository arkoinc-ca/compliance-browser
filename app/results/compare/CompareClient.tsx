// SPDX-License-Identifier: AGPL-3.0-or-later
"use client";

import { useState } from "react";
import { FindingRow } from "@/components/FindingRow";
import { diffAssessments, isValidAssessmentResult } from "@/lib/utils";

export function CompareClient() {
  const [baseJson, setBaseJson] = useState("");
  const [headJson, setHeadJson] = useState("");
  const [diff, setDiff] = useState<ReturnType<typeof diffAssessments> | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  function handleCompare() {
    setError(null);
    try {
      const base = JSON.parse(baseJson) as unknown;
      const head = JSON.parse(headJson) as unknown;
      if (!isValidAssessmentResult(base) || !isValidAssessmentResult(head)) {
        setError(
          "Both inputs must be valid assessment results with uuid, title, generatedAt, findings (array), and summary."
        );
        return;
      }
      setDiff(diffAssessments(base, head));
    } catch {
      setError("Invalid JSON in one or both inputs.");
    }
  }

  return (
    <div className="space-y-8" id="compare-container">
      {!diff ? (
        <>
          <p className="text-slate-400 text-sm">
            Paste two OSCAL Assessment Result JSON objects to compare findings —
            new failures, resolved issues, and unchanged controls are highlighted.
          </p>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Base */}
            <div>
              <label
                htmlFor="compare-base"
                className="block text-sm font-semibold text-white mb-2"
              >
                Baseline result
                <span className="ml-2 text-xs text-slate-500 font-normal">(older run)</span>
              </label>
              <textarea
                id="compare-base"
                value={baseJson}
                onChange={(e) => setBaseJson(e.target.value)}
                placeholder='{ "uuid": "...", "findings": [...] }'
                rows={12}
                className="w-full rounded-lg border border-surface-border bg-surface-subtle px-3 py-2 font-mono text-xs text-green-400 placeholder-slate-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 resize-y"
                spellCheck={false}
              />
            </div>

            {/* Head */}
            <div>
              <label
                htmlFor="compare-head"
                className="block text-sm font-semibold text-white mb-2"
              >
                Comparison result
                <span className="ml-2 text-xs text-slate-500 font-normal">(newer run)</span>
              </label>
              <textarea
                id="compare-head"
                value={headJson}
                onChange={(e) => setHeadJson(e.target.value)}
                placeholder='{ "uuid": "...", "findings": [...] }'
                rows={12}
                className="w-full rounded-lg border border-surface-border bg-surface-subtle px-3 py-2 font-mono text-xs text-green-400 placeholder-slate-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 resize-y"
                spellCheck={false}
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          <button
            id="compare-submit-btn"
            onClick={handleCompare}
            disabled={!baseJson.trim() || !headJson.trim()}
            className="btn-primary"
          >
            Compare →
          </button>
        </>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Comparison Results</h2>
            <button
              id="compare-reset-btn"
              onClick={() => setDiff(null)}
              className="btn-secondary text-sm"
            >
              ← New comparison
            </button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: "New Failures",
                value: diff.newFailures.length,
                color: "text-red-400",
              },
              {
                label: "Resolved",
                value: diff.resolved.length,
                color: "text-green-400",
              },
              {
                label: "Unchanged",
                value: diff.unchanged.length,
                color: "text-slate-400",
              },
            ].map((s) => (
              <div key={s.label} className="glass-card p-4 text-center">
                <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
                <div className="text-xs text-slate-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* New failures */}
          {diff.newFailures.length > 0 && (
            <section aria-labelledby="new-failures-heading" className="glass-card overflow-hidden">
              <div className="border-b border-surface-border px-4 py-3 flex items-center gap-2">
                <h3 id="new-failures-heading" className="text-sm font-semibold text-red-400">
                  ✗ New Failures
                </h3>
                <span className="badge-red ring-1 text-xs">{diff.newFailures.length}</span>
              </div>
              <table className="w-full" aria-label="New failures">
                <tbody>
                  {diff.newFailures.map((f) => (
                    <FindingRow key={f.id} finding={f} />
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Resolved */}
          {diff.resolved.length > 0 && (
            <section aria-labelledby="resolved-heading" className="glass-card overflow-hidden">
              <div className="border-b border-surface-border px-4 py-3 flex items-center gap-2">
                <h3 id="resolved-heading" className="text-sm font-semibold text-green-400">
                  ✓ Resolved
                </h3>
                <span className="badge-green ring-1 text-xs">{diff.resolved.length}</span>
              </div>
              <table className="w-full" aria-label="Resolved findings">
                <tbody>
                  {diff.resolved.map((f) => (
                    <FindingRow key={f.id} finding={f} />
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
