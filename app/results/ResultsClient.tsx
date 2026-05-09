"use client";

import { useState, useMemo } from "react";
import { FindingRow } from "@/components/FindingRow";
import {
  groupBySeverity,
  groupByJurisdiction,
  exportResultToCsv,
  exportResultToMarkdown,
} from "@/lib/utils";
import type { AssessmentResult, AssessmentFinding } from "@/lib/types";
import Link from "next/link";

interface ResultsClientProps {
  result: AssessmentResult;
}

type SortKey = "severity" | "jurisdiction" | "status" | "controlId";
type ViewMode = "table" | "grouped-severity" | "grouped-jurisdiction";

const STATUS_ORDER: Record<AssessmentFinding["status"], number> = {
  fail: 0,
  unknown: 1,
  "not-applicable": 2,
  pass: 3,
};

const SEVERITY_ORDER: Record<AssessmentFinding["severity"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function ResultsClient({ result }: ResultsClientProps) {
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [sortAsc, setSortAsc] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((a) => !a);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  const sortedFindings = useMemo(() => {
    const filtered =
      statusFilter === "all"
        ? result.findings
        : result.findings.filter((f) => f.status === statusFilter);

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "severity") {
        cmp =
          (SEVERITY_ORDER[a.severity] ?? 3) -
          (SEVERITY_ORDER[b.severity] ?? 3);
      } else if (sortKey === "status") {
        cmp =
          (STATUS_ORDER[a.status] ?? 4) - (STATUS_ORDER[b.status] ?? 4);
      } else if (sortKey === "jurisdiction") {
        cmp = a.jurisdiction.localeCompare(b.jurisdiction);
      } else if (sortKey === "controlId") {
        cmp = a.controlId.localeCompare(b.controlId);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [result.findings, sortKey, sortAsc, statusFilter]);

  const bySeverity = groupBySeverity(result);
  const byJurisdiction = groupByJurisdiction(result);

  function handleExportCsv() {
    const csv = exportResultToCsv(result);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.uuid}-findings.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportMarkdown() {
    const md = exportResultToMarkdown(result);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.uuid}-findings.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportPdf() {
    window.print();
  }

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (
      <span className="ml-1" aria-hidden="true">
        {sortAsc ? "↑" : "↓"}
      </span>
    ) : (
      <span className="ml-1 opacity-30" aria-hidden="true">
        ↕
      </span>
    );

  return (
    <div className="space-y-6" id="results-container">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">{result.title}</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Generated: {new Date(result.generatedAt).toLocaleString()} ·{" "}
            {result.targetSystem && (
              <span>Target: {result.targetSystem} · </span>
            )}
            {result.findings.length} findings
          </p>
        </div>

        {/* Export actions */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Export options"
        >
          <button
            id="results-export-csv"
            onClick={handleExportCsv}
            className="btn-secondary text-xs"
          >
            ⬇ CSV
          </button>
          <button
            id="results-export-markdown"
            onClick={handleExportMarkdown}
            className="btn-secondary text-xs"
          >
            ⬇ Markdown
          </button>
          <button
            id="results-export-pdf"
            onClick={handleExportPdf}
            className="btn-secondary text-xs"
          >
            ⬇ PDF
          </button>
          <Link
            href="/results/compare"
            id="results-compare-link"
            className="btn-secondary text-xs"
          >
            Compare ↔
          </Link>
        </div>
      </div>

      {/* Summary cards */}
      <div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        role="list"
        aria-label="Assessment summary"
      >
        {[
          { label: "Total", value: result.summary.total, color: "text-slate-300" },
          { label: "Passed", value: result.summary.passed, color: "text-green-400" },
          { label: "Failed", value: result.summary.failed, color: "text-red-400" },
          { label: "Unknown", value: result.summary.unknown, color: "text-amber-400" },
        ].map((s) => (
          <div
            key={s.label}
            className="glass-card p-4 text-center"
            role="listitem"
          >
            <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* View mode + status filter */}
      <div className="flex flex-wrap items-center gap-4">
        {/* View mode */}
        <div
          className="flex rounded-lg border border-surface-border bg-surface-subtle p-1 gap-1"
          role="group"
          aria-label="View mode"
        >
          {(
            [
              { key: "table", label: "Table" },
              { key: "grouped-severity", label: "By Severity" },
              { key: "grouped-jurisdiction", label: "By Jurisdiction" },
            ] as const
          ).map((vm) => (
            <button
              key={vm.key}
              id={`results-view-${vm.key}`}
              onClick={() => setViewMode(vm.key)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                viewMode === vm.key
                  ? "bg-brand-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
              aria-pressed={viewMode === vm.key}
            >
              {vm.label}
            </button>
          ))}
        </div>

        {/* Status filter (only in table view) */}
        {viewMode === "table" && (
          <div
            className="flex rounded-lg border border-surface-border bg-surface-subtle p-1 gap-1"
            role="group"
            aria-label="Filter by status"
          >
            {["all", "fail", "pass", "unknown", "not-applicable"].map((s) => (
              <button
                key={s}
                id={`results-filter-${s}`}
                onClick={() => setStatusFilter(s)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors capitalize ${
                  statusFilter === s
                    ? "bg-surface-muted text-white"
                    : "text-slate-500 hover:text-slate-300"
                }`}
                aria-pressed={statusFilter === s}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TABLE VIEW */}
      {viewMode === "table" && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table
              className="w-full"
              id="results-table"
              aria-label="Assessment findings"
            >
              <thead>
                <tr className="border-b border-surface-border">
                  {(
                    [
                      { key: "controlId", label: "Control ID" },
                      { key: "controlId", label: "Title" },
                      { key: "status", label: "Status" },
                      { key: "severity", label: "Severity" },
                      { key: "jurisdiction", label: "Jurisdiction" },
                      { key: "jurisdiction", label: "Regulation" },
                    ] as const
                  ).map((col, i) => {
                    const uniqueKeys: SortKey[] = [
                      "controlId",
                      "controlId",
                      "status",
                      "severity",
                      "jurisdiction",
                      "jurisdiction",
                    ];
                    const k = uniqueKeys[i] as SortKey;
                    return (
                      <th
                        key={`${col.label}-${i}`}
                        className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider"
                      >
                        {i === 1 || i === 5 ? (
                          col.label
                        ) : (
                          <button
                            onClick={() => handleSort(k)}
                            className="flex items-center hover:text-slate-300 transition-colors"
                            aria-sort={
                              sortKey === k
                                ? sortAsc
                                  ? "ascending"
                                  : "descending"
                                : undefined
                            }
                          >
                            {col.label}
                            <SortIcon col={k} />
                          </button>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedFindings.map((finding) => (
                  <FindingRow key={finding.id} finding={finding} />
                ))}
                {sortedFindings.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-sm text-slate-500"
                    >
                      No findings match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GROUPED BY SEVERITY */}
      {viewMode === "grouped-severity" && (
        <div
          id="results-grouped-severity"
          className="space-y-4"
          aria-label="Findings grouped by severity"
        >
          {(["high", "medium", "low"] as const).map((sev) => {
            const findings = bySeverity[sev];
            if (findings.length === 0) return null;
            return (
              <section
                key={sev}
                aria-labelledby={`severity-group-${sev}`}
                className="glass-card overflow-hidden"
              >
                <div className="border-b border-surface-border px-4 py-3 flex items-center gap-2">
                  <h3
                    id={`severity-group-${sev}`}
                    className="text-sm font-semibold capitalize text-white"
                  >
                    {sev} severity
                  </h3>
                  <span className="badge-red ring-1 text-xs">{findings.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full" aria-label={`${sev} severity findings`}>
                    <tbody>
                      {findings.map((f) => (
                        <FindingRow key={f.id} finding={f} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* GROUPED BY JURISDICTION */}
      {viewMode === "grouped-jurisdiction" && (
        <div
          id="results-grouped-jurisdiction"
          className="space-y-4"
          aria-label="Findings grouped by jurisdiction"
        >
          {Object.entries(byJurisdiction).map(([jur, findings]) => (
            <section
              key={jur}
              aria-labelledby={`jurisdiction-group-${jur}`}
              className="glass-card overflow-hidden"
            >
              <div className="border-b border-surface-border px-4 py-3 flex items-center gap-2">
                <h3
                  id={`jurisdiction-group-${jur}`}
                  className="text-sm font-semibold text-white"
                >
                  {jur}
                </h3>
                <span className="badge-blue ring-1 text-xs">{findings.length}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full" aria-label={`${jur} jurisdiction findings`}>
                  <tbody>
                    {findings.map((f) => (
                      <FindingRow key={f.id} finding={f} />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
