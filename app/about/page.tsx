// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Compliance Browser — its architecture, OSCAL foundation, AGPL licensing, and how it integrates with compliance-assess.",
};

export default function AboutPage() {
  return (
    <div className="page-container">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10">
          <h1 className="section-heading mb-3">About Compliance Browser</h1>
          <p className="text-slate-400 leading-relaxed">
            Compliance Browser is an open-source, statically-exported web app
            for browsing regulatory catalogs, composing compliance profiles, and
            visualizing assessment results. It is part of the{" "}
            <strong className="text-white">compliance-toolkit</strong> monorepo,
            developed by{" "}
            <a
              href="https://arkoinc.ca"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 underline"
            >
              Arkoinc
            </a>
            .
          </p>
        </div>

        {/* Architecture */}
        <section aria-labelledby="architecture-heading" className="mb-10">
          <h2
            id="architecture-heading"
            className="mb-4 text-xl font-semibold text-white"
          >
            Architecture
          </h2>
          <div className="glass-card p-6 space-y-4 text-sm text-slate-400 leading-relaxed">
            <p>
              <strong className="text-white">compliance-browser</strong> is a
              Next.js 16 app with <code className="text-brand-400">output: &apos;export&apos;</code>.
              Every page is rendered to static HTML at build time — no server
              runtime, no database. This enables deployment to Vercel, Cloudflare
              Pages, GitHub Pages, and nginx with zero infrastructure overhead.
            </p>
            <p>
              Regulation data is sourced from{" "}
              <strong className="text-white">compliance-catalog</strong> — a
              separate repo containing OSCAL 1.0.2 YAML files for each
              regulation. At build time, these are compiled into static JSON
              bundles consumed by the browser app.
            </p>
            <p>
              The assessment runner page invokes{" "}
              <strong className="text-white">compliance-assess</strong> (Python
              CLI) in a sandboxed environment and renders its OSCAL Assessment
              Result output using vanilla DOM — no external JavaScript
              visualization libraries.
            </p>
          </div>
        </section>

        {/* OSCAL */}
        <section aria-labelledby="oscal-heading" className="mb-10">
          <h2
            id="oscal-heading"
            className="mb-4 text-xl font-semibold text-white"
          >
            OSCAL Foundation
          </h2>
          <div className="glass-card p-6 text-sm text-slate-400 leading-relaxed space-y-3">
            <p>
              All catalogs, profiles, and assessment results use{" "}
              <abbr title="Open Security Controls Assessment Language">OSCAL</abbr>{" "}
              1.0.2 — NIST&apos;s standard for machine-readable security and compliance
              content. OSCAL ensures that compliance artifacts produced by this
              tool are interoperable with other GRC platforms.
            </p>
            <p>
              Key OSCAL concepts used:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-500">
              <li><strong className="text-slate-300">Catalog</strong> — regulation with controls</li>
              <li><strong className="text-slate-300">Profile</strong> — subset of controls selected for a specific context</li>
              <li><strong className="text-slate-300">Assessment Result</strong> — findings from running compliance-assess against a target</li>
            </ul>
          </div>
        </section>

        {/* AGPL */}
        <section aria-labelledby="license-heading" className="mb-10">
          <h2
            id="license-heading"
            className="mb-4 text-xl font-semibold text-white"
          >
            License — AGPL-3.0
          </h2>
          <div className="glass-card p-6 text-sm text-slate-400 leading-relaxed space-y-3">
            <p>
              Compliance Browser is licensed under the{" "}
              <a
                href="https://www.gnu.org/licenses/agpl-3.0.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 underline"
              >
                GNU Affero General Public License v3.0
              </a>{" "}
              (AGPL-3.0). Under AGPL §13, any modified version deployed as a
              network service must make its complete source code available to users.
            </p>
            <p>
              The source link visible on every page of this app satisfies the
              AGPL §13 network use disclosure requirement. This is a legal
              obligation — see{" "}
              <a
                href="https://github.com/arkoinc-ca/compliance-browser"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 underline"
              >
                github.com/arkoinc-ca/compliance-browser
              </a>
              .
            </p>
            <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3 text-amber-400 text-xs">
              <strong>Legal disclaimer:</strong> This tool provides informational
              guidance only and does not constitute legal advice. Consult a
              qualified privacy lawyer for jurisdiction-specific compliance
              obligations.
            </div>
          </div>
        </section>

        {/* Stack */}
        <section aria-labelledby="stack-heading" className="mb-10">
          <h2
            id="stack-heading"
            className="mb-4 text-xl font-semibold text-white"
          >
            Tech Stack
          </h2>
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Component</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Choice</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Framework", "Next.js 16 (App Router, static export)"],
                  ["Language", "TypeScript — strict mode"],
                  ["Styling", "Tailwind CSS"],
                  ["Data format", "OSCAL 1.0.2 YAML → static JSON"],
                  ["Deployment", "Vercel SSG / Cloudflare Pages / GitHub Pages"],
                  ["License", "AGPL-3.0"],
                ].map(([component, choice]) => (
                  <tr key={component} className="border-t border-surface-border hover:bg-surface-subtle/50 transition-colors">
                    <td className="px-4 py-3 text-slate-400 font-medium">{component}</td>
                    <td className="px-4 py-3 text-slate-300">{choice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Navigation */}
        <div className="flex gap-4">
          <Link href="/" id="about-back-home" className="btn-secondary text-sm">
            ← Home
          </Link>
          <Link href="/roadmap" id="about-roadmap-link" className="btn-secondary text-sm">
            Roadmap →
          </Link>
        </div>
      </div>
    </div>
  );
}
