// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * B-M8 (a) — Footer must render the AGPL §13 source link.
 *
 * Load-bearing: fails when Footer loses its <SourceLink /> import or
 * when the link href changes, either of which breaks the AGPL §13 obligation.
 * Distinct from SourceLink.test.tsx which tests the sub-component in isolation —
 * this test verifies the Footer wires SourceLink into its rendered output.
 */

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Footer } from "@/components/Footer";

describe("Footer — AGPL §13 source link", () => {
  it("renders the GitHub source link with the correct href", () => {
    render(<Footer />);
    const link = screen.getByRole("link", {
      name: /github\.com\/arkoinc-ca\/compliance-browser/i,
    });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/arkoinc-ca/compliance-browser"
    );
  });
});
