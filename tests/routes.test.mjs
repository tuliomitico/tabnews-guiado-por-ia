import { describe, expect, inject, it } from "vitest";

const baseUrl = inject("baseUrl");

describe("Application routes", () => {
  it('returns 200 and renders "Em Construção" on the home page', async () => {
    const response = await fetch(`${baseUrl}/`);
    const html = await response.text();
    const bodyHtml = html
      .match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]
      ?.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

    expect(response.status).toBe(200);
    expect(bodyHtml).toContain("Em Construção");
  });

  it("returns 404 for a non-existent route", async () => {
    const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
