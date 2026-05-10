// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import { CompareClient } from "./CompareClient";

export const metadata: Metadata = {
  title: "Compare Assessments",
  description:
    "Compare two OSCAL Assessment Results side-by-side. Highlights new failures, resolved issues, and unchanged controls.",
};

export default function ComparePage() {
  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-heading mb-2">Compare Assessments</h1>
        <p className="text-slate-400 max-w-2xl">
          Paste two assessment results to see what changed between runs —
          new failures are highlighted in red, resolved issues in green.
        </p>
      </div>

      <CompareClient />
    </div>
  );
}
