// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * B-M8 (c) / B-M4 — AssessClient rejects malformed JSON inputs.
 *
 * Load-bearing: fails when the shape-check guard in parseAndNavigate is
 * removed or weakened, allowing malformed data into sessionStorage and
 * causing a runtime crash on /results.
 */

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

// Mock next/navigation before importing AssessClient
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

import { AssessClient } from "@/app/assess/AssessClient";

describe("AssessClient — JSON shape validation (B-M4)", () => {
  it("shows an error when submitted JSON is missing required fields", async () => {
    render(<AssessClient />);

    const textarea = screen.getByRole("textbox", {
      name: /paste assessment result json/i,
    });
    const submitBtn = screen.getByRole("button", { name: /view results/i });

    // Missing uuid, title, generatedAt, summary — only has findings
    fireEvent.change(textarea, {
      target: { value: '{"findings":[]}' },
    });
    fireEvent.click(submitBtn);

    const alert = await screen.findByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toMatch(/invalid assessment result/i);
  });

  it("shows an error when findings is not an array", async () => {
    render(<AssessClient />);

    const textarea = screen.getByRole("textbox", {
      name: /paste assessment result json/i,
    });
    const submitBtn = screen.getByRole("button", { name: /view results/i });

    fireEvent.change(textarea, {
      target: {
        value: JSON.stringify({
          uuid: "x",
          title: "t",
          generatedAt: "2026-01-01",
          findings: "not-an-array",
          summary: {},
        }),
      },
    });
    fireEvent.click(submitBtn);

    const alert = await screen.findByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert.textContent).toMatch(/invalid assessment result/i);
  });
});
