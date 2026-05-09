import type { Metadata } from "next";
import { CatalogClient } from "./CatalogClient";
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
          <a href="/compose" className="text-brand-400 hover:text-brand-300 underline transition-colors">
            compliance profile
          </a>
          .
        </p>
      </div>

      <CatalogClient regulations={regulations} />
    </div>
  );
}
