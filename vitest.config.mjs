import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.{js,mjs}"],
    globalSetup: ["./tests/global-setup.mjs"],
    expect: {
      requireAssertions: true,
    },
  },
});
