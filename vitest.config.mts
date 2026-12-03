import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const minimumCoverage = {
  lines: 98,
  statements: 98,
  functions: 98,
  branches: 98,
};

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      reporter: ["text", "html", "lcov"],
      thresholds: {
        ...minimumCoverage,
        lines: 100,
        "src/app/api/contact-requests/route.ts": minimumCoverage,
        "src/app/api/demo-requests/route.ts": minimumCoverage,
        "src/lib/email/resend-mailer.ts": minimumCoverage,
      },
    },
  },
});
