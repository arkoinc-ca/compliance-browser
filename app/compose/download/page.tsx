// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Profile Downloaded",
  description:
    "Your compliance profile YAML has been downloaded. Next steps: run compliance-assess with your profile.",
};

export default function DownloadPage() {
  return (
    <div className="page-container">
      <div className="mx-auto max-w-xl text-center space-y-6">
        <div className="text-5xl" aria-hidden="true">✅</div>
        <h1 className="section-heading">Profile downloaded!</h1>
        <p className="text-slate-400 leading-relaxed">
          Your OSCAL-compatible YAML profile has been saved. Use it with{" "}
          <code className="text-brand-400 bg-brand-900/30 px-1 rounded">
            compliance-assess
          </code>{" "}
          to run an assessment against your codebase.
        </p>

        {/* Usage instructions */}
        <div className="glass-card p-5 text-left space-y-3">
          <h2 className="text-sm font-semibold text-white">Next steps</h2>
          <ol className="space-y-2 text-sm text-slate-400" aria-label="Next steps">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-brand-700/50 text-brand-300 text-xs flex items-center justify-center font-semibold">
                1
              </span>
              Install the assessor:{" "}
              <code className="text-green-400 text-xs bg-surface-muted px-1.5 py-0.5 rounded">
                pip install compliance-assess
              </code>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-brand-700/50 text-brand-300 text-xs flex items-center justify-center font-semibold">
                2
              </span>
              Run with your profile:{" "}
              <code className="text-green-400 text-xs bg-surface-muted px-1.5 py-0.5 rounded">
                compliance-assess run --profile profile.yaml --target ./src
              </code>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-brand-700/50 text-brand-300 text-xs flex items-center justify-center font-semibold">
                3
              </span>
              Upload the output JSON to{" "}
              <Link href="/results" className="text-brand-400 hover:text-brand-300 underline">
                /results
              </Link>{" "}
              to view findings.
            </li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/assess"
            id="download-go-assess"
            className="btn-primary"
          >
            Run assessment →
          </Link>
          <Link
            href="/compose"
            id="download-back-compose"
            className="btn-secondary"
          >
            ← Build another profile
          </Link>
        </div>
      </div>
    </div>
  );
}
