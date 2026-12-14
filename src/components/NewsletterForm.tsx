"use client";
import { useEffect, useId } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { useNewsletterSubscribe } from "@/hooks/useNewsletterSubscribe";
import { track } from "@vercel/analytics/react";

export default function NewsletterForm({ source }: { source?: "grader" | "roast" }) {
  const id = useId();
  const { email, state, errorMsg, handleEmailChange, submit } =
    useNewsletterSubscribe(source ? `${source}-tool` : "website");

  useEffect(() => {
    if (source && state === "success") {
      track("newsletter_subscribe", { source: `${source}-result` });
    }
  }, [source, state]);

  return (
    <div className="mm-subscribe">
      {state === "success" ? (
        <div className="mm-subscribe-success" role="status">
          <Check size={22} />
          <p>Thanks for subscribing. Check your inbox for the next step.</p>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={state === "loading"}>
          <label htmlFor={id}>Your email address</label>
          <div className="mm-subscribe-inputs">
            <input
              id={id}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              required
              disabled={state === "loading"}
              aria-invalid={state === "error"}
              aria-describedby={state === "error" ? `${id}-error` : undefined}
            />
            <button
              className="mm-button mm-button-blue"
              type="submit"
              disabled={state === "loading"}
            >
              {state === "loading" ? "Subscribing…" : source ? "Subscribe" : "Count me in"}
              <ArrowUpRight size={18} />
            </button>
          </div>
          {state === "error" && (
            <p className="mm-subscribe-error" role="alert" id={`${id}-error`}>
              {errorMsg}
            </p>
          )}
          <p className="mm-subscribe-note">
            Occasional emails. Unsubscribe anytime.{" "}
            <a href="/privacy">Privacy</a>.
          </p>
        </form>
      )}
    </div>
  );
}
