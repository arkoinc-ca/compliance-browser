/**
 * B-H1 regression: catalog list must be present in the static HTML
 * produced by `npm run build` (out/catalog/index.html).
 *
 * Load-bearing: this test fails exactly when the catalog list is rendered
 * exclusively in a "use client" component and the static output is empty.
 * JS-disabled users and search-engine crawlers would see a blank catalog.
 *
 * Prerequisite: run `npm run build` before `npm test` so out/ exists.
 * In CI this is satisfied by the build step that precedes the test step.
 */

import { readFileSync, existsSync } from "fs";
import { join } from "path";

const CATALOG_HTML = join(__dirname, "..", "out", "catalog", "index.html");

// Regulation IDs / shortcodes that must appear in the built HTML.
// We use PIPEDA as the canonical sentinel because it is the first Canadian
// federal privacy regulation and appears in every non-filtered catalog view.
const REQUIRED_CONTENT = ["PIPEDA", "GDPR"];

describe("B-H1 — catalog server-rendered HTML", () => {
  let html: string;

  beforeAll(() => {
    if (!existsSync(CATALOG_HTML)) {
      throw new Error(
        `Built catalog HTML not found at ${CATALOG_HTML}. ` +
          "Run `npm run build` before running tests."
      );
    }
    html = readFileSync(CATALOG_HTML, "utf-8");
  });

  it.each(REQUIRED_CONTENT)(
    'contains "%s" in the static HTML (server-rendered)',
    (term) => {
      expect(html).toContain(term);
    }
  );
});
