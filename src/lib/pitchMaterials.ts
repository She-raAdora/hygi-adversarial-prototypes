/** The only private pitch files the download endpoint is allowed to release. */
export const PITCH_MATERIALS = [
  {
    file: "Hygi_Pitch_Deck_v2.pdf",
    label: "Pitch deck (v2)",
    hint: "12-slide PDF",
    contentType: "application/pdf",
  },
  {
    file: "Hygi_One_Pager_v2.pdf",
    label: "One-pager (v2)",
    hint: "Executive summary PDF",
    contentType: "application/pdf",
  },
  {
    file: "Hygi_Talk_Track_v2.md",
    label: "Talk track (v2)",
    hint: "Markdown speaker notes",
    contentType: "text/markdown",
  },
] as const;

export type PitchMaterialFile = (typeof PITCH_MATERIALS)[number]["file"];

export function getPitchMaterial(file: string) {
  return PITCH_MATERIALS.find((material) => material.file === file);
}
