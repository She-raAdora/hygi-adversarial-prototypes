import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { assertSessionVerified, assertVerifiedAdmin, VERIFICATION_REQUIRED_MESSAGE } from "./adminAssurance";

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

describe("monitoring, alerts, trusted links and scans require the extra verification step", () => {
  const guarded: Record<string, string[]> = {
    "src/lib/backlink-alerts.functions.ts": [
      "getBacklinkAlertData",
      "acknowledgeBacklinkAlert",
      "updateBacklinkAlertSettings",
      "addTrustedBacklinkEntry",
      "removeTrustedBacklinkEntry",
    ],
    "src/lib/backlinks.functions.ts": ["getBacklinkSnapshots", "refreshBacklinkSnapshot"],
    "src/lib/seo-monitor.functions.ts": ["getSeoScanRuns", "runSeoScanNow"],
    "src/lib/dashboard.functions.ts": ["getSiteStats"],
    "src/lib/lesson-metrics.functions.ts": ["getLessonMetrics"],
    "src/lib/pitch-materials.functions.ts": ["downloadPitchMaterial", "getPitchMaterialDownloads"],
  };

  for (const [file, names] of Object.entries(guarded)) {
    const source = readFileSync(file, "utf8");
    const parts = source.split(/export const (?=\w+ = createServerFn)/).slice(1);
    for (const name of names) {
      it(`${name} checks the session's verification before touching data`, () => {
        const body = parts.find((part) => part.startsWith(`${name} `));
        expect(body).toBeDefined();
        const guard = body!.search(/assertVerifiedAdmin\(context\)|assertSessionVerified\(context\.claims\)/);
        const firstTable = body!.search(/\.from\(|await import\(/);
        expect(guard).toBeGreaterThan(-1);
        expect(firstTable === -1 || guard < firstTable).toBe(true);
      });
    }
  }

  it("refuses a password-only session and accepts a verified one", () => {
    expect(() => assertSessionVerified({ aal: "aal1" })).toThrow(VERIFICATION_REQUIRED_MESSAGE);
    expect(() => assertSessionVerified({ aal: "aal2" })).not.toThrow();
  });
});
