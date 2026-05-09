/**
 * Tests for RegulationCard component.
 */

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { RegulationCard } from "@/components/RegulationCard";
import type { Regulation } from "@/lib/types";

jest.mock("next/link", () => {
  const MockLink = ({
    children,
    href,
  }: {
    children: React.ReactNode;
    href: string;
  }) => <a href={href}>{children}</a>;
  MockLink.displayName = "MockLink";
  return MockLink;
});

const mockRegulation: Regulation = {
  id: "casl",
  shortCode: "CASL",
  title: "Canada's Anti-Spam Legislation",
  jurisdiction: "CA",
  jurisdictionLabel: "Canada (Federal)",
  effectiveDate: "2014-07-01",
  sourceUrl: "https://laws-lois.justice.gc.ca/eng/acts/E-1.6/",
  description: "Canada's law governing commercial electronic messages.",
  controlCount: 6,
  severitySummary: { high: 3, medium: 2, low: 1 },
  tags: ["anti-spam", "email", "canada"],
  regions: ["ca-ab"],
};

describe("RegulationCard", () => {
  it("displays the regulation short code in heading", () => {
    render(<RegulationCard regulation={mockRegulation} />);
    // CASL appears in both the badge and heading; use heading role to be specific
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent("CASL");
  });

  it("displays the jurisdiction label", () => {
    render(<RegulationCard regulation={mockRegulation} />);
    expect(screen.getByText(/Canada \(Federal\)/)).toBeInTheDocument();
  });

  it("displays the description", () => {
    render(<RegulationCard regulation={mockRegulation} />);
    expect(
      screen.getByText(/Canada's law governing commercial electronic messages/)
    ).toBeInTheDocument();
  });

  it("shows severity breakdown", () => {
    const { container } = render(<RegulationCard regulation={mockRegulation} />);
    // Severity spans are rendered with count and label in separate text nodes
    const text = container.textContent ?? "";
    expect(text).toContain("3");
    expect(text).toContain("high");
    expect(text).toContain("2");
    expect(text).toContain("medium");
    expect(text).toContain("1");
    expect(text).toContain("low");
  });

  it("links to the regulation detail page", () => {
    render(<RegulationCard regulation={mockRegulation} />);
    const link = screen.getByRole("link", { name: /View details/i });
    expect(link).toHaveAttribute("href", "/catalog/casl");
  });

  it("shows 'Proposed' badge for placeholder regulations", () => {
    render(
      <RegulationCard regulation={{ ...mockRegulation, isPlaceholder: true }} />
    );
    expect(screen.getByText("Proposed")).toBeInTheDocument();
  });

  it("does not show severity breakdown for placeholder regulations", () => {
    const { container } = render(
      <RegulationCard regulation={{ ...mockRegulation, isPlaceholder: true }} />
    );
    // The total controls text should not be present
    expect(screen.queryByText(/controls/)).not.toBeInTheDocument();
  });
});
