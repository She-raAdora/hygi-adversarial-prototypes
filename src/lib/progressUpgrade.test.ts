import { beforeEach, describe, expect, it } from "vitest";
import { awardBadge } from "./progress";

const store = new Map<string, string>();
const g = globalThis as unknown as Record<string, unknown>;
g["localStorage"] = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  clear: () => store.clear(),
};
g["window"] = { dispatchEvent: () => true };

describe("ai-phishing legacy upgrade", () => {
  beforeEach(() => localStorage.clear());
  it("upgrades an old 3/3 once", () => {
    localStorage.setItem("dh-badges-v1", JSON.stringify({ "ai-phishing": 3 }));
    awardBadge("other", 1);
    expect(JSON.parse(localStorage.getItem("dh-badges-v1")!)["ai-phishing"]).toBe(4);
  });
  it("does not turn a new 3/4 into a badge", () => {
    awardBadge("other", 1);
    awardBadge("ai-phishing", 3);
    awardBadge("other", 1);
    expect(JSON.parse(localStorage.getItem("dh-badges-v1")!)["ai-phishing"]).toBe(3);
  });
});
