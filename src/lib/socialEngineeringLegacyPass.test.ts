import { describe, expect, it } from "vitest";
import { isLegacySocialEngineeringPass, isSocialEngineeringCredentialId } from "./socialEngineeringAssessment";

describe("passes saved before answer-checked credentials", () => {
  it("recognizes an old saved pass so the page can explain the re-check", () => {
    expect(isLegacySocialEngineeringPass({ passed: true, credentialId: "HYGI-SE-AB12CD34" })).toBe(true);
  });

  it("never treats an old saved pass as a valid credential", () => {
    expect(isSocialEngineeringCredentialId("HYGI-SE-AB12CD34")).toBe(false);
  });

  it("ignores checked credentials, failed attempts and junk", () => {
    expect(isLegacySocialEngineeringPass({ passed: true, credentialId: "HYGI-SE-3F2504E0-4F89-41D3-9A0C-0305E82C3301" })).toBe(false);
    expect(isLegacySocialEngineeringPass({ passed: false, credentialId: "HYGI-SE-AB12CD34" })).toBe(false);
    expect(isLegacySocialEngineeringPass({ passed: true, credentialId: "FORGED" })).toBe(false);
    expect(isLegacySocialEngineeringPass(null)).toBe(false);
  });
});
