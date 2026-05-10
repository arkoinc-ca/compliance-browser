// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * V-D-4 — `validateCatalogEntry` negative path.
 *
 * Load-bearing: B-M9 added the validator to fail the build on malformed
 * catalog.json. The W2-D test only covers happy path. This locks in the
 * throw-with-descriptive-error behavior so a future regression that swaps
 * `throw` for `console.warn` would fail the suite.
 */

import { validateCatalogEntry } from "@/app/catalog/[jurisdiction]/page";

const BASE_VALID_ENTRY = {
  id: "gdpr",
  shortCode: "GDPR",
  title: "General Data Protection Regulation",
  jurisdiction: "EU",
  jurisdictionLabel: "European Union",
  effectiveDate: "2018-05-25",
  sourceUrl: "https://eur-lex.europa.eu/eli/reg/2016/679/oj",
  description: "EU GDPR",
  severitySummary: { high: 0, medium: 0, low: 0 },
  tags: ["privacy"],
};

describe("validateCatalogEntry — B-M9 negative path", () => {
  it("returns the entry unchanged when valid", () => {
    expect(validateCatalogEntry(BASE_VALID_ENTRY, 0)).toBe(BASE_VALID_ENTRY);
  });

  it("throws when entry is null", () => {
    expect(() => validateCatalogEntry(null, 0)).toThrow(/is not an object/);
  });

  it("throws when entry is not an object", () => {
    expect(() => validateCatalogEntry("not-an-object", 0)).toThrow(
      /is not an object/
    );
  });

  it("throws with field name when required string field is missing", () => {
    const broken = { ...BASE_VALID_ENTRY, id: undefined };
    expect(() => validateCatalogEntry(broken, 3)).toThrow(
      /\[3\].*field 'id' must be a string/
    );
  });

  it("throws with field name when required string field has wrong type", () => {
    const broken = { ...BASE_VALID_ENTRY, jurisdiction: 42 };
    expect(() => validateCatalogEntry(broken, 7)).toThrow(
      /\[7\].*field 'jurisdiction' must be a string/
    );
  });

  it("throws when severitySummary is not an object", () => {
    const broken = { ...BASE_VALID_ENTRY, severitySummary: "high" };
    expect(() => validateCatalogEntry(broken, 0)).toThrow(
      /'severitySummary' must be an object/
    );
  });

  it("throws when tags is not an array", () => {
    const broken = { ...BASE_VALID_ENTRY, tags: "privacy" };
    expect(() => validateCatalogEntry(broken, 0)).toThrow(
      /'tags' must be an array/
    );
  });
});
