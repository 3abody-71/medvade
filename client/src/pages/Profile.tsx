import { countryName } from "../lib/i18n";
import countries from "../data/countries.json";
import { useUi } from "../lib/useUi";
import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import countrySuggestions from "../data/countrySuggestions.json";
import specialties from "../data/specialties.json";
import { isCountryNameVisible } from "../config/featureVisibility";
import {
  GRADUATION_STATUSES,
  INTERESTS,
  PRIORITIES,
  WORK_STYLES,
  useApp,
  type Profile,
} from "../contexts/AppContext";

const arabicRegions = new Intl.DisplayNames(["ar"], { type: "region" });
function displayCountry(name: string, isArabic: boolean) {
  if (!isArabic) return name;
  const pathway = countries.find(item => item.name === name || item.id === name);
  if (pathway) return countryName(pathway.id, pathway.name, true);
  const match = countrySuggestions.find(item => item.name === name);
  return match ? arabicRegions.of(match.value) ?? name : name;
}

export default function Profile() {
  const ui = useUi();
  const { profile, setProfile, saveProfile, isArabic } = useApp();
  const [saved, setSaved] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);

  const suggestedCountries = useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    const visibleSuggestions = countrySuggestions.filter(c =>
      isCountryNameVisible(c.name)
    );
    if (!q) return visibleSuggestions.slice(0, 8);
    return visibleSuggestions.filter(c =>
      `${c.name} ${c.region} ${displayCountry(c.name, isArabic)} ${ui(c.region)}`.toLowerCase().includes(q)
    );
  }, [countryQuery, isArabic, ui]);

  const update = (patch: Partial<Profile>) => {
    setProfile(p => {
      const next = { ...p, ...patch };
      if ("firstName" in patch || "lastName" in patch) {
        next.name = [next.firstName.trim(), next.lastName.trim()]
          .filter(Boolean)
          .join(" ");
      }
      return next;
    });
    setSaved(false);
  };

  const toggleArrayItem = (
    key: "targetCountries" | "interests" | "priorities",
    value: string
  ) => {
    update({
      [key]: profile[key].includes(value)
        ? profile[key].filter(x => x !== value)
        : [...profile[key], value],
    });
  };

  const handleSave = () => {
    saveProfile();
    setSaved(true);
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="eyebrow">{ui("Your starting point")}</div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {ui("Discover your pathway")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          {ui("Tell us where you are today and what you are working toward. These details power your Personal Career Roadmap and stay editable as your plans change.")}
        </p>
      </div>

      {/* About you */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">{ui("About you")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui("Keep it lightweight. This is your compass, not a CV.")}
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="text-xs font-bold">{ui("First name")}</span>
            <input
              type="text"
              value={profile.firstName}
              onChange={e => update({ firstName: e.target.value })}
              placeholder={ui("Your first name")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-profile-first-name"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Last name")}</span>
            <input
              type="text"
              value={profile.lastName}
              onChange={e => update({ lastName: e.target.value })}
              placeholder={ui("Your last name")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-profile-last-name"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Email")}</span>
            <input
              type="email" dir="ltr"
              value={profile.email}
              onChange={e => update({ email: e.target.value })}
              placeholder="you@example.com"
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-profile-email"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Medical school")}</span>
            <input
              type="text"
              value={profile.medicalSchool}
              onChange={e => update({ medicalSchool: e.target.value })}
              placeholder={ui("University or medical school")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-profile-medical-school"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Current country")}</span>
            <input
              type="text"
              value={profile.currentCountry}
              onChange={e => update({ currentCountry: e.target.value })}
              placeholder={ui("Current country")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-current-country"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Medical school country")}</span>
            <input
              type="text"
              value={profile.medicalSchoolCountry}
              onChange={e => update({ medicalSchoolCountry: e.target.value })}
              placeholder={ui("Country where you studied medicine")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-medical-school-country"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Nationality")}</span>
            <input
              type="text"
              value={profile.nationality}
              onChange={e => update({ nationality: e.target.value })}
              placeholder={ui("Your nationality")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-nationality"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Current year of study")}</span>
            <div className="relative mt-2">
              <select
                value={profile.currentStudyYear}
                onChange={e => update({ currentStudyYear: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-current-study-year"
              >
                <option value="">{ui("Select your year")}</option>
                <option value="Pre-medical / foundation">
                  {ui("Pre-medical / foundation")}
                </option>
                <option value="Year 1">{ui("Year 1")}</option>
                <option value="Year 2">{ui("Year 2")}</option>
                <option value="Year 3">{ui("Year 3")}</option>
                <option value="Year 4">{ui("Year 4")}</option>
                <option value="Year 5">{ui("Year 5")}</option>
                <option value="Year 6">{ui("Year 6")}</option>
                <option value="Internship / foundation year">
                  {ui("Internship / foundation year")}
                </option>
                <option value="Graduated">{ui("Graduated")}</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Monthly residence cost")}</span>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {ui("What you currently pay for housing")}
            </p>
            <input
              type="text"
              inputMode="decimal"
              value={profile.residenceCost}
              onChange={e => update({ residenceCost: e.target.value })}
              placeholder={ui("e.g. 500 USD")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-residence-cost"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Graduation year")}</span>
            <input
              type="text"
              inputMode="numeric"
              value={profile.graduationYear}
              onChange={e => update({ graduationYear: e.target.value })}
              placeholder={ui("e.g. 2026")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-profile-graduation-year"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Graduation status")}</span>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {ui("Select your current stage")}
            </p>
            <div className="relative mt-2">
              <select
                value={profile.graduationStatus}
                onChange={e => update({ graduationStatus: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-graduation-status"
              >
                <option value="">{ui("Graduation status")}</option>
                {GRADUATION_STATUSES.map(s => (
                  <option key={s} value={s}>
                    {ui(s)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Internship status")}</span>
            <div className="relative mt-2">
              <select
                value={profile.internshipStatus}
                onChange={e => update({ internshipStatus: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-internship-status"
              >
                <option value="">{ui("Select internship status")}</option>
                <option value="Not started">{ui("Not started")}</option>
                <option value="In progress">{ui("In progress")}</option>
                <option value="Completed">{ui("Completed")}</option>
                <option value="Not applicable">{ui("Not applicable")}</option>
              </select>
              <ChevronDown size={14} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Internship country")}</span>
            <input
              type="text"
              value={profile.internshipCountry}
              onChange={e => update({ internshipCountry: e.target.value })}
              placeholder={ui("Country where internship was completed")}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background/60 px-3 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="input-internship-country"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold">{ui("Preferred work style")}</span>
            <div className="relative mt-2">
              <select
                value={profile.workStyle}
                onChange={e => update({ workStyle: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              >
                <option value="">{ui("Preferred work style")}</option>
                {WORK_STYLES.map(s => (
                  <option key={s} value={s}>
                    {ui(s)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-bold">{ui("Desired medical specialty")}</span>
            <div className="relative mt-2">
              <select
                value={profile.targetSpecialty}
                onChange={e => update({ targetSpecialty: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-target-specialty"
              >
                <option value="">{ui("Select a specialty")}</option>
                {specialties.map(specialty => (
                  <option key={specialty.id} value={specialty.name}>
                    {ui(specialty.name)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-bold">{ui("Language proficiency")}</span>
            <div className="relative mt-2">
              <select
                value={profile.languageProficiency}
                onChange={e => update({ languageProficiency: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-language-proficiency"
              >
                <option value="">{ui("Select your level")}</option>
                <option value="Beginner">{ui("Beginner")}</option>
                <option value="Intermediate">{ui("Intermediate")}</option>
                <option value="Advanced / fluent">{ui("Advanced / fluent")}</option>
                <option value="Native or professionally educated">
                  {ui("Native or professionally educated")}
                </option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-bold">{ui("Career timeline")}</span>
            <div className="relative mt-2">
              <select
                value={profile.careerTimeline}
                onChange={e => update({ careerTimeline: e.target.value })}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background/60 ps-3 pe-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                data-testid="select-career-timeline"
              >
                <option value="">{ui("Choose a planning horizon")}</option>
                <option value="Within 12 months">{ui("Within 12 months")}</option>
                <option value="1–3 years">{ui("1–3 years")}</option>
                <option value="3–5 years">{ui("3–5 years")}</option>
                <option value="5+ years">{ui("5+ years")}</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
            </div>
          </label>
        </div>
      </section>

      {/* Roadmap evidence */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">{ui("Roadmap evidence")}</h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {ui("Add what you have already completed. The roadmap uses these signals to calculate a real starting point; it will not assume an exam or qualification you have not recorded.")}
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-bold">{ui("Completed licensing exams")}</span>
            <textarea
              value={profile.completedLicensingExams}
              onChange={e =>
                update({ completedLicensingExams: e.target.value })
              }
              placeholder={ui("e.g. MCCQE Part I, PLAB 1, USMLE Step 1")}
              rows={3}
              className="mt-2 w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="textarea-completed-exams"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold">
              {ui("Professional qualifications")}
            </span>
            <textarea
              value={profile.professionalQualifications}
              onChange={e =>
                update({ professionalQualifications: e.target.value })
              }
              placeholder={ui("Registration, certificates, postgraduate qualifications")}
              rows={3}
              className="mt-2 w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              data-testid="textarea-professional-qualifications"
            />
          </label>
        </div>
      </section>

      {/* Where you are looking */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">{ui("Where you are looking")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui("Choose as many as you are genuinely considering.")}
        </p>

        <div className="relative mt-4">
          <Search
            size={14}
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={countryQuery}
            onChange={e => setCountryQuery(e.target.value)}
            onFocus={() => setCountryOpen(true)}
            onBlur={() => setTimeout(() => setCountryOpen(false), 150)}
            placeholder={ui("Type to filter, or pick from the available countries.")}
            className="h-10 w-full rounded-lg border border-border bg-background/60 pl-9 pr-9 text-sm outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          />
          {countryQuery && (
            <button
              onClick={() => setCountryQuery("")}
              className="icon-button absolute end-0 top-1/2 h-8 w-8 -translate-y-1/2"
              aria-label={ui("Clear search")}
            >
              <X size={13} />
            </button>
          )}

          {countryOpen && (
            <div className="absolute z-20 mt-1.5 max-h-56 w-full overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg">
              {suggestedCountries.map(c => {
                const selected = profile.targetCountries.includes(c.name);
                return (
                  <button
                    key={c.value}
                    type="button"
                    onMouseDown={e => {
                      e.preventDefault();
                      toggleArrayItem("targetCountries", c.name);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-start text-sm hover:bg-accent ${selected ? "bg-secondary/60" : ""}`}
                  >
                    <span>
                      {displayCountry(c.name, isArabic)}{" "}
                      <span className="text-[10px] text-muted-foreground">
                        {ui(c.region)}
                      </span>
                    </span>
                    {selected && <Check size={13} className="text-primary" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.targetCountries.map(name => (
            <span
              key={name}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-bold"
            >
              {displayCountry(name, isArabic)}
              <button
                onClick={() => toggleArrayItem("targetCountries", name)}
                aria-label={isArabic ? `إزالة ${displayCountry(name, true)}` : `Remove ${name}`}
              >
                <X size={11} />
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* What pulls you in */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">{ui("What pulls you in")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui("Interests are signals, not commitments.")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {INTERESTS.map(interest => {
            const selected = profile.interests.includes(interest);
            return (
              <button
                key={interest}
                onClick={() => toggleArrayItem("interests", interest)}
                className={`choice text-xs font-bold ${selected ? "selected" : ""}`}
                data-testid={`button-interest-${interest.toLowerCase().replace(" ", "-")}`}
              >
                {ui(interest)}
              </button>
            );
          })}
        </div>
      </section>

      {/* What should shape the decision */}
      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">
          {ui("What should shape the decision?")}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui("Pick the priorities you want to keep visible.")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRIORITIES.map(priority => {
            const selected = profile.priorities.includes(priority);
            return (
              <button
                key={priority}
                onClick={() => toggleArrayItem("priorities", priority)}
                className={`choice text-xs font-bold ${selected ? "selected" : ""}`}
                data-testid={`button-priority-${priority.toLowerCase().replace(" ", "-")}`}
              >
                {ui(priority)}
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky save bar */}
      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-5 py-4 shadow-lg backdrop-blur">
        <p className="text-xs text-muted-foreground">
          {saved
            ? ui("Your profile is up to date.")
            : ui("You can revisit this whenever your thinking changes.")}
        </p>
        <button
          onClick={handleSave}
          className="btn-primary rounded-lg px-5 py-2.5 text-xs"
          data-testid="button-save-profile"
        >
          {ui("Save profile")}
        </button>
      </div>
    </div>
  );
}
