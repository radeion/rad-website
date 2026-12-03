import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as demo } from "@/app/api/demo-requests/route";
import { POST as contact } from "@/app/api/contact-requests/route";
import { sendFormEmail } from "@/lib/email/resend-mailer";

const fs = vi.hoisted(() => ({
  mkdir: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn(),
}));
vi.mock("fs", () => ({ promises: fs }));
vi.mock("@/lib/email/resend-mailer", () => ({ sendFormEmail: vi.fn() }));

function request(body: object | string) {
  return new Request("http://localhost/api", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const common = {
  name: " Sample Person ",
  email: "sample@example.com",
  organization: "Sample Clinic",
};
const demoFields = {
  ...common,
  role: "Lead",
  segment: "Health system",
  problem: "Review quality measures",
};
const contactFields = {
  ...common,
  interest: "Partnership",
  message: "Discuss platform integration",
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});

describe.each([
  { name: "demo", handler: demo, fields: demoFields },
  { name: "contact", handler: contact, fields: contactFields },
])("$name requests", ({ handler, fields }) => {
  it.each(Object.keys(fields))("rejects a missing %s", async (key) => {
    const response = await handler(request({ ...fields, [key]: null }));
    expect(response.status).toBe(400);
    expect(sendFormEmail).not.toHaveBeenCalled();
  });

  it("rejects an invalid email", async () => {
    expect(
      (await handler(request({ ...fields, email: "invalid" }))).status,
    ).toBe(400);
    expect(sendFormEmail).not.toHaveBeenCalled();
  });

  it("handles invalid JSON", async () => {
    expect((await handler(request("invalid JSON"))).status).toBe(500);
  });

  it("sends trimmed contact details on Vercel", async () => {
    vi.stubEnv("VERCEL", "1");
    const response = await handler(request(fields));
    expect(await response.json()).toMatchObject({ ok: true });
    expect(sendFormEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        replyTo: common.email,
        fields: expect.arrayContaining([
          { label: "Name", value: "Sample Person" },
        ]),
      }),
    );
    expect(fs.writeFile).not.toHaveBeenCalled();
  });

  it.each([new Error("Provider rejected request"), "Provider failure"])(
    "reports a provider failure",
    async (error) => {
      vi.stubEnv("VERCEL", "1");
      vi.mocked(sendFormEmail).mockRejectedValueOnce(error);
      expect((await handler(request(fields))).status).toBe(500);
    },
  );
});

describe("local demo storage", () => {
  it("appends a new record to existing submissions", async () => {
    vi.stubEnv("VERCEL", "");
    fs.readFile.mockResolvedValueOnce('[{"id":"existing"}]');
    const response = await demo(request(demoFields));
    const { id } = await response.json();
    expect(JSON.parse(fs.writeFile.mock.calls[0][1])).toEqual([
      { id: "existing" },
      expect.objectContaining({
        id,
        name: "Sample Person",
        createdAt: expect.any(String),
      }),
    ]);
  });

  it("creates the first record when the file is absent", async () => {
    vi.stubEnv("VERCEL", "");
    fs.readFile.mockRejectedValueOnce(new Error("No file"));
    expect((await demo(request(demoFields))).status).toBe(200);
    expect(JSON.parse(fs.writeFile.mock.calls[0][1])).toHaveLength(1);
  });

  it("continues to email when storage fails", async () => {
    vi.stubEnv("VERCEL", "");
    fs.mkdir.mockRejectedValueOnce(new Error("Access denied"));
    expect((await demo(request(demoFields))).status).toBe(200);
    expect(sendFormEmail).toHaveBeenCalledOnce();
    expect(console.warn).toHaveBeenCalledOnce();
  });
});
