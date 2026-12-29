import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RequestForm } from "@/components/request-form";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(cleanup);

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("What do you need done?"), "Fix a leaking sink");
  await user.selectOptions(screen.getByLabelText("Category"), "Plumbing");
  await user.type(screen.getByLabelText("Budget (AED)"), "1,500");
  await user.selectOptions(screen.getByLabelText("City"), "Dubai");
  await user.click(screen.getByRole("button", { name: "Add request" }));
}

it("shows a message on every empty field and does not call the API", async () => {
  render(<RequestForm onCreated={vi.fn()} />);

  await userEvent.click(screen.getByRole("button", { name: "Add request" }));

  expect(screen.getByText("Title must be at least 5 characters.")).toBeTruthy();
  expect(screen.getByText("Choose a category from the list.")).toBeTruthy();
  expect(screen.getByText("Enter your budget in AED.")).toBeTruthy();
  expect(screen.getByText("Choose a city from the list.")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("What do you need done?"));
  expect(fetchMock).not.toHaveBeenCalled();
});

it("sends the request and confirms it was added", async () => {
  const saved = { id: 1, title: "Fix a leaking sink", category: "Plumbing", quoteCount: 0 };
  fetchMock.mockResolvedValue(Response.json(saved, { status: 201 }));
  const onCreated = vi.fn();
  render(<RequestForm onCreated={onCreated} />);

  await fillAndSubmit();

  expect(await screen.findByText('"Fix a leaking sink" was added.')).toBeTruthy();
  expect(onCreated).toHaveBeenCalledWith(saved);
  expect(JSON.parse(fetchMock.mock.calls[0]![1]!.body as string)).toEqual({
    title: "Fix a leaking sink",
    category: "Plumbing",
    budgetAed: 1500,
    city: "Dubai",
  });
});

it("keeps what the user typed when the server can't be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
  render(<RequestForm onCreated={vi.fn()} />);

  await fillAndSubmit();

  expect((await screen.findByRole("alert")).textContent).toContain("We can't reach the server.");
  expect(screen.getByLabelText<HTMLInputElement>("What do you need done?").value).toBe(
    "Fix a leaking sink",
  );
});
