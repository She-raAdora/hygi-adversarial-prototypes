import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  evaluateSafetyResponseCredential,
  isSafetyResponseCredentialId,
  type SafetyResponseCredential,
} from "./safetyResponseCredential";

const PATHWAY_ID = "safety-response";
const issueSchema = z.object({
  answers: z
    .record(z.string().max(64), z.array(z.number().int().min(0).max(20)).max(20))
    .refine((value) => Object.keys(value).length <= 20),
});
const credentialSchema = z.object({ credentialId: z.string().refine(isSafetyResponseCredentialId) });

/** Public, but issues a credential only after independently checking every lesson quiz answer. */
export const issueSafetyResponseCredential = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => issueSchema.parse(input))
  .handler(async ({ data }) => {
    const evaluation = evaluateSafetyResponseCredential(data.answers);
    if (!evaluation.passed) return { issued: false as const, missing: evaluation.missing };

    const credential: SafetyResponseCredential = {
      credentialId: `HYGI-SR-${crypto.randomUUID().toUpperCase()}`,
      score: evaluation.score,
      completedAt: new Date().toISOString(),
    };
    const renewBy = new Date(credential.completedAt);
    renewBy.setFullYear(renewBy.getFullYear() + 1);

    // The table has no learner write policy; only this checked server path can issue it.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("pathway_credentials").insert({
      credential_id: credential.credentialId,
      pathway_id: PATHWAY_ID,
      score: credential.score,
      completed_at: credential.completedAt,
      renew_by: renewBy.toISOString(),
    });
    if (error) throw new Error("We could not issue your certificate. Please try again.");
    return { issued: true as const, credential };
  });

/** Restores only credentials that exist in the protected server-side record. */
export const getSafetyResponseCredential = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => credentialSchema.parse(input))
  .handler(async ({ data }): Promise<SafetyResponseCredential | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("pathway_credentials")
      .select("credential_id, score, completed_at")
      .eq("credential_id", data.credentialId)
      .eq("pathway_id", PATHWAY_ID)
      .maybeSingle();
    if (error) throw new Error("We could not verify your certificate. Please try again.");
    return row ? { credentialId: row.credential_id, score: row.score, completedAt: row.completed_at } : null;
  });
