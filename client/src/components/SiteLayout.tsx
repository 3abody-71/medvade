import { useUi } from "../lib/useUi";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Menu,
  X,
  Moon,
  Sun,
  Stethoscope,
  Users,
  Info,
  ShieldCheck,
  Compass,
  HelpCircle,
  GraduationCap,
  Languages,
  Route,
} from "lucide-react";
import { assetPath } from "../lib/assetPath";
import { useAuth } from "../contexts/AuthContext";
import { LANGUAGE_LABELS, useApp } from "../contexts/AppContext";
import { FEATURE_VISIBILITY } from "../config/featureVisibility";
import SocialIcon from "./SocialIcons";
import { SITE_CONTACT, SOCIAL_LINKS } from "../config/site";

const NAV_ITEMS = [
  { href: "/", label: "Countries", icon: Stethoscope, enabled: true },
  {
    href: "/explore",
    label: "Specialties",
    icon: Compass,
    enabled: FEATURE_VISIBILITY.specialties,
  },
  {
    href: "/questions",
    label: "Questions",
    icon: HelpCircle,
    enabled: FEATURE_VISIBILITY.questions,
  },
  {
    href: "/mentors",
    label: "Mentors",
    icon: GraduationCap,
    enabled: FEATURE_VISIBILITY.mentors,
  },
  {
    href: "/roadmap",
    label: "Career Roadmap",
    icon: Route,
    enabled: true,
  },
  { href: "/community", label: "Community", icon: Users, enabled: true },
];

const NAV_LABELS: Record<string, string> = {
  Countries: "الدول",
  Specialties: "التخصصات",
  Questions: "الأسئلة",
  Mentors: "المرشدون",
  "Career Roadmap": "خريطة المسار المهني",
  Community: "المجتمع",
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ui = useUi();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => window.localStorage.getItem("medvade-theme") === "dark",
  );
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { language, setLanguage, isArabic } = useApp();
  const text = (english: string, arabic: string) =>
    isArabic ? arabic : english;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("medvade-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isActive = (path: string) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  const changeLanguage = (nextLanguage: "en" | "ar") => {
    setMobileOpen(false);
    setLanguage(nextLanguage);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header
        className={`topbar ${scrolled ? "shadow-sm" : ""}`}
        data-testid="topbar"
      >
        <div className="mx-auto flex h-[68px] max-w-[1450px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            className="topbar-brand flex items-center gap-3"
            data-testid="link-logo"
          >
            <img
              src={assetPath("/assets/media/medvade-logo-v2.png")}
              alt="medvade"
              className="topbar-brand-logo notranslate h-10 w-auto max-w-[190px] object-contain"
            />
          </Link>

          <nav className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV_ITEMS.filter(item => item.enabled).map(
              ({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className={`topbar-link inline-flex items-center gap-2 ${isActive(href) ? "active" : ""}`}
                  data-testid={`link-nav-${label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <span className="nav-icon grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-secondary/70">
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  {isArabic ? NAV_LABELS[label] : label}
                </Link>
              )
            )}
          </nav>

          <div className="topbar-header-actions flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="notranslate inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-bold text-muted-foreground hover:border-primary hover:text-primary sm:px-3"
              onClick={() => changeLanguage(language === "en" ? "ar" : "en")}
              aria-label={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              title={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              data-testid="button-language-toggle"
            >
              <Languages size={15} />
              <span className="topbar-language-label">
                {language === "en" ? LANGUAGE_LABELS.ar : LANGUAGE_LABELS.en}
              </span>
            </button>
            <button
              type="button"
              className="icon-button"
              onClick={() => setDarkMode(value => !value)}
              aria-label={
                darkMode
                  ? text("Switch to light mode", "التبديل إلى الوضع الفاتح")
                  : text("Switch to dark mode", "التبديل إلى الوضع الداكن")
              }
              aria-pressed={darkMode}
              title={
                darkMode
                  ? text("Switch to light mode", "التبديل إلى الوضع الفاتح")
                  : text("Switch to dark mode", "التبديل إلى الوضع الداكن")
              }
              data-testid="button-theme-toggle"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
                >
                  <User size={15} />
                  {text("My profile", "ملفي الشخصي")}
                </Link>
                <button
                  className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
                  onClick={() => void signOut()}
                >
                  {text("Sign out", "تسجيل الخروج")}
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="btn-quiet hidden items-center gap-2 rounded-lg px-4 py-2 text-sm sm:inline-flex"
              >
                <User size={15} />
                {text("Sign in", "تسجيل الدخول")}
              </Link>
            )}
            <button
              className="icon-button lg:hidden"
              data-testid="button-mobile-menu"
              onClick={() => setMobileOpen(v => !v)}
              aria-label={ui("Menu")}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-card lg:hidden">
            <nav className="mx-auto flex max-w-[1450px] flex-col px-4 py-3">
              {NAV_ITEMS.filter(item => item.enabled).map(
                ({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    to={href}
                    className={`topbar-link flex items-center gap-3 rounded-lg px-3 py-3 ${isActive(href) ? "active" : ""}`}
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary/70">
                      <Icon size={16} strokeWidth={2} />
                    </span>
                    {isArabic ? NAV_LABELS[label] : label}
                  </Link>
                )
              )}
              <Link
                to={user ? "/profile" : "/auth"}
                className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3"
              >
                <User size={16} />
                {user
                  ? text("My account", "حسابي")
                  : text(
                      "Sign in / Create account",
                      "تسجيل الدخول / إنشاء حساب"
                    )}
              </Link>
              {user && (
                <button
                  onClick={() => void signOut()}
                  className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-start"
                >
                  {text("Sign out", "تسجيل الخروج")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDarkMode(value => !value)}
                className="topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-start"
                aria-pressed={darkMode}
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                {darkMode
                  ? text("Light mode", "الوضع الفاتح")
                  : text("Dark mode", "الوضع الداكن")}
              </button>
              <button
                type="button"
                onClick={() => changeLanguage(language === "en" ? "ar" : "en")}
                className="notranslate topbar-link flex items-center gap-3 rounded-lg px-3 py-3 text-start"
                aria-label={text("Switch to Arabic", "التبديل إلى الإنجليزية")}
              >
                <Languages size={16} />
                {text("العربية", "English")}
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1450px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>

      <footer className="footer-navy border-t border-border">
        <div className="mx-auto flex max-w-[1450px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-10">
          <div className="footer-grid">
            {/* Column 1 — Brand: logo + description */}
            <div className="footer-brand">
              <Link
                to="/"
                className="inline-flex items-center gap-3"
                data-testid="link-footer-logo"
                aria-label={text("medvade — Home", "medvade — الرئيسية")}
              >
                <img
                  src={assetPath("/assets/media/medvade-logo-v2.png")}
                  alt="medvade"
                  className="notranslate h-9 w-auto max-w-[170px] object-contain"
                />
              </Link>
              <p className="mt-4 max-w-xs text-xs leading-5 text-muted-foreground">
                {text(
                  "medvade is your mentor for medical residency abroad — clearer country pathways for medical graduates, from first comparison to the next practical step.",
                  "medvade هو مرشدك للإقامة الطبية في الخارج — مسارات أوضح للأطباء والخريجين الطبيين، من المقارنة الأولى إلى الخطوة العملية التالية."
                )}
              </p>
            </div>

            {/* Column 2 — Browse */}
            <nav className="footer-column" aria-label={text("Browse", "تصفح")}>
              <h2 className="footer-heading">
                <Compass size={15} /> {text("Browse", "تصفح")}
              </h2>
              <Link
                to="/"
                className="footer-link"
                data-testid="link-footer-home"
              >
                {text("Home", "الرئيسية")}
              </Link>
              <Link
                to="/about"
                className="footer-link"
                data-testid="link-footer-about"
              >
                {text("About Us", "من نحن")}
              </Link>
              <Link
                to="/services"
                className="footer-link"
                data-testid="link-footer-services"
              >
                {text("Services", "خدماتنا")}
              </Link>
              <Link
                to="/roadmap"
                className="footer-link"
                data-testid="link-footer-roadmap"
              >
                {text("Career Roadmap", "خريطة المسار المهني")}
              </Link>
              <Link
                to="/community"
                className="footer-link"
                data-testid="link-footer-community"
              >
                {text("Community", "المجتمع")}
              </Link>
              <Link
                to={user ? "/profile" : "/auth"}
                className="footer-link"
                data-testid="link-footer-account"
              >
                {user
                  ? text("My profile", "ملفي الشخصي")
                  : text("Sign in", "تسجيل الدخول")}
              </Link>
            </nav>

            {/* Column 3 — Legal */}
            <nav className="footer-column" aria-label={text("Legal", "قانوني")}>
              <h2 className="footer-heading">
                <ShieldCheck size={15} /> {text("Legal", "قانوني")}
              </h2>
              <Link
                to="/privacy"
                className="footer-link"
                data-testid="link-footer-privacy"
              >
                {text("Privacy Policy", "سياسة الخصوصية")}
              </Link>
              <Link
                to="/privacy#terms"
                className="footer-link"
                data-testid="link-footer-terms"
              >
                {text("Terms of Use", "شروط الاستخدام")}
              </Link>
              <Link
                to="/privacy#disclaimer"
                className="footer-link"
                data-testid="link-footer-disclaimer"
              >
                {text("Educational Disclaimer", "إخلاء المسؤولية التعليمية")}
              </Link>
            </nav>

            {/* Column 4 — Contact Us + socials */}
            <div className="footer-column">
              <h2 className="footer-heading">
                <Mail size={15} /> {text("Contact Us", "تواصل معنا")}
              </h2>
              <a
                href={`mailto:${SITE_CONTACT.email}`}
                className="footer-link break-all"
                data-testid="link-footer-email"
              >
                <Mail size={14} className="shrink-0" />
                {SITE_CONTACT.email}
              </a>
              <a
                href={SITE_CONTACT.phoneHref}
                className="footer-link"
                data-testid="link-footer-phone"
              >
                <Phone size={14} className="shrink-0" />
                <span dir="ltr">{SITE_CONTACT.phoneDisplay}</span>
              </a>
              <div
                className="footer-socials"
                aria-label={text("Follow medvade", "تابع medvade")}
              >
                {SOCIAL_LINKS.map(social => (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-social-link"
                    aria-label={`medvade ${text("on", "على")} ${social.label}`}
                    title={`medvade ${text("on", "على")} ${social.label}`}
                    data-testid={`link-footer-social-${social.id}`}
                  >
                    <SocialIcon id={social.id} size={16} />
                  </a>
                ))}
              </div>
              <p className="text-[11px] leading-5 text-muted-foreground">
                {text(
                  "Follow medvade for pathway updates and community news.",
                  "تابع medvade لمتابعة تحديثات المسارات وأخبار المجتمع."
                )}
              </p>
            </div>
          </div>

          <div className="border-t border-border pt-5">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <p className="text-[11px] leading-5 text-muted-foreground">
                {text(
                  "For education only. Verify every detail with the official licensing body.",
                  "لأغراض تعليمية فقط. تحقق من كل التفاصيل مع جهة الترخيص الرسمية."
                )}
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href={`mailto:${SITE_CONTACT.email}`}
                  className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                  data-testid="link-footer-contact"
                >
                  <Mail size={14} />
                  {SITE_CONTACT.email}
                </a>
                <a
                  href={SITE_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
                  data-testid="link-footer-phone-bar"
                >
                  <Phone size={14} />
                  <span dir="ltr">{SITE_CONTACT.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
