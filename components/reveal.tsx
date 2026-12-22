"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import { Bow, Ribbon, Tag } from "./gift";
import { InvalidLink } from "./invalid-link";
import { Burst, prefersCalm, RiseText, usePointerLean } from "./motion";
import { Delivery } from "./santa";

type Result = { receiver: string; budget: string; date: string };
type State =
  | { step: "wrapped" | "loading" | "network-error" | "invalid" | "setup" }
  | { step: "opening" | "open"; result: Result };

const OPENING_MS = 1700;

/** Long names get smaller type so they still fit the tag and the card. */
const nameSize = (name: string) => (name.length > 32 ? "long" : name.length > 14 ? "medium" : "short");

export function Reveal(props: { token: string; giver: string; eventName: string }) {
  const { token, giver, eventName } = props;
  const [state, setState] = useState<State>({ step: "wrapped" });
  const resultRef = useRef<HTMLHeadingElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  usePointerLean(pageRef);

  useEffect(() => {
    if (state.step !== "opening") return;
    const timer = setTimeout(
      () => setState({ step: "open", result: state.result }),
      prefersCalm() ? 0 : OPENING_MS,
    );
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    // The button is gone by now, so move focus to the answer for screen readers.
    if (state.step === "open") resultRef.current?.focus({ preventScroll: true });
  }, [state.step]);

  async function open() {
    if (state.step === "loading") return;
    setState({ step: "loading" });
    try {
      const response = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
        signal: AbortSignal.timeout(15_000),
      });
      if (response.status === 400) return setState({ step: "invalid" });
      if (response.status === 503) {
        const body = await response.json().catch(() => null);
        return setState({ step: body?.error === "setup" ? "setup" : "network-error" });
      }
      if (!response.ok) throw new Error("Request failed");
      setState({ step: "opening", result: (await response.json()) as Result });
    } catch {
      setState({ step: "network-error" });
    }
  }

  if (state.step === "invalid" || state.step === "setup") {
    return <InvalidLink reason={state.step} />;
  }

  const result = "result" in state ? state.result : null;

  return (
    <main className="gift-page delivered" ref={pageRef} data-open={result ? "" : undefined}>
      <span className="gift-flood" aria-hidden="true" />
      <Delivery />
      <p className="gift-event">{eventName}</p>

      <div className="parcel" data-step={state.step}>
        {result && (
          <div className="inside">
            <h2 ref={resultRef} tabIndex={-1}>
              <span className="inside-lead">You’re gifting</span>{" "}
              <span className="inside-name" data-size={nameSize(result.receiver)}>
                <RiseText text={result.receiver} />
              </span>
            </h2>
            <dl>
              <div>
                <dt>Budget</dt>
                <dd>{result.budget}</dd>
              </div>
              <div>
                <dt>Gift exchange</dt>
                <dd>{formatDate(result.date)}</dd>
              </div>
            </dl>
          </div>
        )}
        <div className="flap flap-left" aria-hidden="true">
          <span className="flap-front" />
          <span className="flap-back" />
        </div>
        <div className="flap flap-right" aria-hidden="true">
          <span className="flap-front" />
          <span className="flap-back" />
        </div>
        <Ribbon />
        <Bow />
        {result && <Burst />}
        <Tag>
          <h1 className="tag-name" data-size={nameSize(giver)}>
            Hi {giver}
          </h1>
        </Tag>
      </div>

      <div className="gift-message">
        {result ? (
          <p className="gift-after">
            Keep it a secret! You can open this link again any time to check the name.
          </p>
        ) : (
          <>
            {state.step === "network-error" && (
              <p role="alert">We couldn’t reach the server. Check your connection and try again.</p>
            )}
            <button
              type="button"
              className="button button-large"
              onClick={open}
              aria-disabled={state.step === "loading"}
            >
              {state.step === "loading"
                ? "Untying the ribbon…"
                : state.step === "network-error"
                  ? "Try again"
                  : "Reveal my person"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
