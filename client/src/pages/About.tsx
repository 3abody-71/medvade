import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Info,
  Route,
  Users,
} from "lucide-react";
import { useApp } from "../contexts/AppContext";

export default function About() {
  const { isArabic } = useApp();
  const text = (english: string, arabic: string) =>
    isArabic ? arabic : english;
  const NextArrow = isArabic ? ArrowLeft : ArrowRight;

  const points = [
    {
      en: "Compare residency pathways across the United States, United Kingdom, Canada, Australia, Germany, and Ireland.",
      ar: "قارن مسارات الإقامة في الولايات المتحدة وبريطانيا وكندا وأستراليا وألمانيا وأيرلندا.",
    },
    {
      en: "See training length, typical resident salaries, and the official licensing steps for each country.",
      ar: "اطّلع على مدة التدريب ورواتب المقيمين التقريبية وخطوات الترخيص الرسمية في كل دولة.",
    },
    {
      en: "Build a personal career roadmap by answering country-specific questions about your destination, specialty, and cycle.",
      ar: "ابنِ خريطة مسار مهني شخصية عبر الإجابة عن أسئلة خاصة بكل دولة حول وجهتك وتخصصك ودورتك.",
    },
    {
      en: "Connect with other medical graduates planning the same journey in the medvade community.",
      ar: "تواصل مع أطباء وخريجين طبيين آخرين يخططون للرحلة نفسها في مجتمع medvade.",
    },
  ];

  return (
    <article className="mx-auto max-w-4xl">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <Info size={23} />
          </span>
          <div>
            <p className="guide">{text("About us", "من نحن")}</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
              {isArabic ? (
                <>
                  ما هو <span className="notranslate">medvade</span>؟
                </>
              ) : (
                "What is medvade?"
              )}
            </h1>
          </div>
        </div>

        <div className="mt-8 space-y-5 text-sm leading-7 text-muted-foreground">
          <p>
            {text(
              "medvade is your mentor for medical residency abroad. We help medical graduates compare licensing and training pathways in different countries, understand what each route requires, and take the next practical step with confidence.",
              "medvade هو مرشدك للإقامة الطبية في الخارج. نساعد الأطباء والخريجين الطبيين على مقارنة مسارات الترخيص والتدريب في دول مختلفة، وفهم متطلبات كل مسار، واتخاذ الخطوة العملية التالية بثقة."
            )}
          </p>
          <p>
            {text(
              "Residency rules, exams, salaries, and application cycles differ sharply from one country to another — and the details change every year. medvade brings the essentials together in one calm, clear place, then points you to the official licensing body so you can always verify the current requirements before you decide.",
              "تختلف قواعد الإقامة والامتحانات والرواتب ودورات التقديم اختلافًا كبيرًا من دولة إلى أخرى، وتتغير التفاصيل كل عام. يجمع medvade الأساسيات في مكان واحد هادئ وواضح، ثم يوجّهك إلى جهة الترخيص الرسمية لتتحقق دائمًا من المتطلبات الحالية قبل اتخاذ القرار."
            )}
          </p>

          <h2 className="pt-2 text-lg font-extrabold text-foreground">
            {text("What medvade does", "ماذا يقدّم medvade")}
          </h2>
          <ul className="space-y-3">
            {points.map(point => (
              <li key={point.en} className="flex items-start gap-2.5">
                <CheckCircle2
                  size={17}
                  className="mt-1 shrink-0 text-primary"
                />
                <span>{text(point.en, point.ar)}</span>
              </li>
            ))}
          </ul>

          <h2 className="pt-2 text-lg font-extrabold text-foreground">
            {text("Who medvade is for", "لمن وُجد medvade")}
          </h2>
          <p>
            {text(
              "Medical students and graduates who are considering training outside their home country — whether you are still comparing destinations or already preparing your applications, medvade helps you map your options step by step.",
              "لطلاب الطب والخريجين الطبيين الذين يفكرون في التدريب خارج بلدهم — سواء كنت ما تزال تقارن بين الوجهات أو بدأت فعليًا في تجهيز طلباتك، يساعدك medvade على رسم خياراتك خطوة بخطوة."
            )}
          </p>
          <p>
            {text(
              "The information on medvade is educational orientation only and is not legal, immigration, financial, employment, or medical advice. Always verify current details with the official licensing body and the individual training program.",
              "المعلومات في medvade إرشادية تعليمية فقط، وليست استشارة قانونية أو متعلقة بالهجرة أو المالية أو التوظيف أو الطب. تحقق دائمًا من التفاصيل الحالية مع جهة الترخيص الرسمية وبرنامج التدريب المعني."
            )}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/roadmap"
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold"
          >
            <Route size={14} />
            {text("Build your roadmap", "ابنِ خريطة مسارك")}
            <NextArrow size={14} />
          </Link>
          <Link
            to="/services"
            className="btn-quiet inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold"
          >
            <Compass size={14} />
            {text("Explore our services", "استكشف خدماتنا")}
          </Link>
          <Link
            to="/community"
            className="btn-quiet inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold"
          >
            <Users size={14} />
            {text("Join the community", "انضم إلى المجتمع")}
          </Link>
        </div>
      </section>
    </article>
  );
}
