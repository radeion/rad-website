import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as contact } from "@/app/api/contact-requests/route";
import { POST as demo } from "@/app/api/demo-requests/route";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const common = {
  name: "  Sample <Team>  ",
  email: " sample@example.com ",
  organization: " Sample Clinic ",
};

describe("form API to Resend", () => {
  beforeEach(() => {
    send.mockReset();
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("RESEND_FROM_EMAIL", "forms@example.com");
    vi.stubEnv("RESEND_TO_EMAIL", "leads@example.com");
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([
    {
      route: "contact-requests",
      handler: contact,
      fields: {
        interest: "Partnership",
        message: "Discuss platform integration",
      },
      subject: "New company contact request",
      detail: "Message: Discuss platform integration",
    },
    {
      route: "demo-requests",
      handler: demo,
      fields: {
        role: "Lead",
        segment: "Health system",
        problem: "Review quality measures",
      },
      subject: "New demo request",
      detail: "Problem to solve: Review quality measures",
    },
  ])(
    "submits $route through the shared mailer",
    async ({ route, handler, fields, subject, detail }) => {
      send.mockResolvedValueOnce({
        data: { id: "resend-test-id" },
        error: null,
      });
      const response = await handler(
        new Request("http://localhost/api/" + route, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...common, ...fields }),
        }),
      );

      expect(response.status).toBe(200);
      const result = await response.json();
      expect(result.ok).toBe(true);
      expect(send).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          from: "forms@example.com",
          to: "leads@example.com",
          replyTo: "sample@example.com",
          subject,
          html: expect.stringContaining("Sample &lt;Team&gt;"),
          text: expect.stringContaining(detail),
        }),
      );

      if (route === "demo-requests") {
        expect(result.id).toEqual(expect.any(String));
        expect(send.mock.calls[0][0].text).toContain(
          "Local request ID: " + result.id,
        );
      }
    },
  );

  it("returns a failure response when Resend rejects a valid contact request", async () => {
    send.mockResolvedValueOnce({
      data: null,
      error: { message: "Sender unavailable" },
    });

    const response = await contact(
      new Request("http://localhost/api/contact-requests", {
        method: "POST",
        body: JSON.stringify({
          ...common,
          interest: "Partnership",
          message: "Discuss platform integration",
        }),
      }),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Sender unavailable" });
    expect(send).toHaveBeenCalledOnce();
  });
});
