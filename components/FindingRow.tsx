// SPDX-License-Identifier: AGPL-3.0-or-later
import type { AssessmentFinding } from "@/lib/types";

interface FindingRowProps {
  finding: AssessmentFinding;
}

const statusIcon: Record<AssessmentFinding["status"], string> = {
  pass: "✓",
  fail: "✗",
  "not-applicable": "—",
  unknown: "?",
};

const statusStyle: Record<AssessmentFinding["status"], string> = {
  pass: "text-green-400 bg-green-500/10 ring-green-500/20",
  fail: "text-red-400 bg-red-500/10 ring-red-500/20",
  "not-applicable": "text-slate-500 bg-white/5 ring-white/10",
  unknown: "text-amber-400 bg-amber-500/10 ring-amber-500/20",
};

const severityDot: Record<AssessmentFinding["severity"], string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

export function FindingRow({ finding }: FindingRowProps) {
  return (
    <tr
      className="border-t border-surface-border hover:bg-surface-subtle/50 transition-colors"
      id={`finding-${finding.id}`}
    >
      {/* Control ID */}
      <td className="px-4 py-3 font-mono text-xs text-brand-400 whitespace-nowrap">
        {finding.controlId}
      </td>

      {/* Title */}
      <td className="px-4 py-3 text-sm text-slate-300 max-w-xs">
        <span className="line-clamp-2">{finding.title}</span>
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${statusStyle[finding.status]}`}
        >
          <span aria-hidden="true">{statusIcon[finding.status]}</span>
          <span className="sr-only">{finding.status}</span>
          {finding.status}
        </span>
      </td>

      {/* Severity */}
      <td className="px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <span
            className={`h-2 w-2 rounded-full ${severityDot[finding.severity]}`}
            aria-hidden="true"
          />
          {finding.severity}
        </span>
      </td>

      {/* Jurisdiction */}
      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
        {finding.jurisdiction}
      </td>

      {/* Regulation */}
      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
        {finding.regulation}
      </td>
    </tr>
  );
}
