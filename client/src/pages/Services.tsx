import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Globe2,
  Route,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useApp } from "../contexts/AppContext";

export default function Services() {
  const { isArabic } = useApp();
  const text = (english: string, arabic: string) =>
    isArabic ? arabic : english;
  const NextArrow = isArabic ? ArrowLeft : ArrowRight;

  const services = [
    {
      icon: Route,
      titleEn: "Personal Career Roadmap",
      titleAr: "خريطة المسار المهني الشخصية",
      descEn:
        "Choose your destination country, specialty, and application cycle, then answer country-specific questions to see your preparation gaps and your next practical steps.",
      descAr:
        "اختر دولة الوجهة والتخصص ودورة التقديم، ثم أجب عن أسئلة خاصة بذلك النظام لترى فجوات الاستعداد لديك وخطواتك العملية التالية.",
      ctaEn: "Start your roadmap",
      ctaAr: "ابدأ خطة مسارك",
      to: "/roadmap",
    },
    {
      icon: Globe2,
      titleEn: "Country Pathways",
      titleAr: "مسارات الدول",
      descEn:
        "Compare residency routes in the United States, United Kingdom, Canada, Australia, Germany, and Ireland — training length, resident salaries, licensing steps, and deep-dive articles for each pathway.",
      descAr:
        "قارن مسارات الإقامة في الولايات المتحدة وبريطانيا وكندا وأستراليا وألمانيا وأيرلندا — مدة التدريب ورواتب المقيمين وخطوات الترخيص ومقالات متعمقة لكل مسار.",
      ctaEn: "Compare countries",
      ctaAr: "قارن بين الدول",
      to: "/",
    },
    {
      icon: Users,
      titleEn: "Community",
      titleAr: "المجتمع",
      descEn:
        "Meet other medical graduates heading down the same pathways, share experiences, ask questions, and follow doctors whose journeys match your goals.",
      descAr:
        "التقِ بأطباء وخريجين طبيين آخرين يسلكون المسارات نفسها، وشارك التجارب واطرح الأسئلة وتابع الأطباء الذين تناسب رحلاتهم أهدافك.",
      ctaEn: "Join the community",
      ctaAr: "انضم إلى المجتمع",
      to: "/community",
    },
  ];

  return (
    <article className="mx-auto max-w-5xl">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <Compass size={23} />
          </span>
          <div>
            <p className="guide">{text("Services", "خدماتنا")}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              {text("How medvade helps you", "كيف يساعدك medvade")}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {text(
                "Everything on medvade is built around one goal: helping medical graduates understand their residency options abroad and move forward step by step.",
                "كل ما في medvade مبني حول هدف واحد: مساعدة الأطباء والخريجين الطبيين على فهم خيارات الإقامة في الخارج والتقدّم خطوة بخطوة."
              )}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {services.map(service => (
            <div
              key={service.titleEn}
              className="flex flex-col rounded-xl border border-border bg-background p-5"
            >
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-secondary text-primary">
                <service.icon size={19} />
              </span>
              <h2 className="mt-4 text-base font-extrabold text-foreground">
                {text(service.titleEn, service.titleAr)}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                {text(service.descEn, service.descAr)}
              </p>
              <Link
                to={service.to}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              >
                {text(service.ctaEn, service.ctaAr)}
                <NextArrow size={14} />
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-8 flex items-start gap-2.5 rounded-xl border border-border bg-background p-4 text-xs leading-5 text-muted-foreground">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
          <span>
            {text(
              "medvade provides educational orientation and comparison tools. It does not guarantee admission, licensing, employment, or immigration outcomes — always verify current requirements with the official licensing body and the individual training program.",
              "يقدّم medvade إرشادًا تعليميًا وأدوات مقارنة، ولا يضمن القبول أو الترخيص أو التوظيف أو نتائج الهجرة — تحقق دائمًا من المتطلبات الحالية مع جهة الترخيص الرسمية وبرنامج التدريب المعني."
            )}
          </span>
        </p>
      </section>
    </article>
  );
}
