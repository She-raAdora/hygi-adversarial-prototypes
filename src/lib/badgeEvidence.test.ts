import { describe, expect, it } from "vitest";
import { gradeBadgeAnswers } from "./badgeEvidence";
import { lessons } from "./lessons";

const lesson = lessons[0]!;
const correct = lesson.quiz.map((question) => question.answer);

describe("badge grading", () => {
  it("awards the full score only for answers that are actually correct", () => {
    expect(gradeBadgeAnswers({ [lesson.id]: correct })).toEqual({ [lesson.id]: lesson.quiz.length });
  });
  it("counts only the correct answers of a partly wrong attempt", () => {
    const wrongFirst = [...correct];
    wrongFirst[0] = (correct[0]! + 1) % lesson.quiz[0]!.options.length;
    expect(gradeBadgeAnswers({ [lesson.id]: wrongFirst })[lesson.id] ?? 0).toBe(lesson.quiz.length - 1);
  });
  it("gives no badge for an unfinished attempt or a lesson that does not exist", () => {
    expect(gradeBadgeAnswers({ [lesson.id]: correct.slice(1), "not-a-lesson": [0, 0, 0] })).toEqual({});
  });
});
