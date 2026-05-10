// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * SourceLink — AGPL §13 required component.
 *
 * NON-NEGOTIABLE: This component MUST be visible on every page.
 * Do NOT hide, conditionally render, or suppress this component.
 * See CLAUDE.md for the AGPL §13 obligation.
 */
export function SourceLink() {
  return (
    <div
      id="agpl-source-link"
      className="flex items-center gap-2 text-xs text-slate-400"
      aria-label="AGPL source code link"
    >
      <span className="opacity-60">Source:</span>
      <a
        href="https://github.com/arkoinc-ca/compliance-browser"
        target="_blank"
        rel="noopener noreferrer"
        className="text-brand-400 hover:text-brand-300 underline underline-offset-2 transition-colors"
      >
        github.com/arkoinc-ca/compliance-browser
      </a>
      <span className="opacity-40">(AGPL-3.0)</span>
    </div>
  );
}
