/**
 * Shared server-side rule for administrator-access tools: the caller must hold
 * the admin role AND have passed the authenticator step in this session.
 * The browser prompt (AdminMfaGate) only reflects this; it is not the control.
 */
export const VERIFICATION_REQUIRED_MESSAGE =
  "Extra verification required: confirm the code from your authenticator app before viewing or changing administrator access.";

type GuardContext = {
  supabase: {
    rpc: (
      fn: "current_user_has_role",
      args: { _role: "admin" },
    ) => PromiseLike<{ data: unknown; error: unknown }>;
  };
  claims: Record<string, unknown>;
};

/** True only when the verified session token records a completed second step. */
export function sessionIsVerified(claims: Record<string, unknown> | null | undefined) {
  return claims?.["aal"] === "aal2";
}

export async function assertVerifiedAdmin(context: GuardContext) {
  // Self-scoped check: the database reads the role for auth.uid() only, so a
  // caller cannot assert admin by passing another account's id.
  const { data, error } = await context.supabase.rpc("current_user_has_role", {
    _role: "admin",
  });
  if (error) throw error;
  if (data !== true) throw new Error("Forbidden");
  if (!sessionIsVerified(context.claims)) throw new Error(VERIFICATION_REQUIRED_MESSAGE);
}
