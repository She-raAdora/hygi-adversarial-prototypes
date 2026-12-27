import { describe, expect, it } from "vitest";
import { getPitchMaterial, PITCH_MATERIALS } from "./pitchMaterials";

describe("pitch material access", () => {
  it("keeps the private download allowlist to the three published pitch files", () => {
    expect(PITCH_MATERIALS.map((material) => material.file)).toEqual([
      "Hygi_Pitch_Deck_v2.pdf",
      "Hygi_One_Pager_v2.pdf",
      "Hygi_Talk_Track_v2.md",
    ]);
  });

  it("accepts an allowed file and rejects paths or unrelated files", () => {
    expect(getPitchMaterial("Hygi_Pitch_Deck_v2.pdf")?.contentType).toBe("application/pdf");
    expect(getPitchMaterial("../Hygi_Pitch_Deck_v2.pdf")).toBeUndefined();
    expect(getPitchMaterial("other.pdf")).toBeUndefined();
  });
});
