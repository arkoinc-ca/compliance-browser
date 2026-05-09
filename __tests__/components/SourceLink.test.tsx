/**
 * Tests for SourceLink component — AGPL §13 gate (P3-G06).
 * RED: written before the component was implemented.
 */

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SourceLink } from "@/components/SourceLink";

describe("SourceLink (AGPL §13 gate)", () => {
  it("renders a visible link to the GitHub source repository", () => {
    render(<SourceLink />);
    const link = screen.getByRole("link");
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute(
      "href",
      "https://github.com/arkoinc-ca/compliance-browser"
    );
  });

  it("link text mentions the GitHub repository", () => {
    render(<SourceLink />);
    const link = screen.getByRole("link");
    expect(link.textContent).toContain("github.com/arkoinc-ca/compliance-browser");
  });

  it("link is not hidden by aria-hidden", () => {
    render(<SourceLink />);
    const link = screen.getByRole("link");
    expect(link).not.toHaveAttribute("aria-hidden", "true");
  });

  it("container has agpl-source-link id (for CI verification)", () => {
    const { container } = render(<SourceLink />);
    expect(container.querySelector("#agpl-source-link")).not.toBeNull();
  });
});
