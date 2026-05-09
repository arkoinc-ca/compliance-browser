import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsLoader } from "./ResultsLoader";

export const metadata: Metadata = {
  title: "Assessment Results",
  description:
    "View OSCAL Assessment Results — sortable by severity or jurisdiction. Export as CSV, Markdown, or compare two runs.",
};

export default function ResultsPage() {
  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-heading mb-2">Assessment Results</h1>
        <p className="text-slate-400 max-w-2xl">
          Review findings from your compliance assessment. Sort by severity or
          jurisdiction, and export in CSV or Markdown format.
        </p>
      </div>

      <Suspense
        fallback={
          <div
            className="flex items-center justify-center py-24"
            role="status"
            aria-label="Loading"
          >
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
          </div>
        }
      >
        <ResultsLoader />
      </Suspense>
    </div>
  );
}
