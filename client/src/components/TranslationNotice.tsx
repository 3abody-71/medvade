import { useApp } from "../contexts/AppContext";

export default function TranslationNotice({ children }: { children?: React.ReactNode }) {
  const { isArabic } = useApp();
  if (!isArabic) return null;
  return (
    <p lang="ar" dir="rtl" role="note" className="rounded-xl border border-warning-border bg-warning-surface p-4 text-sm leading-6">
      {children ?? "بعض التفاصيل متاحة بالإنجليزية فقط لعدم توفر ترجمة عربية مراجعة لها. راجع المصادر الرسمية قبل اتخاذ أي قرار."}
    </p>
  );
}
