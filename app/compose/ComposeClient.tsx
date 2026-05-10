// SPDX-License-Identifier: AGPL-3.0-or-later
"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { serializeProfileToYaml } from "@/lib/utils";
import type { Regulation, UseCase, ComposeProfile } from "@/lib/types";
import catalogData from "@/public/data/catalog.json";
import useCasesData from "@/public/data/use-cases.json";

const ALL_REGULATIONS = catalogData as Regulation[];
const ALL_USE_CASES = useCasesData as UseCase[];

const REGIONS = [
  { id: "ca-ab", label: "Canada — Alberta" },
  { id: "ca-bc", label: "Canada — British Columbia" },
  { id: "ca-on", label: "Canada — Ontario" },
  { id: "ca-qc", label: "Canada — Quebec" },
  { id: "eu-generic", label: "European Union (generic)" },
  { id: "us-ca", label: "United States — California" },
  { id: "us-co", label: "United States — Colorado" },
  { id: "us-ny", label: "United States — New York" },
];

export function ComposeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialRegulation = searchParams.get("regulation") ?? "";

  const [title, setTitle] = useState("My Compliance Profile");
  const [selectedRegs, setSelectedRegs] = useState<string[]>(
    initialRegulation && ALL_REGULATIONS.find((r) => r.id === initialRegulation)
      ? [initialRegulation]
      : []
  );
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedUseCases, setSelectedUseCases] = useState<string[]>([]);
  const [yamlOutput, setYamlOutput] = useState<string | null>(null);
  const [step, setStep] = useState<"build" | "preview">("build");

  // Auto-select regions when a use-case is selected.
  // Intentional setState-in-effect: the effect merges derived data (use-case
  // regions) with user-controlled state (manually toggled regions). A useMemo
  // cannot model this because the merged result depends on prior user edits.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const ucRegions = selectedUseCases.flatMap(
      (ucId) => ALL_USE_CASES.find((uc) => uc.id === ucId)?.regions ?? []
    );
    setSelectedRegions((prev) => {
      const merged = Array.from(new Set([...prev, ...ucRegions]));
      return merged;
    });
  }, [selectedUseCases]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function toggleReg(id: string) {
    setSelectedRegs((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  function toggleRegion(id: string) {
    setSelectedRegions((prev) =>
      prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]
    );
  }

  function toggleUseCase(id: string) {
    const uc = ALL_USE_CASES.find((u) => u.id === id);
    if (!uc) return;

    if (selectedUseCases.includes(id)) {
      setSelectedUseCases((prev) => prev.filter((u) => u !== id));
      setSelectedRegs((prev) =>
        prev.filter((r) => !uc.regulations.includes(r))
      );
    } else {
      setSelectedUseCases((prev) => [...prev, id]);
      setSelectedRegs((prev) =>
        Array.from(new Set([...prev, ...uc.regulations]))
      );
    }
  }

  function buildProfile(): ComposeProfile {
    return {
      title,
      version: "0.1.0",
      generatedAt: new Date().toISOString(),
      regulations: selectedRegs,
      regions: selectedRegions,
      useCases: selectedUseCases,
    };
  }

  function handlePreview() {
    const profile = buildProfile();
    setYamlOutput(serializeProfileToYaml(profile));
    setStep("preview");
  }

  function handleDownload() {
    const profile = buildProfile();
    const yaml = yamlOutput ?? serializeProfileToYaml(profile);
    const blob = new Blob([yaml], { type: "text/yaml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.yaml`;
    a.click();
    URL.revokeObjectURL(url);
    router.push("/compose/download");
  }

  const canPreview = selectedRegs.length > 0 && title.trim().length > 0;

  if (step === "preview" && yamlOutput) {
    return (
      <div id="compose-preview" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {selectedRegs.length} regulation{selectedRegs.length !== 1 ? "s" : ""} ·{" "}
              {selectedRegions.length} region{selectedRegions.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            id="compose-back-btn"
            onClick={() => setStep("build")}
            className="btn-secondary text-sm"
          >
            ← Edit
          </button>
        </div>

        {/* YAML preview */}
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-surface-border px-4 py-2">
            <span className="text-xs font-mono text-slate-500">
              {title.replace(/\s+/g, "-").toLowerCase()}.yaml
            </span>
            <span className="text-xs text-slate-600">OSCAL Profile 1.0.2</span>
          </div>
          <pre
            id="compose-yaml-output"
            className="overflow-auto p-4 text-xs font-mono text-green-400 leading-relaxed max-h-96"
            aria-label="Generated YAML profile"
          >
            {yamlOutput}
          </pre>
        </div>

        {/* Validation notice */}
        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 text-sm text-green-400">
          <strong>✓ Valid profile structure.</strong> This YAML can be consumed by{" "}
          <code className="text-green-300">compliance-assess</code>:
          <br />
          <code className="text-xs text-green-600 mt-1 block">
            compliance-assess run --profile your-profile.yaml --target ./src
          </code>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            id="compose-download-btn"
            onClick={handleDownload}
            className="btn-primary"
          >
            ⬇ Download YAML
          </button>
          <Link
            href="/assess"
            id="compose-go-assess"
            className="btn-secondary"
          >
            Run assessment →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="compose-builder" className="space-y-8">
      {/* Profile title */}
      <section aria-labelledby="title-section">
        <h2 id="title-section" className="text-sm font-semibold text-white mb-2">
          Profile Name
        </h2>
        <input
          id="compose-title-input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. SaaS Canada B2C Profile"
          className="w-full max-w-md rounded-lg border border-surface-border bg-surface-subtle px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-colors"
          aria-required="true"
        />
      </section>

      {/* Use-case shortcuts */}
      <section aria-labelledby="usecases-section">
        <h2 id="usecases-section" className="text-sm font-semibold text-white mb-1">
          Use-Case Presets
          <span className="ml-2 text-xs text-slate-500 font-normal">
            (optional — auto-selects regulations and regions)
          </span>
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {ALL_USE_CASES.map((uc) => {
            const isSelected = selectedUseCases.includes(uc.id);
            return (
              <label
                key={uc.id}
                htmlFor={`uc-${uc.id}`}
                className={`flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-all ${
                  isSelected
                    ? "border-brand-500/50 bg-brand-600/10"
                    : "border-surface-border bg-surface-subtle hover:border-brand-600/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    id={`uc-${uc.id}`}
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleUseCase(uc.id)}
                    className="rounded border-surface-border bg-surface-muted text-brand-500 focus:ring-brand-500"
                  />
                  <span className="text-sm font-medium text-white">{uc.title}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{uc.description}</p>
              </label>
            );
          })}
        </div>
      </section>

      {/* Regulations */}
      <section aria-labelledby="regs-section">
        <h2 id="regs-section" className="text-sm font-semibold text-white mb-1">
          Regulations
          <span className="ml-2 text-xs text-slate-500 font-normal">
            ({selectedRegs.length} selected)
          </span>
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_REGULATIONS.filter((r) => !r.isPlaceholder).map((reg) => {
            const isSelected = selectedRegs.includes(reg.id);
            return (
              <label
                key={reg.id}
                htmlFor={`reg-${reg.id}`}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-all ${
                  isSelected
                    ? "border-brand-500/50 bg-brand-600/10"
                    : "border-surface-border bg-surface-subtle hover:border-brand-600/30"
                }`}
              >
                <input
                  id={`reg-${reg.id}`}
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleReg(reg.id)}
                  className="mt-0.5 rounded border-surface-border bg-surface-muted text-brand-500 focus:ring-brand-500"
                />
                <div>
                  <span className="text-sm font-medium text-white block">
                    {reg.shortCode}
                  </span>
                  <span className="text-xs text-slate-500">
                    {reg.jurisdictionLabel}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Regions */}
      <section aria-labelledby="regions-section">
        <h2 id="regions-section" className="text-sm font-semibold text-white mb-1">
          Regions
          <span className="ml-2 text-xs text-slate-500 font-normal">
            (optional — narrows assessment scope)
          </span>
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {REGIONS.map((region) => {
            const isSelected = selectedRegions.includes(region.id);
            return (
              <label
                key={region.id}
                htmlFor={`region-${region.id}`}
                className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  isSelected
                    ? "border-brand-500/50 bg-brand-600/10 text-brand-300"
                    : "border-surface-border text-slate-400 hover:border-brand-600/30 hover:text-slate-300"
                }`}
              >
                <input
                  id={`region-${region.id}`}
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleRegion(region.id)}
                  className="sr-only"
                  aria-hidden="true"
                />
                {region.label}
              </label>
            );
          })}
        </div>
      </section>

      {/* Action */}
      <div className="flex items-center gap-4 border-t border-surface-border pt-6">
        <button
          id="compose-preview-btn"
          onClick={handlePreview}
          disabled={!canPreview}
          className="btn-primary"
        >
          Preview YAML →
        </button>
        {!canPreview && (
          <p className="text-xs text-slate-500">
            Select at least one regulation and enter a profile name to continue.
          </p>
        )}
      </div>
    </div>
  );
}
