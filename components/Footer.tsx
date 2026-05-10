// SPDX-License-Identifier: AGPL-3.0-or-later
import { SourceLink } from "./SourceLink";

export function Footer() {
  return (
    <footer
      className="border-t border-surface-border bg-surface"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} Arkoinc. Compliance Browser is
              licensed under the{" "}
              <a
                href="https://www.gnu.org/licenses/agpl-3.0.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 underline transition-colors"
              >
                GNU AGPL v3.0
              </a>
              .
            </p>
            <p className="text-xs text-slate-600">
              This tool provides informational guidance only and does not
              constitute legal advice.
            </p>
          </div>

          {/* AGPL §13 — source link: non-negotiable */}
          <SourceLink />
        </div>
      </div>
    </footer>
  );
}
