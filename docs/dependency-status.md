<!-- written-by: engineer | model: claude-sonnet-4-6 -->
# Dependency Status

## Known Vulnerable Transitives

**postcss < 8.5.10** (2 moderate advisories) — This vulnerability exists inside
Next.js internals as a transitive dependency. The `compliance-browser` project
directly pins `postcss@^8.4.49` in `devDependencies`, but Next.js bundles its
own postcss copy at a lower version. A fix requires a Next.js patch release that
bumps their internal postcss pin. No action is needed from this repo; Dependabot
will surface the advisory and the fix will arrive when Next.js publishes the
corrected version. Track progress at:
https://github.com/advisories (search postcss) and the Next.js changelog.

<!-- TODO(W3): postcss <8.5.10 inside next internals; bumps when Next.js patches -->
