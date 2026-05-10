// SPDX-License-Identifier: AGPL-3.0-or-later
"use client";

import { type ReactNode, useState, useMemo } from "react";
import { RegulationCard } from "@/components/RegulationCard";
import type { Regulation } from "@/lib/types";

interface CatalogClientProps {
  /** All regulations — passed from the server component for client-side filtering. */
  regulations: Regulation[];
  /**
   * When true the server has already rendered the full card list inside
   * `data-catalog-server-list`. The client hides that list and takes over
   * rendering once a filter is active so that JS-disabled users still see
   * all cards from the server-rendered HTML.
   */
  hasServerList?: boolean;
  /**
   * Server-rendered card list slot (the `data-catalog-server-list` div from
   * page.tsx). Rendered as children so React Server Components can pass it in
   * without making this component async.
   */
  children?: ReactNode;
}

const JURISDICTION_GROUPS = [
  { key: "all", label: "All" },
  { key: "CA", label: "Canada" },
  { key: "EU", label: "European Union" },
  { key: "US", label: "United States" },
];

// Map tiles – each represents one jurisdiction region.
const MAP_TILES = [
  {
    key: "CA",
    label: "Canada",
    flag: "🇨🇦",
    color: "from-red-900/40 to-red-800/20 border-red-700/30 hover:border-red-500/60",
    activeColor: "from-red-700/60 to-red-600/40 border-red-400",
  },
  {
    key: "EU",
    label: "European Union",
    flag: "🇪🇺",
    color: "from-blue-900/40 to-blue-800/20 border-blue-700/30 hover:border-blue-500/60",
    activeColor: "from-blue-700/60 to-blue-600/40 border-blue-400",
  },
  {
    key: "US",
    label: "United States",
    flag: "🇺🇸",
    color: "from-indigo-900/40 to-indigo-800/20 border-indigo-700/30 hover:border-indigo-500/60",
    activeColor: "from-indigo-700/60 to-indigo-600/40 border-indigo-400",
  },
  {
    key: "OTHER",
    label: "Other",
    flag: "🌐",
    color: "from-slate-800/40 to-slate-700/20 border-slate-600/30 hover:border-slate-400/60",
    activeColor: "from-slate-600/60 to-slate-500/40 border-slate-400",
  },
] as const;

type ViewMode = "list" | "map";

export function CatalogClient({
  regulations,
  hasServerList = false,
  children,
}: CatalogClientProps) {
  const [search, setSearch] = useState("");
  const [jurisdiction, setJurisdiction] = useState("all");
  const [hideProposed, setHideProposed] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  // True when the user has applied any filter — at that point we hide the
  // server-rendered list and show the client-filtered one instead.
  const isFiltering =
    search !== "" || jurisdiction !== "all" || hideProposed || viewMode === "map";

  const filtered = useMemo(() => {
    return regulations.filter((r) => {
      if (hideProposed && r.isPlaceholder) return false;
      if (
        jurisdiction !== "all" &&
        !r.jurisdiction.startsWith(jurisdiction)
      )
        return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.shortCode.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some((t) => t.includes(q))
        );
      }
      return true;
    });
  }, [regulations, search, jurisdiction, hideProposed]);

  // Count regulations per map-tile jurisdiction key.
  const mapCounts = useMemo(() => {
    const counts: Record<string, number> = { CA: 0, EU: 0, US: 0, OTHER: 0 };
    for (const r of regulations) {
      if (r.jurisdiction.startsWith("CA")) counts["CA"]!++;
      else if (r.jurisdiction.startsWith("EU")) counts["EU"]!++;
      else if (r.jurisdiction.startsWith("US")) counts["US"]!++;
      else counts["OTHER"]!++;
    }
    return counts;
  }, [regulations]);

  function handleMapTileClick(tileKey: string) {
    if (tileKey === "OTHER") {
      // OTHER maps to "all" with no standard prefix — just show all for now.
      setJurisdiction("all");
    } else {
      setJurisdiction(tileKey);
    }
    setViewMode("list");
  }

  return (
    <div>
      {/* Filter bar */}
      <div
        className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        aria-label="Catalog filters"
      >
        {/* Search */}
        <div className="relative max-w-sm w-full">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            id="catalog-search"
            type="search"
            placeholder="Search regulations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-surface-border bg-surface-subtle pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-colors"
            aria-label="Search regulations"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* View mode toggle */}
          <div
            className="flex rounded-lg border border-surface-border bg-surface-subtle p-1 gap-1"
            role="group"
            aria-label="View mode"
          >
            {(["list", "map"] as const).map((vm) => (
              <button
                key={vm}
                id={`catalog-view-${vm}`}
                onClick={() => setViewMode(vm)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                  viewMode === vm
                    ? "bg-brand-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
                aria-pressed={viewMode === vm}
              >
                {vm === "list" ? "⊞ List" : "🗺 Map"}
              </button>
            ))}
          </div>

          {/* Jurisdiction tabs (list view only) */}
          {viewMode === "list" && (
            <div
              className="flex rounded-lg border border-surface-border bg-surface-subtle p-1 gap-1"
              role="group"
              aria-label="Filter by jurisdiction"
            >
              {JURISDICTION_GROUPS.map((g) => (
                <button
                  key={g.key}
                  id={`filter-jurisdiction-${g.key}`}
                  onClick={() => setJurisdiction(g.key)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    jurisdiction === g.key
                      ? "bg-brand-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                  aria-pressed={jurisdiction === g.key}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}

          {/* Hide proposed toggle */}
          <label
            className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer"
            htmlFor="filter-hide-proposed"
          >
            <input
              id="filter-hide-proposed"
              type="checkbox"
              checked={hideProposed}
              onChange={(e) => setHideProposed(e.target.checked)}
              className="rounded border-surface-border bg-surface-subtle text-brand-500 focus:ring-brand-500"
            />
            Hide proposed
          </label>
        </div>
      </div>

      {/* MAP VIEW */}
      {viewMode === "map" && (
        <div
          id="catalog-map"
          aria-label="Jurisdiction map"
          className="mb-8"
        >
          <p className="text-xs text-slate-500 mb-4">
            Click a region to filter regulations by jurisdiction.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {MAP_TILES.map((tile) => {
              const count = mapCounts[tile.key] ?? 0;
              const isActive =
                tile.key !== "OTHER" && jurisdiction === tile.key;
              return (
                <button
                  key={tile.key}
                  id={`catalog-map-tile-${tile.key.toLowerCase()}`}
                  onClick={() => handleMapTileClick(tile.key)}
                  aria-pressed={isActive}
                  className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border bg-gradient-to-br p-6 text-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 ${
                    isActive ? tile.activeColor : tile.color
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {tile.flag}
                  </span>
                  <span className="text-sm font-semibold text-white leading-tight">
                    {tile.label}
                  </span>
                  <span className="mt-1 rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
                    {count} regulation{count !== 1 ? "s" : ""}
                  </span>
                  {isActive && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === "list" && (
        <>
          {/* Results count — only shown when actively filtering */}
          {isFiltering && (
            <p className="mb-5 text-sm text-slate-500" aria-live="polite">
              {filtered.length === regulations.length
                ? `${regulations.length} regulations`
                : `${filtered.length} of ${regulations.length} regulations`}
            </p>
          )}

          {/*
           * Server-rendered list (from page.tsx) is hidden via CSS when the
           * user is actively filtering so the client-rendered filtered list
           * takes over. JS-disabled users always see the server list.
           */}
          {hasServerList && (
            <style>{`[data-catalog-server-list]{display:${isFiltering ? "none" : "contents"}}`}</style>
          )}

          {/* Server-rendered slot — the `data-catalog-server-list` grid from page.tsx */}
          {children}

          {/* Client-rendered filtered grid — only shown when filtering is active */}
          {isFiltering && (
            <>
              {filtered.length > 0 ? (
                <div
                  className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
                  id="catalog-grid"
                  aria-label="Regulation cards"
                >
                  {filtered.map((r) => (
                    <RegulationCard key={r.id} regulation={r} />
                  ))}
                </div>
              ) : (
                <div
                  className="rounded-xl border border-dashed border-surface-border p-12 text-center"
                  role="status"
                  aria-label="No results"
                >
                  <p className="text-2xl mb-2" aria-hidden="true">
                    🔍
                  </p>
                  <p className="text-slate-500 text-sm">
                    No regulations match your filters. Try a different search
                    term.
                  </p>
                  <button
                    onClick={() => {
                      setSearch("");
                      setJurisdiction("all");
                      setHideProposed(false);
                    }}
                    id="catalog-clear-filters"
                    className="mt-4 btn-secondary text-xs"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

