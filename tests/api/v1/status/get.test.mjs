import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  it("returns current timestamp and PostgreSQL database metrics", async () => {
    const beforeRequest = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const afterRequest = Date.now();

    expect(response.status).toBe(200);

    const responseBody = await response.json();

    expect(responseBody.updated_at).toBeDefined();
    const parsedUpdatedAt = new Date(responseBody.updated_at);
    expect(parsedUpdatedAt.toISOString()).toBe(responseBody.updated_at);
    expect(parsedUpdatedAt.getTime()).toBeGreaterThanOrEqual(
      beforeRequest - 1000,
    );
    expect(parsedUpdatedAt.getTime()).toBeLessThanOrEqual(afterRequest + 1000);

    expect(responseBody.dependencies.database.version).toBe("19.0");
    expect(responseBody.dependencies.database.max_connections).toBe(100);
    expect(responseBody.dependencies.database.opened_connections).toBe(1);
  });

  it("calls /api/v1/status without assertions", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    await response.body?.cancel();
  });
});
