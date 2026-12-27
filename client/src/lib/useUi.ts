import { useApp } from "../contexts/AppContext";
import labels from "./ar.json";

// Translate display strings only. Never use translated values for storage,
// assessment keys, Supabase queries, user posts, or unreviewed guidance.
const arabic = new Map(Object.entries(labels));
const translate = (label: string) => arabic.get(label) ?? label;
const original = (label: string) => label;

export function useUi() {
  return useApp().isArabic ? translate : original;
}
