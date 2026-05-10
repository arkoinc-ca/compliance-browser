// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "Development roadmap for Compliance Browser — planned phases, milestones, and open-source contribution opportunities.",
};

const phases = [
  {
    id: "P1",
    title: "Regulation Catalog",
    status: "done",
    statusLabel: "Complete",
    window: "Weeks 1–6",
    description:
      "OSCAL-structured YAML catalogs for 11 regulations: GDPR, PIPEDA, CASL, Quebec Law 25, PIPA-AB, PIPA-BC, CCPA/CPRA, Colorado AI Act, NYC LL144, AIDA, CPPA.",
    highlights: [
      "11 regulations in OSCAL 1.0.2 format",
      "8 jurisdiction profiles (region + use-case)",
      "Detection rule stubs for assessor integration",
    ],
  },
  {
    id: "P2",
    title: "Assessor CLI",
    status: "done",
    statusLabel: "Complete",
    window: "Weeks 4–11",
    description:
      "Python CLI (compliance-assess) that runs detection rules against a codebase and emits OSCAL Assessment Results in JSON, YAML, Markdown, and SARIF.",
    highlights: [
      "TDD-built Python package with ruff + mypy",
      "OSCAL Assessment Result emitter",
      "SARIF and Markdown export",
      "Profile-based assessment scoping",
    ],
  },
  {
    id: "P3",
    title: "Web App v0",
    status: "in-progress",
    statusLabel: "In Progress",
    window: "Weeks 12–22",
    description:
      "Next.js 16 static-export web app for catalog browsing, profile composition, assessment runner, and results viewer.",
    highlights: [
      "Catalog browse + jurisdiction detail pages",
      "Profile composer with YAML export",
      "Assessment runner with OSCAL result viewer",
      "AGPL §13 source link on every page",
      "Static HTML fallback (no-JS mode)",
      "Performance: <2 sec on 3G",
    ],
  },
  {
    id: "P4",
    title: "Extended Catalog",
    status: "planned",
    statusLabel: "Planned",
    window: "Weeks 8–18",
    description:
      "Additional regulations: LGPD (Brazil), PDPA (Singapore/Thailand), Ontario's proposed consumer privacy bill, and sector-specific frameworks.",
    highlights: [
      "5+ additional jurisdictions",
      "Healthcare and fintech sector profiles",
    ],
  },
  {
    id: "P5",
    title: "Advanced Analytics",
    status: "planned",
    statusLabel: "Planned",
    window: "Weeks 20–30",
    description:
      "Assessment history tracking, trend charts, cross-jurisdiction heat maps, and team-level dashboards.",
    highlights: [
      "Timeline view of assessment diffs",
      "Jurisdiction heat map",
      "Team dashboard (self-hosted)",
    ],
  },
  {
    id: "P6",
    title: "GitHub App",
    status: "planned",
    statusLabel: "Planned",
    window: "Weeks 22–35",
    description:
      "GitHub App integration for automated PR checks — compliance-assess runs on pull requests and posts findings as review comments.",
    highlights: [
      "GitHub App with webhook handler",
      "PR check: compliance gate pass/fail",
      "Compliance badge for README",
    ],
  },
];

const statusStyle: Record<string, string> = {
  done: "text-green-400 bg-green-500/10 ring-green-500/20",
  "in-progress": "text-brand-400 bg-brand-500/10 ring-brand-500/20",
  planned: "text-slate-400 bg-white/5 ring-white/10",
};

export default function RoadmapPage() {
  return (
    <div className="page-container">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10">
          <h1 className="section-heading mb-3">Roadmap</h1>
          <p className="text-slate-400">
            Compliance Browser follows a phased development plan. Each phase
            has defined acceptance gates and is independently releasable.
          </p>
        </div>

        {/* Phase timeline */}
        <ol
          className="relative border-l border-surface-border ml-3"
          aria-label="Development phases"
        >
          {phases.map((phase, idx) => (
            <li key={phase.id} className="mb-8 ml-6" id={`phase-${phase.id.toLowerCase()}`}>
              {/* Node */}
              <span
                className={`absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-surface text-xs font-bold ${
                  phase.status === "done"
                    ? "bg-green-500 text-white"
                    : phase.status === "in-progress"
                    ? "bg-brand-500 text-white"
                    : "bg-surface-muted text-slate-500"
                }`}
                aria-hidden="true"
              >
                {idx + 1}
              </span>

              {/* Content */}
              <div className="glass-card p-5 ml-2">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                  <div>
                    <h2 className="font-semibold text-white">
                      {phase.id} — {phase.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {phase.window}
                    </p>
                  </div>
                  <span
                    className={`badge ring-1 ${statusStyle[phase.status] ?? ""}`}
                  >
                    {phase.statusLabel}
                  </span>
                </div>

                <p className="text-sm text-slate-400 leading-relaxed mb-3">
                  {phase.description}
                </p>

                <ul className="space-y-1" aria-label={`${phase.title} highlights`}>
                  {phase.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs text-slate-500"
                    >
                      <span className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        {/* Contribute */}
        <div className="glass-card p-6 mt-6">
          <h2 className="font-semibold text-white mb-2">Contribute</h2>
          <p className="text-sm text-slate-400 mb-4">
            Compliance Browser is open-source under AGPL-3.0. Contributions
            are welcome — especially new regulation catalogs, detection rules,
            and UI improvements.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://github.com/arkoinc-ca/compliance-browser"
              target="_blank"
              rel="noopener noreferrer"
              id="roadmap-github-link"
              className="btn-secondary text-sm"
            >
              View on GitHub →
            </a>
            <a
              href="https://github.com/arkoinc-ca/compliance-browser/issues"
              target="_blank"
              rel="noopener noreferrer"
              id="roadmap-issues-link"
              className="btn-secondary text-sm"
            >
              Open Issues →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
