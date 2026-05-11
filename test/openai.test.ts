import { describe, it, expect } from "vitest";

describe("OpenAI API Configuration", () => {
  it("should have OPENAI_API_KEY environment variable set", () => {
    const apiKey = process.env.OPENAI_API_KEY;
    expect(apiKey).toBeDefined();
    expect(apiKey).not.toBe("");
    expect(apiKey?.length).toBeGreaterThan(0);
  });

  it("should have valid OpenAI API key format", () => {
    const apiKey = process.env.OPENAI_API_KEY;
    // OpenAI keys typically start with 'sk-' and are long strings
    expect(apiKey).toMatch(/^sk-/);
  });
});
