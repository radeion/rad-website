// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact-form";
import { DemoForm } from "@/components/demo-form";

afterEach(cleanup);

describe.each([
  {
    Component: DemoForm,
    button: "Send demo request",
    sent: "Demo request sent",
    endpoint: "/api/demo-requests",
    choice: "Segment",
    option: "Health system",
    textLabel: "What are you trying to solve?",
    extra: [["Role", "Lead"]],
  },
  {
    Component: ContactForm,
    button: "Send message",
    sent: "Message sent",
    endpoint: "/api/contact-requests",
    choice: "Interest area",
    option: "Healthcare analytics project",
    textLabel: "Message",
    extra: [],
  },
])(
  "$endpoint form",
  ({ Component, button, sent, endpoint, choice, option, textLabel, extra }) => {
    function setup() {
      const fetch = vi.fn();
      vi.stubGlobal("fetch", fetch);
      render(<Component />);
      const submitButton = screen.getByRole<HTMLButtonElement>("button", {
        name: button,
      });
      const form = submitButton.form!;
      const change = (label: string, value: string) =>
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
      const fill = () => {
        for (const [label, value] of [
          ["Name", " Sample Person "],
          ["Work email", "sample@example.com"],
          ["Organization", "Sample Clinic"],
          ...extra,
          [choice, option],
          [textLabel, "Review the proposed workflows"],
        ])
          change(label, value);
      };
      return { fetch, form, submitButton, change, fill };
    }

    it("validates missing and malformed fields before requesting email", () => {
      const { fetch, form, change } = setup();
      change("Work email", "invalid");
      change(choice, "");
      fireEvent.submit(form);
      expect(fetch).not.toHaveBeenCalled();
      expect(
        screen.getByText("Enter a valid work email address."),
      ).toBeDefined();
      expect(screen.getByRole("status").textContent).toContain(
        "Please fix the highlighted fields",
      );
    });

    it("sends a trimmed request, clears the form, and allows dismissing the confirmation", async () => {
      const { fetch, form, submitButton, fill, change } = setup();
      let complete!: (response: Response) => void;
      fetch.mockImplementation(
        () =>
          new Promise<Response>((resolve) => {
            complete = resolve;
          }),
      );
      fill();
      fireEvent.submit(form);
      expect(submitButton.disabled).toBe(true);
      expect(fetch).toHaveBeenCalledWith(
        endpoint,
        expect.objectContaining({
          method: "POST",
          body: expect.stringContaining('"name":"Sample Person"'),
        }),
      );
      complete(Response.json({ ok: true }));
      expect(await screen.findByText(sent)).toBeDefined();
      expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("");
      change("Name", "New name");
      await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
    });

    it.each([
      [
        () => Response.json({ error: "Provider unavailable" }, { status: 500 }),
        "Provider unavailable",
      ],
      [
        () => new Response("Unavailable", { status: 500 }),
        "Please check the email setup and try again.",
      ],
    ] as const)(
      "shows a failed submission and allows retry",
      async (response, message) => {
        const { fetch, form, fill, submitButton } = setup();
        fetch.mockResolvedValueOnce(response());
        fill();
        fireEvent.submit(form);
        expect(await screen.findByText(message)).toBeDefined();
        expect(submitButton.disabled).toBe(false);
        fireEvent.click(screen.getByRole("button", { name: "Close message" }));
        await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
      },
    );
  },
);
