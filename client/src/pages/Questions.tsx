import { useUi } from "../lib/useUi";
import { useState } from "react";
import { Link } from "react-router-dom";
import { HelpCircle, Send, Users, X } from "lucide-react";
import { useApp } from "../contexts/AppContext";

export default function Questions() {
  const ui = useUi();
  const { profile } = useApp();
  const [question, setQuestion] = useState("");

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <HelpCircle size={20} />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {ui("Questions")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {ui("Use this space for the questions you want to answer while comparing countries and specialties. When you are ready, share your question through the question and community spaces below.")}
        </p>
        <Link
          to="/community"
          className="btn-quiet mt-4 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold"
          data-testid="link-questions-community"
        >
          <Users size={14} /> {ui("Browse Community discussions")}
        </Link>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-base font-extrabold">{ui("Your next question")}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui("Ask the question that moves your pathway forward.")}
        </p>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={5}
          placeholder={ui("Your next question")}
          aria-label={ui("Your next question")}
          className="mt-4 w-full resize-y rounded-xl border border-border bg-background/60 p-4 text-sm leading-6 outline-hidden focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
          data-testid="textarea-question"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {question
              ? ui("When you are ready, share it with the community.")
              : ui("Start typing to shape your question.")}
          </p>
          <div className="flex items-center gap-2">
            {question && (
              <button
                onClick={() => setQuestion("")}
                className="btn-quiet inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold"
              >
                <X size={12} /> {ui("Clear")}
              </button>
            )}
            <Link
              to="/community"
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs"
              data-testid="button-save-question"
            >
              <Send size={13} /> {ui("Ask the community")}
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card/70 p-5">
        <h3 className="text-sm font-extrabold">{ui("Share with the community")}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {profile.name ? `${profile.name.split(" ")[0]}, ` : ""}{ui("the more context you share, the sharper the community answers can be.")}
        </p>
      </section>
    </div>
  );
}
