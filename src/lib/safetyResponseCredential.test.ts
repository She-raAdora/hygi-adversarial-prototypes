import { describe, expect, it } from "vitest";
import { lessons } from "./lessons";
import {
  evaluateSafetyResponseCredential,
  isSafetyResponseCredentialId,
  SAFETY_RESPONSE_LESSON_IDS,
  type SafetyResponseAnswers,
} from "./safetyResponseCredential";

function correctAnswers(): SafetyResponseAnswers {
  return Object.fromEntries(
    SAFETY_RESPONSE_LESSON_IDS.map((id) => {
      const lesson = lessons.find((candidate) => candidate.id === id);
      if (!lesson) throw new Error(`Missing lesson ${id}`);
      return [id, lesson.quiz.map((question) => question.answer)];
    }),
  );
}

describe("Safety & Response credential rules", () => {
  it("issues when every pathway lesson quiz is answered correctly", () => {
    const result = evaluateSafetyResponseCredential(correctAnswers());
    expect(result.passed).toBe(true);
    expect(result.missing).toEqual([]);
  });

  it("refuses when there are no checked answers, whatever the saved badge scores say", () => {
    const result = evaluateSafetyResponseCredential({});
    expect(result.passed).toBe(false);
    expect(result.missing).toEqual([...SAFETY_RESPONSE_LESSON_IDS]);
  });

  it("refuses when one lesson has a wrong answer and names that lesson", () => {
    const answers = correctAnswers();
    const id = SAFETY_RESPONSE_LESSON_IDS[0]!;
    const lesson = lessons.find((candidate) => candidate.id === id)!;
    answers[id] = lesson.quiz.map((question, index) => (index === 0 ? (question.answer + 1) % question.options.length : question.answer));
    const result = evaluateSafetyResponseCredential(answers);
    expect(result.passed).toBe(false);
    expect(result.missing).toEqual([id]);
  });

  it("refuses when one lesson's answers are missing", () => {
    const answers = correctAnswers();
    const id = SAFETY_RESPONSE_LESSON_IDS[SAFETY_RESPONSE_LESSON_IDS.length - 1]!;
    delete answers[id];
    expect(evaluateSafetyResponseCredential(answers).missing).toEqual([id]);
  });

  it("accepts only server-format credential numbers", () => {
    expect(isSafetyResponseCredentialId("HYGI-SR-3F2504E0-4F89-41D3-9A0C-0305E82C3301")).toBe(true);
    expect(isSafetyResponseCredentialId("HYGI-SR-made-up")).toBe(false);
  });
});
