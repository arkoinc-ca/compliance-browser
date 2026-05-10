// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Compliance Browser — Open-Source Regulation Catalog",
  description:
    "Browse privacy and AI compliance regulations for Canada, EU, and US. Compose custom profiles and assess your codebase against OSCAL-structured controls.",
};

const features = [
  {
    icon: "📋",
    title: "Regulation Catalog",
    description:
      "Browse 11 regulations across Canada, EU, and US — GDPR, PIPEDA, CASL, Quebec Law 25, CCPA/CPRA, Colorado AI Act, and more.",
    href: "/catalog",
    linkLabel: "Browse catalog",
    id: "feature-catalog",
  },
  {
    icon: "⚙️",
    title: "Profile Composer",
    description:
      "Select regulations, regions, and use-cases to build a compliance profile. Download as YAML for use with compliance-assess.",
    href: "/compose",
    linkLabel: "Compose profile",
    id: "feature-compose",
  },
  {
    icon: "🔍",
    title: "Assessment Runner",
    description:
      "Upload your codebase or connect a GitHub repo. Run compliance-assess and view structured OSCAL findings.",
    href: "/assess",
    linkLabel: "Run assessment",
    id: "feature-assess",
  },
  {
    icon: "📊",
    title: "Results Viewer",
    description:
      "Sort findings by severity or jurisdiction. Export reports as PDF, CSV, or Markdown — no third-party JS libraries required.",
    href: "/results",
    linkLabel: "View results",
    id: "feature-results",
  },
];

const stats = [
  { value: "11", label: "Regulations" },
  { value: "8", label: "Jurisdictions" },
  { value: "100+", label: "Controls" },
  { value: "AGPL", label: "Open Source" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section
        className="relative overflow-hidden bg-animated-gradient px-4 py-20 sm:py-28"
        aria-labelledby="hero-heading"
      >
        {/* Background glow */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="h-96 w-96 rounded-full bg-brand-600/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-600/30 bg-brand-600/10 px-4 py-1.5 text-sm text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulse-slow" aria-hidden="true" />
            Open-source · AGPL-3.0 · v0.3
          </div>

          <h1
            id="hero-heading"
            className="mb-5 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Compliance{" "}
            <span className="gradient-text">at your fingertips</span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-400 leading-relaxed">
            Browse privacy and AI regulations, compose profiles, and assess your
            codebase — all in one open-source tool. Built for Canadian, EU, and
            US compliance teams.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/catalog"
              id="hero-cta-catalog"
              className="btn-primary text-base px-6 py-2.5"
            >
              Browse Catalog
            </Link>
            <Link
              href="/compose"
              id="hero-cta-compose"
              className="btn-secondary text-base px-6 py-2.5"
            >
              Compose Profile
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section
        className="border-y border-surface-border bg-surface-subtle/30 px-4 py-8"
        aria-label="Project statistics"
      >
        <div className="mx-auto max-w-4xl">
          <ul
            className="grid grid-cols-2 gap-4 sm:grid-cols-4"
            role="list"
            aria-label="Key statistics"
          >
            {stats.map((stat) => (
              <li key={stat.label} className="text-center">
                <div className="text-3xl font-bold gradient-text">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section
        className="page-container"
        aria-labelledby="features-heading"
      >
        <h2
          id="features-heading"
          className="section-heading mb-2 text-center"
        >
          Everything you need
        </h2>
        <p className="mb-10 text-center text-slate-500">
          From regulation discovery to actionable findings — in one static,
          privacy-respecting app.
        </p>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.id}
              className="glass-card flex flex-col gap-4 p-5 transition-all hover:border-brand-600/30 hover:shadow-lg hover:shadow-brand-950/30 animate-slide-up"
            >
              <div className="text-3xl" aria-hidden="true">
                {f.icon}
              </div>
              <div>
                <h3 className="font-semibold text-white">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                  {f.description}
                </p>
              </div>
              <div className="mt-auto">
                <Link
                  href={f.href}
                  id={f.id}
                  className="text-sm font-medium text-brand-400 hover:text-brand-300 transition-colors link-underline"
                >
                  {f.linkLabel} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* OSCAL callout */}
      <section
        className="px-4 py-12"
        aria-labelledby="oscal-heading"
      >
        <div className="mx-auto max-w-3xl glass-card glow-brand p-8 text-center">
          <div className="mb-3 text-4xl" aria-hidden="true">🏛️</div>
          <h2
            id="oscal-heading"
            className="text-xl font-bold text-white"
          >
            Built on OSCAL
          </h2>
          <p className="mt-3 text-slate-400 text-sm leading-relaxed">
            All regulations and profiles are structured using NIST&apos;s{" "}
            <abbr title="Open Security Controls Assessment Language">OSCAL</abbr>{" "}
            1.0.2 schema — ensuring machine-readable, interoperable compliance
            artifacts that integrate with your existing GRC toolchain.
          </p>
          <Link
            href="/about"
            id="home-about-link"
            className="mt-5 inline-flex btn-secondary text-sm"
          >
            Learn more
          </Link>
        </div>
      </section>
    </>
  );
}
