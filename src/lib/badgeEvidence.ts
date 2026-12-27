/**
 * Quiz answers kept on the device so the server can grade them itself before a
 * badge is saved to an account. Scores sent by a browser are never trusted.
 */
import { lessons } from "./lessons";

export const BADGE_EVIDENCE_KEY = "dh-badge-evidence-v1";

export type BadgeAnswers = Record<string, number[]>;

/** Authoritative grading shared by the device and the server: lesson id -> correct answers. */
export function gradeBadgeAnswers(answers: BadgeAnswers): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const lesson of lessons) {
    const given = answers[lesson.id];
    if (!Array.isArray(given) || given.length !== lesson.quiz.length) continue;
    const score = lesson.quiz.reduce(
      (total, question, index) => total + (given[index] === question.answer ? 1 : 0),
      0,
    );
    if (score > 0) scores[lesson.id] = score;
  }
  return scores;
}

export function readBadgeAnswers(): BadgeAnswers {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(localStorage.getItem(BADGE_EVIDENCE_KEY) ?? "{}") as Record<string, unknown>;
    const evidence: BadgeAnswers = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (Array.isArray(value) && value.every((answer) => Number.isInteger(answer))) {
        evidence[id] = value as number[];
      }
    }
    return evidence;
  } catch {
    return {};
  }
}

/** Keeps the best finished attempt for each lesson; the server rechecks it before saving a badge. */
export function saveBadgeAnswers(id: string, answers: number[]) {
  if (typeof window === "undefined") return;
  const evidence = readBadgeAnswers();
  const previous = evidence[id];
  const best = (attempt: number[] | undefined) =>
    attempt ? (gradeBadgeAnswers({ [id]: attempt })[id] ?? 0) : 0;
  if (best(answers) <= best(previous)) return;
  evidence[id] = [...answers];
  localStorage.setItem(BADGE_EVIDENCE_KEY, JSON.stringify(evidence));
  window.dispatchEvent(new Event("dh-progress"));
}
