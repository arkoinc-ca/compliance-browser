// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Regulation } from "@/lib/types";
import catalogData from "@/public/data/catalog.json";

interface Props {
  params: Promise<{ jurisdiction: string }>;
}

/**
 * Validate a single catalog entry has the required fields.
 * Throws at build time if catalog.json is malformed — prevents silently
 * emitting broken pages that lack required data.
 *
 * Exported so the negative-path regression test (V-D-4) can exercise it
 * without mocking the catalog module.
 */
export function validateCatalogEntry(entry: unknown, index: number): Regulation {
  if (typeof entry !== "object" || entry === null) {
    throw new Error(`catalog.json[${index}]: entry is not an object`);
  }
  const e = entry as Record<string, unknown>;
  const required: Array<[string, string]> = [
    ["id", "string"],
    ["shortCode", "string"],
    ["title", "string"],
    ["jurisdiction", "string"],
    ["jurisdictionLabel", "string"],
    ["effectiveDate", "string"],
    ["sourceUrl", "string"],
    ["description", "string"],
  ];
  for (const [field, type] of required) {
    if (typeof e[field] !== type) {
      throw new Error(
        `catalog.json[${index}]: field '${field}' must be a ${type}, got ${typeof e[field]}`
      );
    }
  }
  if (
    typeof e["severitySummary"] !== "object" ||
    e["severitySummary"] === null
  ) {
    throw new Error(
      `catalog.json[${index}]: field 'severitySummary' must be an object`
    );
  }
  if (!Array.isArray(e["tags"])) {
    throw new Error(`catalog.json[${index}]: field 'tags' must be an array`);
  }
  return entry as Regulation;
}

// Static params for static export
export async function generateStaticParams() {
  if (!Array.isArray(catalogData)) {
    throw new Error("catalog.json: root must be an array");
  }
  const regulations = (catalogData as unknown[]).map((entry, i) =>
    validateCatalogEntry(entry, i)
  );
  return regulations.map((r) => ({ jurisdiction: r.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { jurisdiction } = await params;
  const regulations = catalogData as Regulation[];
  const reg = regulations.find((r) => r.id === jurisdiction);

  if (!reg) {
    return { title: "Regulation Not Found" };
  }

  return {
    title: reg.shortCode,
    description: reg.description,
  };
}

const severityStyle = {
  high: "badge-red",
  medium: "badge-amber",
  low: "badge-green",
};

export default async function JurisdictionDetailPage({ params }: Props) {
  const { jurisdiction } = await params;
  const regulations = catalogData as Regulation[];
  const reg = regulations.find((r) => r.id === jurisdiction);

  if (!reg) {
    notFound();
  }

  const total =
    reg.severitySummary.high + reg.severitySummary.medium + reg.severitySummary.low;

  // Related regulations in the same jurisdiction
  const related = regulations
    .filter(
      (r) =>
        r.id !== reg.id &&
        (r.jurisdiction === reg.jurisdiction ||
          r.jurisdiction.startsWith(reg.jurisdiction.split("-")[0] ?? ""))
    )
    .slice(0, 3);

  return (
    <div className="page-container">
      <div className="mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/catalog" className="hover:text-slate-300 transition-colors">
            Catalog
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-slate-300">{reg.shortCode}</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-start gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700/30 text-brand-300 font-mono text-sm font-semibold ring-1 ring-brand-600/30">
              {reg.shortCode.slice(0, 4)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-white">{reg.shortCode}</h1>
                {reg.isPlaceholder && (
                  <span className="badge badge-amber ring-1">Proposed</span>
                )}
              </div>
              <p className="text-slate-500 text-sm mt-0.5">{reg.jurisdictionLabel}</p>
            </div>
          </div>
          <p className="text-slate-400 leading-relaxed max-w-2xl">{reg.title}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <section aria-labelledby="description-heading" className="glass-card p-5">
              <h2 id="description-heading" className="text-sm font-semibold text-white mb-3">Overview</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{reg.description}</p>
            </section>

            {/* Control severity breakdown */}
            {!reg.isPlaceholder && (
              <section aria-labelledby="controls-heading" className="glass-card p-5">
                <h2 id="controls-heading" className="text-sm font-semibold text-white mb-4">
                  Control Breakdown
                  <span className="ml-2 text-slate-500 font-normal">({total} total)</span>
                </h2>
                <div className="space-y-3">
                  {(["high", "medium", "low"] as const).map((sev) => {
                    const count = reg.severitySummary[sev];
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    return (
                      <div key={sev} className="flex items-center gap-3">
                        <span className={`badge ring-1 ${severityStyle[sev]} w-16 justify-center`}>
                          {sev}
                        </span>
                        <div className="flex-1 h-2 bg-surface-border rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              sev === "high"
                                ? "bg-red-500"
                                : sev === "medium"
                                ? "bg-amber-500"
                                : "bg-green-500"
                            }`}
                            style={{ width: `${pct}%` }}
                            role="progressbar"
                            aria-valuenow={count}
                            aria-valuemin={0}
                            aria-valuemax={total}
                            aria-label={`${sev} severity: ${count} controls`}
                          />
                        </div>
                        <span className="text-xs text-slate-500 w-10 text-right">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Tags */}
            <section aria-labelledby="tags-heading" className="glass-card p-5">
              <h2 id="tags-heading" className="text-sm font-semibold text-white mb-3">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {reg.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/5 border border-surface-border px-2.5 py-1 text-xs text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Metadata */}
            <section aria-labelledby="meta-heading" className="glass-card p-5">
              <h2 id="meta-heading" className="text-sm font-semibold text-white mb-4">Details</h2>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 mb-0.5">Effective Date</dt>
                  <dd className="text-slate-300">{reg.effectiveDate === "TBD" ? "Pending" : reg.effectiveDate}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 mb-0.5">Jurisdiction</dt>
                  <dd className="text-slate-300">{reg.jurisdictionLabel}</dd>
                </div>
                {!reg.isPlaceholder && (
                  <div>
                    <dt className="text-xs text-slate-500 mb-0.5">Total Controls</dt>
                    <dd className="text-slate-300">{total}</dd>
                  </div>
                )}
              </dl>
            </section>

            {/* Official source */}
            <section aria-labelledby="source-heading" className="glass-card p-5">
              <h2 id="source-heading" className="text-sm font-semibold text-white mb-3">Official Source</h2>
              <a
                href={reg.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                id={`detail-source-${reg.id}`}
                className="text-sm text-brand-400 hover:text-brand-300 underline transition-colors break-words"
              >
                {reg.sourceUrl}
              </a>
            </section>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Link
                href={`/compose?regulation=${reg.id}`}
                id={`detail-compose-${reg.id}`}
                className="btn-primary text-sm w-full justify-center"
              >
                Add to profile →
              </Link>
              <Link
                href="/catalog"
                id="detail-back-catalog"
                className="btn-secondary text-sm w-full justify-center"
              >
                ← Back to catalog
              </Link>
            </div>

            {/* Related */}
            {related.length > 0 && (
              <section aria-labelledby="related-heading" className="glass-card p-5">
                <h2 id="related-heading" className="text-sm font-semibold text-white mb-3">Related</h2>
                <ul className="space-y-2">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/catalog/${r.id}`}
                        className="text-sm text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        {r.shortCode}
                      </Link>
                      <p className="text-xs text-slate-500">{r.jurisdictionLabel}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
