// Education Level lists end with "Other". Picking it shows a text box and the typed text is
// what gets saved, so the record never just says "Other". A saved value that is not in the
// list (typed earlier) reopens as Other + that text.

export const EDUCATION_OTHER = "Other";

/** Select fields that hold the education level (not "field of study" / "educational background"). */
export function isEducationLevelField(field: { id?: string; label?: string; type?: string }): boolean {
  const id = (field.id || "").toLowerCase();
  const label = (field.label || "").toLowerCase();
  const named = id.includes("education") || label.includes("education");
  const other = id.includes("background") || label.includes("background") || id.includes("study") || label.includes("study");
  return named && !other && (field.type === undefined || field.type === "select");
}

/** What to show in the dropdown for a saved value. */
export function educationSelectValue(saved: string, listed: string[]): string {
  const value = (saved || "").trim();
  if (!value) return "";
  return listed.includes(value) ? value : EDUCATION_OTHER;
}

/** The text-box content for a saved value that is not in the list. */
export function educationOtherText(saved: string, listed: string[]): string {
  const value = (saved || "").trim();
  return value && !listed.includes(value) ? value : "";
}

/** The value to save: the typed text when Other is chosen, otherwise the choice itself. */
export function educationToSave(selected: string, typed: string): string {
  return selected === EDUCATION_OTHER ? (typed || "").trim() : selected;
}
