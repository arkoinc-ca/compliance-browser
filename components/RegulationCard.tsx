// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Regulation } from "@/lib/types";
import Link from "next/link";

interface RegulationCardProps {
  regulation: Regulation;
}

const severityColor = {
  high: "text-red-400 bg-red-500/10 ring-red-500/20",
  medium: "text-amber-400 bg-amber-500/10 ring-amber-500/20",
  low: "text-green-400 bg-green-500/10 ring-green-500/20",
};

export function RegulationCard({ regulation }: RegulationCardProps) {
  const total =
    regulation.severitySummary.high +
    regulation.severitySummary.medium +
    regulation.severitySummary.low;

  return (
    <article
      className="group relative flex flex-col gap-4 rounded-xl border border-surface-border bg-surface-subtle p-5 transition-all duration-200 hover:border-brand-600/40 hover:bg-surface-muted hover:shadow-lg hover:shadow-brand-950/40 animate-slide-up"
      aria-labelledby={`reg-title-${regulation.id}`}
    >
      {/* Placeholder badge */}
      {regulation.isPlaceholder && (
        <span className="absolute top-3 right-3 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-400 ring-1 ring-amber-500/20">
          Proposed
        </span>
      )}

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700/30 text-brand-300 font-mono text-xs font-semibold ring-1 ring-brand-600/30">
          {regulation.shortCode.slice(0, 4)}
        </div>
        <div className="min-w-0 flex-1">
          <h2
            id={`reg-title-${regulation.id}`}
            className="text-sm font-semibold text-white line-clamp-2 leading-snug"
          >
            {regulation.shortCode}
            <span className="ml-1 font-normal text-slate-400">
              — {regulation.jurisdictionLabel}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Effective: {regulation.effectiveDate === "TBD" ? "TBD" : new Date(regulation.effectiveDate).getFullYear()}
          </p>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
        {regulation.description}
      </p>

      {/* Control count + severity breakdown */}
      {!regulation.isPlaceholder && (
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-surface-border px-2 py-0.5 text-xs text-slate-400">
            {total} controls
          </span>
          {(["high", "medium", "low"] as const).map((sev) => {
            const count = regulation.severitySummary[sev];
            if (count === 0) return null;
            return (
              <span
                key={sev}
                className={`rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${severityColor[sev]}`}
              >
                {count} {sev}
              </span>
            );
          })}
        </div>
      )}

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {regulation.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md bg-white/5 px-1.5 py-0.5 text-xs text-slate-500"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Footer link */}
      <div className="mt-auto flex items-center justify-between border-t border-surface-border pt-3">
        <Link
          href={`/catalog/${regulation.id}`}
          id={`reg-detail-${regulation.id}`}
          className="text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors group-hover:translate-x-0.5 transition-transform"
          aria-label={`View details for ${regulation.shortCode}`}
        >
          View details →
        </Link>
        <a
          href={regulation.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
          aria-label={`Official source for ${regulation.shortCode}`}
        >
          Official source ↗
        </a>
      </div>
    </article>
  );
}
