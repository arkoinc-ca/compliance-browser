// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import Link from "next/link";
import { AssessClient } from "./AssessClient";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Run Assessment",
  description:
    "Upload a compliance-assess JSON result or connect a GitHub repo to run a live assessment against your codebase.",
};

export default function AssessPage() {
  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-heading mb-2">Run Assessment</h1>
        <p className="text-slate-400 max-w-2xl">
          Upload an OSCAL Assessment Result (JSON) from{" "}
          <code className="text-brand-400 bg-brand-900/30 px-1 rounded">
            compliance-assess
          </code>
          , or paste the JSON directly. Results are visualized on the{" "}
          <Link
            href="/results"
            className="text-brand-400 hover:text-brand-300 underline"
          >
            /results
          </Link>{" "}
          page.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="animate-pulse space-y-4">
            <div className="h-48 rounded-xl bg-surface-subtle" />
          </div>
        }
      >
        <AssessClient />
      </Suspense>
    </div>
  );
}
