import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  evaluateSocialEngineeringCredential,
  isSocialEngineeringCredentialId,
  SOCIAL_ENGINEERING_QUESTIONS,
  type ModuleAnswers,
  type SavedPass,
} from "./socialEngineeringAssessment";

const answersSchema = z.array(z.number().int().min(0).max(20)).max(20);
const issueSchema = z.object({
  moduleAnswers: z.record(z.string().max(64), answersSchema).refine((value) => Object.keys(value).length <= 6),
  assessmentAnswers: z.array(z.number().int().min(0).max(20)).length(SOCIAL_ENGINEERING_QUESTIONS.length),
});
const credentialSchema = z.object({ credentialId: z.string().refine(isSocialEngineeringCredentialId) });

type CredentialRow = {
  credential_id: string;
  score: number;
  completed_at: string;
  renew_by: string;
};

function toSavedPass(row: CredentialRow): SavedPass {
  return {
    score: row.score,
    passed: true,
    criticalPassed: true,
    credentialId: row.credential_id,
    completedAt: row.completed_at,
    renewBy: row.renew_by,
  };
}

/** Public, but issues a credential only after independently checking every required answer. */
export const issueSocialEngineeringCredential = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => issueSchema.parse(input))
  .handler(async ({ data }) => {
    const evaluation = evaluateSocialEngineeringCredential(data.moduleAnswers as ModuleAnswers, data.assessmentAnswers);
    if (!evaluation.modulesPassed) return { issued: false as const, reason: "modules" as const };
    if (!evaluation.assessmentPassed) return { issued: false as const, reason: "assessment" as const };

    const completedAt = new Date();
    const renewBy = new Date(completedAt);
    renewBy.setFullYear(renewBy.getFullYear() + 1);
    const row: CredentialRow = {
      credential_id: `HYGI-SE-${crypto.randomUUID().toUpperCase()}`,
      score: evaluation.score,
      completed_at: completedAt.toISOString(),
      renew_by: renewBy.toISOString(),
    };

    // The table has no learner write policy; only this checked server path can issue it.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("pathway_credentials").insert({
      credential_id: row.credential_id,
      pathway_id: "social-engineering-defense",
      score: row.score,
      completed_at: row.completed_at,
      renew_by: row.renew_by,
    });
    if (error) throw new Error("We could not issue your certificate. Please try again.");
    return { issued: true as const, credential: toSavedPass(row) };
  });

/** Restores only credentials that exist in the protected server-side record. */
export const getSocialEngineeringCredential = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => credentialSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("pathway_credentials")
      .select("credential_id, score, completed_at, renew_by")
      .eq("credential_id", data.credentialId)
      .eq("pathway_id", "social-engineering-defense")
      .maybeSingle();
    if (error) throw new Error("We could not verify your certificate. Please try again.");
    return row ? toSavedPass(row) : null;
  });
