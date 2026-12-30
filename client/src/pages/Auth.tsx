import { useUi } from "../lib/useUi";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Check,
  Apple,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

const authRedirectUrl = new URL(
  "auth",
  new URL(import.meta.env.BASE_URL, window.location.origin),
).toString();
type Mode = "sign-in" | "sign-up" | "reset";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-normal outline-none ring-primary transition focus:ring-2";
const selectClass = `${inputClass} appearance-none`;

export default function Auth() {
  const ui = useUi();
  const { user, configured } = useAuth();
  const { setProfile } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedMode = params.get("mode");
  const [mode, setMode] = useState<Mode>(
    requestedMode === "reset"
      ? "reset"
      : requestedMode === "sign-up"
        ? "sign-up"
        : "sign-in",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [medicalSchool, setMedicalSchool] = useState("");
  const [currentStudyYear, setCurrentStudyYear] = useState("");
  const [countryOfStudy, setCountryOfStudy] = useState("");
  const [nationality, setNationality] = useState("");
  const [expectedGraduationYear, setExpectedGraduationYear] = useState("");
  const [targetCountry, setTargetCountry] = useState("");
  const [mainGoal, setMainGoal] = useState("");
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    const raw = localStorage.getItem("medvade-onboarding-draft");
    if (!raw) return;
    try {
      const draft = JSON.parse(raw) as Partial<{
        firstName: string;
        lastName: string;
        email: string;
        medicalSchool: string;
        currentStudyYear: string;
        countryOfStudy: string;
        nationality: string;
        expectedGraduationYear: string;
        targetCountry: string;
        mainGoal: string;
      }>;
      setProfile((previous) => ({
        ...previous,
        name: [draft.firstName, draft.lastName].filter(Boolean).join(" "),
        firstName: draft.firstName || previous.firstName,
        lastName: draft.lastName || previous.lastName,
        email: user.email || draft.email || previous.email,
        medicalSchool: draft.medicalSchool || previous.medicalSchool,
        currentStudyYear: draft.currentStudyYear || previous.currentStudyYear,
        currentCountry: draft.countryOfStudy || previous.currentCountry,
        nationality: draft.nationality || previous.nationality,
        graduationYear:
          draft.expectedGraduationYear || previous.graduationYear,
        targetCountries: draft.targetCountry
          ? [draft.targetCountry]
          : previous.targetCountries,
        mainGoal: draft.mainGoal || previous.mainGoal,
      }));
      localStorage.removeItem("medvade-onboarding-draft");
    } catch {
      localStorage.removeItem("medvade-onboarding-draft");
    }
  }, [user, setProfile]);

  if (user) {
    return (
      <section className="mx-auto max-w-xl py-12">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto text-primary" size={42} />
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {ui("Signed in")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            {ui("Welcome back to medvade")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">{user.email}</p>
          <button
            className="btn-primary mt-7 rounded-xl px-5 py-3 text-sm"
            onClick={() => navigate("/profile")}
          >
            {ui("Open my profile")}
          </button>
        </div>
      </section>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) {
      setError(
        "Authentication is not configured yet. Add the Supabase variables to the GitHub Pages workflow.",
      );
      return;
    }
    if (mode === "sign-up" && !consent) {
      setError("Please accept the Terms of Use and Privacy Policy to continue.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email,
          { redirectTo: `${authRedirectUrl}?mode=reset` },
        );
        if (resetError) throw resetError;
        setMessage("Check your email for a secure password reset link.");
      } else if (mode === "sign-up") {
        const fullName = [firstName.trim(), lastName.trim()]
          .filter(Boolean)
          .join(" ");
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: fullName,
              first_name: firstName,
              last_name: lastName,
              medical_school: medicalSchool,
              current_study_year: currentStudyYear,
              country_of_study: countryOfStudy,
              nationality,
              expected_graduation_year: expectedGraduationYear,
              target_country: targetCountry,
              main_goal: mainGoal,
              consent_accepted_at: new Date().toISOString(),
            },
          },
        });
        if (signUpError) throw signUpError;
        setProfile((previous) => ({
          ...previous,
          name: fullName,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email,
          medicalSchool,
          currentStudyYear,
          currentCountry: countryOfStudy,
          nationality,
          graduationYear: expectedGraduationYear,
          targetCountries: targetCountry ? [targetCountry] : [],
          mainGoal,
        }));
        setMessage(
          data.session
            ? "Your account is ready. Your pathway profile has been saved."
            : "Check your email to confirm your account, then sign in to continue.",
        );
        if (data.session) navigate("/profile");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        navigate("/profile");
      }
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const startOAuth = async (provider: "google" | "apple") => {
    if (!supabase) return;
    setError("");
    setMessage("");
    if (mode === "sign-up" && !consent) {
      setError("Please accept the Terms of Use and Privacy Policy first.");
      return;
    }
    if (mode === "sign-up") {
      localStorage.setItem(
        "medvade-onboarding-draft",
        JSON.stringify({
          firstName,
          lastName,
          email,
          medicalSchool,
          currentStudyYear,
          countryOfStudy,
          nationality,
          expectedGraduationYear,
          targetCountry,
          mainGoal,
        }),
      );
    }
    setBusy(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: authRedirectUrl },
      });
      if (oauthError) throw oauthError;
    } catch (caught) {
      setBusy(false);
      const errorMessage =
        caught instanceof Error ? caught.message : "Something went wrong. Please try again.";
      setError(
        provider === "apple" && /unsupported provider|provider.*(disabled|not enabled)/i.test(errorMessage)
          ? "Apple sign-in is not enabled yet. Please use Google or email sign-in while Apple is being configured."
          : errorMessage,
      );
    }
  };

  const title =
    mode === "sign-up"
      ? ui("Create your medvade account")
      : mode === "reset"
        ? ui("Reset your password")
        : ui("Sign in to medvade");
  const subtitle =
    mode === "sign-up"
      ? ui("Build a private pathway profile so your next steps are easier to plan.")
      : mode === "reset"
        ? ui("We will send a secure reset link to your email.")
        : ui("Continue planning your medical pathway.");

  return (
    <section className="mx-auto grid max-w-6xl gap-8 py-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:py-12">
      <div className="lg:sticky lg:top-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
        >
          <ArrowLeft size={15} /> {ui("Back to medvade")}
        </Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.18em] text-primary">
          {ui("Your private pathway space")}
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-extrabold tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">
          {subtitle}
        </p>
        <div className="mt-8 grid gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-primary" size={19} />
            {ui("Secure account and private profile data")}
          </div>
          <div className="flex items-center gap-3">
            <KeyRound className="text-primary" size={19} />
            {ui("Your plan works across your devices")}
          </div>
          <div className="flex items-center gap-3">
            <GraduationCap className="text-primary" size={19} />
            {ui("Guidance built around your medical journey")}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        {mode === "sign-up" && (
          <div className="mb-7 flex items-center gap-3 rounded-2xl bg-secondary/60 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check size={17} />
            </span>
            <div>
              <p className="text-sm font-extrabold">{ui("A few details, a clearer route")}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {ui("Your answers personalize your pathway workspace.")}
              </p>
            </div>
          </div>
        )}
        {!configured && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            {ui("Authentication is waiting for the GitHub Pages environment variables.")}
          </div>
        )}
        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {ui(error)}
          </div>
        )}
        {message && (
          <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {ui(message)}
          </div>
        )}

        <form onSubmit={submit} className="space-y-7">
          {mode === "sign-up" && (
            <>
              <fieldset className="space-y-4">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <UserRound size={18} className="text-primary" /> {ui("Basic information")}
                </legend>
                <p className="text-xs leading-5 text-muted-foreground">
                  {ui("Use the name you want to see in your medvade workspace.")}
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">
                    {ui("First name")}
                    <input required className={inputClass} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={ui("e.g. Sara")} autoComplete="given-name" />
                  </label>
                  <label className="block text-sm font-bold">
                    {ui("Last name")}
                    <input required className={inputClass} value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder={ui("e.g. Ahmed")} autoComplete="family-name" />
                  </label>
                </div>
              </fieldset>

              <fieldset className="space-y-4 border-t border-border pt-7">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <Mail size={18} className="text-primary" /> {ui("Account details")}
                </legend>
                <label className="block text-sm font-bold">
                  {ui("Email address")}
                  <input required type="email" dir="ltr" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
                </label>
                <label className="block text-sm font-bold">
                  {ui("Create a password")}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">{ui("At least 6 characters")}</span>
                  <input required minLength={6} type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={ui("Create a secure password")} autoComplete="new-password" />
                </label>
                <div className="relative flex items-center gap-3 py-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> {ui("or")} <span className="h-px flex-1 bg-border" />
                </div>
                <button type="button" disabled={busy || !configured} onClick={() => void startOAuth("google")} className="btn-quiet inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-extrabold text-[#4285F4] shadow-sm">G</span>
                  {ui("Continue with Google")}
                </button>
                <button type="button" disabled={busy || !configured} onClick={() => void startOAuth("apple")} className="btn-quiet inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60">
                  <Apple size={17} aria-hidden="true" />
                  {ui("Continue with Apple")}
                </button>
                <p className="text-center text-xs text-muted-foreground">{ui("You can complete or update your pathway profile after sign-in.")}</p>
              </fieldset>

              <fieldset className="space-y-4 border-t border-border pt-7">
                <legend className="flex items-center gap-2 text-base font-extrabold">
                  <GraduationCap size={18} className="text-primary" /> {ui("Medical student profile")}
                </legend>
                <p className="text-xs leading-5 text-muted-foreground">
                  {ui("This helps us organize the right pathway context for you.")}
                </p>
                <label className="block text-sm font-bold">
                  {ui("Medical school")}
                  <input required className={inputClass} value={medicalSchool} onChange={(e) => setMedicalSchool(e.target.value)} placeholder={ui("University or medical school")} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold">
                    {ui("Current year")}
                    <select required className={selectClass} value={currentStudyYear} onChange={(e) => setCurrentStudyYear(e.target.value)}>
                      <option value="">{ui("Select your year")}</option>
                      <option value="Pre-medical / foundation">{ui("Pre-medical / foundation")}</option>
                      <option value="Year 1">{ui("Year 1")}</option><option value="Year 2">{ui("Year 2")}</option><option value="Year 3">{ui("Year 3")}</option><option value="Year 4">{ui("Year 4")}</option><option value="Year 5">{ui("Year 5")}</option><option value="Year 6">{ui("Year 6")}</option>
                      <option value="Internship / foundation year">{ui("Internship / foundation year")}</option><option value="Graduated">{ui("Graduated")}</option>
                    </select>
                  </label>
                  <label className="block text-sm font-bold">
                    {ui("Country of study")}
                    <input required className={inputClass} value={countryOfStudy} onChange={(e) => setCountryOfStudy(e.target.value)} placeholder={ui("Where you study medicine")} />
                  </label>
                  <label className="block text-sm font-bold">
                    {ui("Nationality")}
                    <input required className={inputClass} value={nationality} onChange={(e) => setNationality(e.target.value)} placeholder={ui("Your nationality")} autoComplete="country-name" />
                  </label>
                  <label className="block text-sm font-bold">
                    {ui("Expected graduation year")}
                    <input required inputMode="numeric" pattern="[0-9]{4}" className={inputClass} value={expectedGraduationYear} onChange={(e) => setExpectedGraduationYear(e.target.value)} placeholder={ui("e.g. 2028")} />
                  </label>
                  <label className="block text-sm font-bold sm:col-span-2">
                    {ui("Target country")}
                    <input required className={inputClass} value={targetCountry} onChange={(e) => setTargetCountry(e.target.value)} placeholder={ui("Where you hope to train or work")} />
                  </label>
                  <label className="block text-sm font-bold sm:col-span-2">
                    {ui("Main goal")}
                    <select required className={selectClass} value={mainGoal} onChange={(e) => setMainGoal(e.target.value)}>
                      <option value="">{ui("Choose your main goal")}</option>
                      <option value="Compare countries and choose a pathway">{ui("Compare countries and choose a pathway")}</option>
                      <option value="Understand licensing and exams">{ui("Understand licensing and exams")}</option>
                      <option value="Find a residency or training route">{ui("Find a residency or training route")}</option>
                      <option value="Plan immigration and relocation steps">{ui("Plan immigration and relocation steps")}</option>
                      <option value="Build a stronger application profile">{ui("Build a stronger application profile")}</option>
                    </select>
                  </label>
                </div>
              </fieldset>

              <label className="flex items-start gap-3 border-t border-border pt-7 text-sm leading-6">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-primary" />
                <span>
                  {ui("I agree to the")} <Link className="font-bold text-primary hover:underline" to="/privacy#terms">{ui("Terms of Use")}</Link> {ui("and acknowledge the")} <Link className="font-bold text-primary hover:underline" to="/privacy">{ui("Privacy Policy")}</Link>{ui(". I understand that medvade provides educational pathway information, not legal, immigration, employment, financial, or medical advice.")}
                </span>
              </label>
            </>
          )}

          {mode !== "sign-up" && (
            <>
              <label className="block text-sm font-bold">
                {ui("Email address")}
                <input required type="email" dir="ltr" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </label>
              {mode !== "reset" && (
                <label className="block text-sm font-bold">
                  {ui("Password")}
                  <input required minLength={6} type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={ui("Your password")} autoComplete="current-password" />
                </label>
              )}
            </>
          )}

          <button disabled={busy || !configured} className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60" type="submit">
            {busy && <Loader2 size={16} className="animate-spin" />}
            {mode === "sign-up" ? <>{ui("Create my account")} <ArrowRight size={16} /></> : mode === "reset" ? ui("Send reset link") : ui("Sign in")}
          </button>
        </form>

        {mode === "sign-in" && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-muted-foreground"><span className="h-px flex-1 bg-border" />{ui("or")}<span className="h-px flex-1 bg-border" /></div>
            <button type="button" disabled={busy || !configured} className="btn-quiet inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60" onClick={() => void startOAuth("google")}>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-xs font-extrabold text-[#4285F4] shadow-sm">G</span>
              {ui("Continue with Google")}
            </button>
            <button type="button" disabled={busy || !configured} className="btn-quiet mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60" onClick={() => void startOAuth("apple")}>
              <Apple size={17} aria-hidden="true" />
              {ui("Continue with Apple")}
            </button>
          </>
        )}
        <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-border pt-5 text-sm font-bold">
          {mode === "sign-in" && <><button type="button" className="text-primary hover:underline" onClick={() => setMode("reset")}>{ui("Forgot password?")}</button><button type="button" className="text-primary hover:underline" onClick={() => setMode("sign-up")}>{ui("Create account")}</button></>}
          {mode === "sign-up" && <button type="button" className="text-primary hover:underline" onClick={() => setMode("sign-in")}>{ui("Already have an account? Sign in")}</button>}
          {mode === "reset" && <button type="button" className="text-primary hover:underline" onClick={() => setMode("sign-in")}>{ui("Back to sign in")}</button>}
        </div>
        {mode === "sign-in" && (
          <button type="button" disabled={busy || !configured || !email} className="btn-quiet mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60" onClick={async () => {
            if (!supabase || !email) return;
            setError(""); setMessage(""); setBusy(true);
            const { error: linkError } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: authRedirectUrl } });
            setBusy(false);
            if (linkError) setError(linkError.message); else setMessage("Login link sent. Check your email and open the link on this device.");
          }}>{ui("Send me a login link")}</button>
        )}
      </div>
    </section>
  );
}
