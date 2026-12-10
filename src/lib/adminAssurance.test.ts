import { describe, expect, it } from "vitest";
import { assertVerifiedAdmin, VERIFICATION_REQUIRED_MESSAGE } from "./adminAssurance";

const ctx = (isAdmin: boolean, claims: Record<string, unknown>) => ({
  supabase: { rpc: async () => ({ data: isAdmin, error: null }) },
  claims,
});

describe("administrator access requires an extra verification step", () => {
  it("refuses an admin whose session only used a password", async () => {
    await expect(assertVerifiedAdmin(ctx(true, { aal: "aal1" }))).rejects.toThrow(
      VERIFICATION_REQUIRED_MESSAGE,
    );
  });

  it("refuses an admin session with no verification level recorded", async () => {
    await expect(assertVerifiedAdmin(ctx(true, {}))).rejects.toThrow(
      VERIFICATION_REQUIRED_MESSAGE,
    );
  });

  it("allows an admin who passed the authenticator step", async () => {
    await expect(assertVerifiedAdmin(ctx(true, { aal: "aal2" }))).resolves.toBeUndefined();
  });

  it("refuses a verified session that is not an admin", async () => {
    await expect(assertVerifiedAdmin(ctx(false, { aal: "aal2" }))).rejects.toThrow("Forbidden");
  });
});
