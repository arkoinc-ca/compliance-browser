// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import { Suspense } from "react";
import { ComposeClient } from "./ComposeClient";

export const metadata: Metadata = {
  title: "Compose Profile",
  description:
    "Build a custom compliance profile by selecting regulations, regions, and use-cases. Download as OSCAL-compatible YAML for use with compliance-assess.",
};

export default function ComposePage() {
  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-heading mb-2">Compose Profile</h1>
        <p className="text-slate-400 max-w-2xl">
          Select regulations, regions, and use-cases to build a compliance
          profile. Download as YAML to run with{" "}
          <code className="text-brand-400 bg-brand-900/30 px-1 rounded">
            compliance-assess
          </code>
          .
        </p>
      </div>

      <Suspense
        fallback={
          <div className="animate-pulse space-y-4">
            <div className="h-10 rounded-lg bg-surface-subtle w-64" />
            <div className="h-40 rounded-xl bg-surface-subtle" />
            <div className="h-40 rounded-xl bg-surface-subtle" />
          </div>
        }
      >
        <ComposeClient />
      </Suspense>
    </div>
  );
}
