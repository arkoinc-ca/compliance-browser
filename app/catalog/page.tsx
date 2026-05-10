// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import { CatalogClient } from "./CatalogClient";
import { RegulationCard } from "@/components/RegulationCard";
import type { Regulation } from "@/lib/types";
import catalogData from "@/public/data/catalog.json";

export const metadata: Metadata = {
  title: "Regulation Catalog",
  description:
    "Browse 11 privacy and AI compliance regulations across Canada, EU, and US — GDPR, PIPEDA, CASL, Quebec Law 25, CCPA/CPRA, Colorado AI Act, and more.",
};

export default function CatalogPage() {
  const regulations = catalogData as Regulation[];

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-heading mb-2">Regulation Catalog</h1>
        <p className="text-slate-400 max-w-2xl">
          Browse privacy and AI compliance regulations structured in{" "}
          <abbr title="Open Security Controls Assessment Language">OSCAL</abbr>{" "}
          1.0.2 format. Select regulations to include in your{" "}
          <a
            href="/compose"
            className="text-brand-400 hover:text-brand-300 underline transition-colors"
          >
            compliance profile
          </a>
          .
        </p>
      </div>

      {/*
       * B-H1: pass the full regulations array to the client wrapper so it can
       * perform client-side filtering. The server-rendered card list below
       * (`data-catalog-server-list`) is the no-JS fallback — visible by default
       * and hidden by CatalogClient via an injected <style> tag only when the
       * user activates a filter.
       */}
      <CatalogClient regulations={regulations} hasServerList>
        {/* Server-rendered default list — visible without JavaScript */}
        <div
          data-catalog-server-list
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Regulation cards"
        >
          {regulations.map((r) => (
            <RegulationCard key={r.id} regulation={r} />
          ))}
        </div>
      </CatalogClient>
    </div>
  );
}
