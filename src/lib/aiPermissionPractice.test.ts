import { describe, expect, it } from "vitest";
import { aiPermissionPractice } from "./aiPermissionPractice";
import { getLesson } from "./lessons";

describe("AI permission practice", () => {
  it("requires B: say no and ask without personal info", () => {
    expect(aiPermissionPractice.question.answer).toBe(1);
    expect(aiPermissionPractice.question.options).toHaveLength(3);
  });
  it("keeps the AI-agent badge quiz unchanged", () => {
    expect(getLesson("ai-agents-guardrails")?.quiz.map((q) => q.answer)).toEqual([2, 1, 2, 1]);
  });
});
