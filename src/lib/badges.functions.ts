import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { gradeBadgeAnswers } from "./badgeEvidence";
import { mergeBadges, type Badges } from "./progressSync";

const saveSchema = z.object({
  answers: z
    .record(z.string().max(100), z.array(z.number().int().min(0).max(20)).max(50))
    .refine((value) => Object.keys(value).length <= 200),
});

/**
 * Saves badge scores to the signed-in learner's account only after grading the
 * quiz answers here. Learners cannot write badge scores to their account directly.
 */
export const saveEarnedBadges = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }): Promise<Badges> => {
    const graded = gradeBadgeAnswers(data.answers);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("learner_progress")
      .select("badges")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("We could not save your badges. Please try again.");

    const saved = mergeBadges({}, (row?.badges ?? {}) as Badges);
    const merged = mergeBadges(saved, graded);
    const changed = Object.keys(merged).some((id) => merged[id] !== saved[id]);
    if (changed) {
      const { error: writeError } = await supabaseAdmin
        .from("learner_progress")
        .upsert({ user_id: context.userId, badges: merged }, { onConflict: "user_id" });
      if (writeError) throw new Error("We could not save your badges. Please try again.");
    }
    return merged;
  });
