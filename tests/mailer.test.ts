import { beforeEach, expect, it, vi } from "vitest";
import { sendFormEmail } from "@/lib/email/resend-mailer";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const message = {
  subject: "Demo & contact",
  intro: "New <request>",
  replyTo: "sample@example.com",
  fields: [
    { label: "Name", value: '<Sam> & "Alex"\'\nExample' },
    { label: "Empty", value: "" },
  ],
};

beforeEach(() => {
  send.mockReset();
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("RESEND_FROM_EMAIL", undefined);
  vi.stubEnv("RESEND_TO_EMAIL", undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});

it("requires a configured API key", async () => {
  vi.stubEnv("RESEND_API_KEY", undefined);
  await expect(sendFormEmail(message)).rejects.toThrow(
    "Missing RESEND_API_KEY",
  );
  expect(send).not.toHaveBeenCalled();
});

it("escapes HTML and sends both email formats using default addresses", async () => {
  send.mockResolvedValue({ data: { id: "test-id" } });
  await expect(sendFormEmail(message)).resolves.toEqual({ id: "test-id" });
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      from: "Radeion Website <admin@radeion.ai>",
      to: "admin@radeion.ai",
      replyTo: message.replyTo,
      text: expect.stringContaining("Empty: Not provided"),
      html: expect.stringContaining(
        "&lt;Sam&gt; &amp; &quot;Alex&quot;&#039;<br />Example",
      ),
    }),
  );
});

it("uses the configured addresses", async () => {
  vi.stubEnv("RESEND_FROM_EMAIL", "from@example.com");
  vi.stubEnv("RESEND_TO_EMAIL", "to@example.com");
  send.mockResolvedValue({ data: null, error: null });
  await sendFormEmail(message);
  expect(send).toHaveBeenCalledWith(
    expect.objectContaining({
      from: "from@example.com",
      to: "to@example.com",
    }),
  );
});

it.each(["Provider failure", ""])("reports Resend errors", async (error) => {
  send.mockResolvedValue({ error: { message: error } });
  await expect(sendFormEmail(message)).rejects.toThrow(
    error || "Resend rejected the email request.",
  );
});
