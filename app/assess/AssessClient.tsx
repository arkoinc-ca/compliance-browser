// SPDX-License-Identifier: AGPL-3.0-or-later
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import type { AssessmentResult } from "@/lib/types";

const DEMO_RESULT: AssessmentResult = {
  uuid: "demo-assessment-001",
  title: "Demo Assessment — SaaS Canada B2C",
  generatedAt: new Date().toISOString(),
  targetSystem: "example-saas-app",
  profile: "saas-canada-b2c",
  findings: [
    {
      id: "f1",
      controlId: "CA-PIPEDA-001",
      title: "Purpose Limitation",
      status: "pass",
      severity: "high",
      jurisdiction: "CA",
      regulation: "PIPEDA",
      description: "Personal information is collected only for explicitly stated purposes.",
    },
    {
      id: "f2",
      controlId: "CA-PIPEDA-002",
      title: "Consent",
      status: "fail",
      severity: "high",
      jurisdiction: "CA",
      regulation: "PIPEDA",
      description: "Consent mechanism detected but lacks withdrawal pathway.",
      remediationGuidance: "Implement a clear unsubscribe/withdraw-consent flow visible in account settings.",
    },
    {
      id: "f3",
      controlId: "CA-CASL-001",
      title: "Express or Implied Consent",
      status: "fail",
      severity: "high",
      jurisdiction: "CA",
      regulation: "CASL",
      description: "Marketing email infrastructure detected without confirmed double opt-in.",
      remediationGuidance: "Implement double opt-in flow before sending any commercial electronic messages.",
    },
    {
      id: "f4",
      controlId: "CA-CASL-002",
      title: "Identification in CEMs",
      status: "pass",
      severity: "medium",
      jurisdiction: "CA",
      regulation: "CASL",
    },
    {
      id: "f5",
      controlId: "CA-CASL-003",
      title: "Unsubscribe Mechanism",
      status: "fail",
      severity: "high",
      jurisdiction: "CA",
      regulation: "CASL",
      description: "No unsubscribe link detected in outbound email templates.",
      remediationGuidance: "Add a one-click unsubscribe link to every CEM. Honor requests within 10 business days.",
    },
    {
      id: "f6",
      controlId: "CA-QC-LAW25-001",
      title: "Privacy Impact Assessment",
      status: "unknown",
      severity: "medium",
      jurisdiction: "CA-QC",
      regulation: "QC-L25",
      description: "No PIA documentation found. Manual review required.",
    },
  ],
  summary: {
    total: 6,
    passed: 2,
    failed: 3,
    notApplicable: 0,
    unknown: 1,
  },
};

export function AssessClient() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function parseAndNavigate(json: string) {
    try {
      const parsed = JSON.parse(json) as unknown;
      if (
        typeof parsed !== "object" ||
        parsed === null ||
        !("findings" in parsed) ||
        !Array.isArray((parsed as Record<string, unknown>)["findings"]) ||
        typeof (parsed as Record<string, unknown>)["uuid"] !== "string" ||
        typeof (parsed as Record<string, unknown>)["title"] !== "string" ||
        typeof (parsed as Record<string, unknown>)["generatedAt"] !== "string" ||
        typeof (parsed as Record<string, unknown>)["summary"] !== "object" ||
        (parsed as Record<string, unknown>)["summary"] === null
      ) {
        setError(
          "Invalid assessment result JSON. Expected an object with uuid, title, generatedAt, findings (array), and summary."
        );
        return;
      }
      sessionStorage.setItem("compliance-assessment-result", json);
      router.push("/results");
    } catch {
      setError("Invalid JSON. Please check your input and try again.");
    }
  }

  function handleFileUpload(file: File) {
    setError(null);
    if (!file.name.endsWith(".json")) {
      setError("Only JSON files are supported.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === "string") {
        parseAndNavigate(text);
      }
    };
    reader.readAsText(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }

  function handleLoadDemo() {
    sessionStorage.setItem(
      "compliance-assessment-result",
      JSON.stringify(DEMO_RESULT)
    );
    router.push("/results");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* File upload drop zone */}
      <div
        id="assess-dropzone"
        className={`relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 text-center transition-all cursor-pointer ${
          isDragging
            ? "border-brand-400 bg-brand-500/10"
            : "border-surface-border hover:border-brand-600/40 hover:bg-surface-subtle/50"
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Drop assessment JSON file or click to browse"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            fileInputRef.current?.click();
          }
        }}
      >
        <div className="text-4xl" aria-hidden="true">
          {isDragging ? "📂" : "📁"}
        </div>
        <div>
          <p className="text-white font-medium">
            Drop your assessment JSON here
          </p>
          <p className="text-slate-500 text-sm mt-1">
            or click to browse — accepts{" "}
            <code className="text-brand-400">.json</code> files from{" "}
            <code className="text-brand-400">compliance-assess</code>
          </p>
        </div>
        <input
          ref={fileInputRef}
          id="assess-file-input"
          type="file"
          accept=".json"
          className="sr-only"
          aria-label="Upload assessment JSON file"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-surface-border" aria-hidden="true" />
        <span className="text-xs text-slate-500">or paste JSON</span>
        <div className="flex-1 h-px bg-surface-border" aria-hidden="true" />
      </div>

      {/* JSON textarea */}
      <div>
        <label
          htmlFor="assess-json-input"
          className="block text-sm font-medium text-white mb-2"
        >
          Paste assessment result JSON
        </label>
        <textarea
          id="assess-json-input"
          value={jsonInput}
          onChange={(e) => {
            setJsonInput(e.target.value);
            setError(null);
          }}
          placeholder='{ "uuid": "...", "findings": [...], "summary": {...} }'
          rows={8}
          className="w-full rounded-lg border border-surface-border bg-surface-subtle px-3 py-2 font-mono text-xs text-green-400 placeholder-slate-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-colors resize-y"
          aria-describedby={error ? "assess-error" : undefined}
          spellCheck={false}
        />
      </div>

      {/* Error */}
      {error && (
        <div
          id="assess-error"
          role="alert"
          className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400"
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          id="assess-submit-btn"
          onClick={() => {
            if (!jsonInput.trim()) {
              setError("Please paste assessment JSON or upload a file.");
              return;
            }
            parseAndNavigate(jsonInput);
          }}
          className="btn-primary"
        >
          View results →
        </button>
        <button
          id="assess-demo-btn"
          onClick={handleLoadDemo}
          className="btn-secondary"
        >
          Load demo result
        </button>
      </div>

      {/* CLI hint */}
      <div className="glass-card p-4 text-xs text-slate-500 space-y-2">
        <p className="font-medium text-slate-400">Generate a result with:</p>
        <code className="block text-green-400 bg-surface-muted rounded p-2 leading-relaxed">
          compliance-assess run \<br />
          {"  "}--profile saas-canada-b2c.yaml \<br />
          {"  "}--target ./src \<br />
          {"  "}--format json \<br />
          {"  "}--output result.json
        </code>
      </div>
    </div>
  );
}
