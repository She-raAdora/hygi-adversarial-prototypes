import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertSessionVerified } from "@/lib/adminAssurance";

export type MissedQuestionRow = {
  lessonId: string;
  lessonTitle: string;
  question: string;
  missed: number;
  answered: number;
  missRate: number | null;
};

export type TermRow = { term: string; label: string; taps: number };
export type ShareRow = { label: string; shares: number };

/** Onboarding and quiz outcomes grouped by the referring domain that sent the visitor. */
export type AttributionRow = {
  source: string;
  onboardingStarts: number;
  quizCompletions: number;
  quizPasses: number;
  trophies: number;
  /** Quiz completions per onboarding start, as a percentage. */
  completionRate: number | null;
};

export type LessonMetrics = {
  allowed: true;
  totalAnswers: number;
  totalMissed: number;
  missedQuestions: MissedQuestionRow[];
  glossaryTerms: TermRow[];
  shares: {
    total: number;
    byFormat: ShareRow[];
    byPlace: ShareRow[];
    byLesson: ShareRow[];
  };
  trophies: number;
  attribution: {
    onboardingStarts: number;
    quizCompletions: number;
    sources: AttributionRow[];
  };
};

/** Admin-only aggregate of anonymous lesson activity. */
export const getLessonMetrics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LessonMetrics | { allowed: false }> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc(
      "current_user_has_role",
      { _role: "admin" },
    );
    if (roleError) throw roleError;
    if (isAdmin !== true) return { allowed: false };
    assertSessionVerified(context.claims);

    const { data, error } = await context.supabase
      .from("lesson_metric_events")
      .select(
        "kind, lesson_id, lesson_title, question_index, question, term, share_format, referrer_domain, utm_source",
      )
      .order("created_at", { ascending: false })
      .limit(20000);
    if (error) throw error;
    const rows = data ?? [];

    const questions = new Map<string, MissedQuestionRow>();
    const terms = new Map<string, TermRow>();
    const formats = new Map<string, number>();
    const places = new Map<string, number>();
    const shareLessons = new Map<string, number>();
    let totalAnswers = 0;
    let totalMissed = 0;
    let shares = 0;
    let trophies = 0;
    const sources = new Map<string, AttributionRow>();
    let onboardingStarts = 0;
    let quizCompletions = 0;

    for (const r of rows) {
      if (r.kind === "question_missed" || r.kind === "question_answered") {
        const key = `${r.lesson_id ?? ""}#${r.question_index ?? ""}`;
        const row =
          questions.get(key) ??
          {
            lessonId: r.lesson_id ?? "",
            lessonTitle: r.lesson_title ?? r.lesson_id ?? "Unknown lesson",
            question: r.question ?? `Question ${(r.question_index ?? 0) + 1}`,
            missed: 0,
            answered: 0,
            missRate: null,
          };
        row.answered += 1;
        totalAnswers += 1;
        if (r.kind === "question_missed") {
          row.missed += 1;
          totalMissed += 1;
        }
        questions.set(key, row);
      } else if (r.kind === "glossary_open") {
        const slug = r.term ?? r.question ?? "unknown";
        const row = terms.get(slug) ?? { term: slug, label: r.question ?? slug, taps: 0 };
        row.taps += 1;
        terms.set(slug, row);
      } else if (r.kind === "share") {
        shares += 1;
        const f = r.share_format ?? "unknown";
        formats.set(f, (formats.get(f) ?? 0) + 1);
        const place = r.question ?? "Unknown screen";
        places.set(place, (places.get(place) ?? 0) + 1);
        if (r.lesson_title || r.lesson_id) {
          const l = r.lesson_title ?? r.lesson_id!;
          shareLessons.set(l, (shareLessons.get(l) ?? 0) + 1);
        }
      } else if (r.kind === "trophy") {
        trophies += 1;
      }

      if (
        r.kind === "onboarding_start" ||
        r.kind === "quiz_complete" ||
        r.kind === "trophy"
      ) {
        const source =
          (r as { referrer_domain?: string | null }).referrer_domain ||
          (r as { utm_source?: string | null }).utm_source ||
          "unknown";
        const row =
          sources.get(source) ??
          {
            source,
            onboardingStarts: 0,
            quizCompletions: 0,
            quizPasses: 0,
            trophies: 0,
            completionRate: null,
          };
        if (r.kind === "onboarding_start") {
          row.onboardingStarts += 1;
          onboardingStarts += 1;
        } else if (r.kind === "quiz_complete") {
          row.quizCompletions += 1;
          quizCompletions += 1;
          if (r.share_format === "passed") row.quizPasses += 1;
        } else {
          row.trophies += 1;
        }
        sources.set(source, row);
      }
    }

    const list = (m: Map<string, number>): ShareRow[] =>
      [...m.entries()]
        .map(([label, shares]) => ({ label, shares }))
        .sort((a, b) => b.shares - a.shares);

    return {
      allowed: true,
      totalAnswers,
      totalMissed,
      missedQuestions: [...questions.values()]
        .map((q) => ({ ...q, missRate: q.answered ? Math.round((q.missed / q.answered) * 100) : null }))
        .filter((q) => q.missed > 0)
        .sort((a, b) => b.missed - a.missed || (b.missRate ?? 0) - (a.missRate ?? 0))
        .slice(0, 15),
      glossaryTerms: [...terms.values()].sort((a, b) => b.taps - a.taps).slice(0, 15),
      shares: {
        total: shares,
        byFormat: list(formats),
        byPlace: list(places).slice(0, 10),
        byLesson: list(shareLessons).slice(0, 15),
      },
      trophies,
      attribution: {
        onboardingStarts,
        quizCompletions,
        sources: [...sources.values()]
          .map((s) => ({
            ...s,
            completionRate: s.onboardingStarts
              ? Math.round((s.quizCompletions / s.onboardingStarts) * 100)
              : null,
          }))
          .sort(
            (a, b) =>
              b.quizCompletions - a.quizCompletions || b.onboardingStarts - a.onboardingStarts,
          )
          .slice(0, 20),
      },
    };
  });
