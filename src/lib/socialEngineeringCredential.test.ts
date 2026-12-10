import { describe, expect, it } from "vitest";
import { lessons } from "./lessons";
import {
  evaluateSocialEngineeringCredential,
  SOCIAL_ENGINEERING_MODULES,
  SOCIAL_ENGINEERING_QUESTIONS,
  type ModuleAnswers,
} from "./socialEngineeringAssessment";

function correctModuleAnswers(): ModuleAnswers {
  return Object.fromEntries(
    SOCIAL_ENGINEERING_MODULES.map((module) => {
      const lesson = lessons.find((candidate) => candidate.id === module.id);
      if (!lesson) throw new Error(`Missing module ${module.id}`);
      return [module.id, lesson.quiz.map((question) => question.answer)];
    }),
  ) as ModuleAnswers;
}

const correctAssessment = SOCIAL_ENGINEERING_QUESTIONS.map((question) => question.answer);

describe("Social Engineering Defense credential rules", () => {
  it("issues only when all six module quizzes and the assessment pass", () => {
    const result = evaluateSocialEngineeringCredential(correctModuleAnswers(), correctAssessment);
    expect(result).toMatchObject({ passed: true, modulesPassed: true, assessmentPassed: true, score: 15 });
  });

  it("accepts exactly 12 correct assessment answers when both required safety answers are right", () => {
    const answers = [...correctAssessment];
    for (const index of [3, 4, 10]) answers[index] = (correctAssessment[index]! + 1) % SOCIAL_ENGINEERING_QUESTIONS[index]!.options.length;
    const result = evaluateSocialEngineeringCredential(correctModuleAnswers(), answers);
    expect(result).toMatchObject({ passed: true, score: 12, criticalPassed: true });
  });

  it("rejects a wrong required device-code safety answer even with 12 correct answers", () => {
    const answers = [...correctAssessment];
    answers[6] = (correctAssessment[6]! + 1) % SOCIAL_ENGINEERING_QUESTIONS[6]!.options.length;
    const result = evaluateSocialEngineeringCredential(correctModuleAnswers(), answers);
    expect(result).toMatchObject({ passed: false, score: 14, criticalPassed: false });
  });

  it("rejects forged badge claims when one module answer is wrong", () => {
    const modules = correctModuleAnswers();
    modules["safe-browsing"] = [...modules["safe-browsing"]!];
    modules["safe-browsing"][0] = (modules["safe-browsing"][0]! + 1) % 2;
    const result = evaluateSocialEngineeringCredential(modules, correctAssessment);
    expect(result).toMatchObject({ passed: false, modulesPassed: false, assessmentPassed: true });
  });

  it("rejects missing module evidence", () => {
    const modules = correctModuleAnswers();
    delete modules["ai-phishing"];
    expect(evaluateSocialEngineeringCredential(modules, correctAssessment).passed).toBe(false);
  });

  it("rejects an incomplete final assessment", () => {
    expect(evaluateSocialEngineeringCredential(correctModuleAnswers(), correctAssessment.slice(1)).passed).toBe(false);
  });
});
