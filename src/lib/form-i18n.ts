import { translations } from "./translations";

type Copy = typeof translations.en;

export function fieldLabel(field: { id?: string; label?: string }, t: Copy) {
  const id = field.id || "";
  const labels = t.fields.labels as Record<string, string>;
  if (labels[id]) return labels[id];
  const byLabel = Object.entries(labels).find(([, value]) => value === field.label);
  if (byLabel) return byLabel[1];
  const english = translations.en.fields.labels as Record<string, string>;
  const match = Object.entries(english).find(([, value]) => value.toLowerCase() === (field.label || "").toLowerCase());
  if (match) return labels[match[0]] || field.label || "";
  if ((field.label || "").toLowerCase() === "mobile") return labels.phone;
  if ((field.label || "").toLowerCase() === "last name") return labels.grandfatherName;
  if ((field.label || "").toLowerCase() === "first name") return labels.firstName;
  if ((field.label || "").toLowerCase() === "email address") return labels.email;
  if ((field.label || "").toLowerCase() === "country of residence") return labels.country;
  if ((field.label || "").toLowerCase() === "region") return labels.region;
  return field.label || "";
}

export function fieldPlaceholder(field: { id?: string; placeholder?: string }, t: Copy) {
  const placeholders = t.fields.placeholders as Record<string, string>;
  if (field.id && placeholders[field.id]) return placeholders[field.id];
  return field.placeholder || placeholders.select;
}

export function optionLabel(option: { label?: string; value?: string } | string, t: Copy) {
  const options = t.fields.options as Record<string, string>;
  if (typeof option === "string") return options[option] || option;
  return options[option.value || ""] || options[option.label || ""] || option.label || option.value || "";
}
