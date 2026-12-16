import { lessons } from "./lessons";
import { getPathway } from "./pathways";

export const SAFETY_RESPONSE_RESULT_KEY = "dh-safety-response-credential-v1";
export const SAFETY_RESPONSE_EVIDENCE_KEY = "dh-safety-response-quiz-evidence-v1";

export type SafetyResponseAnswers = Record<string, number[]>;
export type SafetyResponseCredential = { credentialId: string; score: number; completedAt: string };

export const SAFETY_RESPONSE_LESSON_IDS: readonly string[] = getPathway("response")?.lessonIds ?? [];
const LESSON_IDS = new Set(SAFETY_RESPONSE_LESSON_IDS);

/** Saves answers only after a perfect lesson quiz; the server still rechecks them. */
export function saveSafetyResponseAnswers(id: string, answers: number[]) {
  if (!LESSON_IDS.has(id) || typeof window === "undefined") return;
  const evidence = readSafetyResponseAnswers();
  evidence[id] = [...answers];
  localStorage.setItem(SAFETY_RESPONSE_EVIDENCE_KEY, JSON.stringify(evidence));
  window.dispatchEvent(new Event("dh-progress"));
}

export function readSafetyResponseAnswers(): SafetyResponseAnswers {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(SAFETY_RESPONSE_EVIDENCE_KEY) ?? "{}") as Record<string, unknown>;
    const evidence: SafetyResponseAnswers = {};
    for (const id of SAFETY_RESPONSE_LESSON_IDS) {
      const value = parsed[id];
      if (Array.isArray(value) && value.every((answer) => Number.isInteger(answer))) {
        evidence[id] = value as number[];
      }
    }
    return evidence;
  } catch {
    return {};
  }
}

/** Authoritative check shared by the page hints and the credential issuer. */
export function evaluateSafetyResponseCredential(answers: SafetyResponseAnswers) {
  const missing: string[] = [];
  let score = 0;
  for (const id of SAFETY_RESPONSE_LESSON_IDS) {
    const lesson = lessons.find((candidate) => candidate.id === id);
    const given = answers[id];
    const correct = Boolean(
      lesson &&
      given &&
      given.length === lesson.quiz.length &&
      lesson.quiz.every((question, index) => given[index] === question.answer),
    );
    if (correct && lesson) score += lesson.quiz.length;
    else missing.push(id);
  }
  return { passed: SAFETY_RESPONSE_LESSON_IDS.length > 0 && missing.length === 0, missing, score };
}

export function isSafetyResponseCredentialId(value: unknown): value is string {
  return typeof value === "string" && /^HYGI-SR-[0-9A-F-]{36}$/.test(value);
}
