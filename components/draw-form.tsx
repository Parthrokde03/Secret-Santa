"use client";

import { type RefObject, type SubmitEvent, useRef, useState } from "react";
import type { Draw } from "@/lib/saved-events";
import { RiseText } from "./motion";
import {
  type DrawErrors,
  MAX_BUDGET_CHARS,
  MAX_EVENT_CHARS,
  MAX_NAMES,
  MIN_NAMES,
  parseNames,
  validateDraw,
} from "@/lib/validation";

export type FormValues = { eventName: string; budget: string; date: string; names: string };

type Props = {
  values: FormValues;
  onChange: (values: FormValues) => void;
  /** `from` is the button, so the page can change from there. */
  onCreated: (draw: Draw, from: Element | null) => void | Promise<void>;
  onBusy: (busy: boolean) => void;
  isRedraw: boolean;
  backHref?: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
};

const FIELD_ORDER = ["eventName", "budget", "date", "names"] as const;

function localToday(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function DrawForm({
  values,
  onChange,
  onCreated,
  onBusy,
  isRedraw,
  backHref,
  headingRef,
}: Props) {
  const [errors, setErrors] = useState<DrawErrors>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const count = parseNames(values.names).length;

  function update(field: keyof FormValues, value: string) {
    onChange({ ...values, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function showErrors(next: DrawErrors) {
    setErrors(next);
    const first = FIELD_ORDER.find((field) => next[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFailure("");

    const result = validateDraw({ ...values, names: parseNames(values.names) }, localToday());
    if (!result.ok) return showErrors(result.errors);
    setErrors({});
    setBusy(true);
    onBusy(true);

    try {
      const response = await fetch("/api/draw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
        signal: AbortSignal.timeout(30_000),
      });
      const body = await response.json().catch(() => null);
      if (response.ok && body) {
        const button = formRef.current?.querySelector("button[type=submit]") ?? null;
        return await onCreated(body as Draw, button);
      }
      if (body?.error === "validation") return showErrors(body.errors as DrawErrors);
      setFailure(
        body?.error === "setup"
          ? `${body.message} Follow the README to set it, then try again.`
          : "The draw didn’t go through. Please try again.",
      );
    } catch {
      setFailure("We couldn’t reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  const describe = (field: keyof FormValues, hint?: string) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": [errors[field] && `${field}-error`, hint].filter(Boolean).join(" ") || undefined,
  });
  const errorText = (field: keyof FormValues) =>
    errors[field] && (
      <p className="field-error" id={`${field}-error`}>
        {errors[field]}
      </p>
    );

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      <h1 ref={headingRef} tabIndex={-1}>
        <RiseText text={isRedraw ? "Draw this event again" : "Set up your Secret Santa"} />
      </h1>
      <p className="lede">
        {isRedraw
          ? "Your current links stay as they are until you create this draw. After that, everyone must use the new links."
          : "Add everyone’s names and we’ll match them. You’ll get one private link to send to each person."}
      </p>

      <div className="field">
        <label htmlFor="eventName">Event name</label>
        <input
          id="eventName"
          name="eventName"
          value={values.eventName}
          onChange={(e) => update("eventName", e.target.value)}
          maxLength={MAX_EVENT_CHARS}
          autoComplete="off"
          {...describe("eventName")}
        />
        {errorText("eventName")}
      </div>

      <div className="field-pair">
        <div className="field">
          <label htmlFor="budget">Budget</label>
          <input
            id="budget"
            name="budget"
            value={values.budget}
            onChange={(e) => update("budget", e.target.value)}
            maxLength={MAX_BUDGET_CHARS}
            autoComplete="off"
            {...describe("budget", "budget-hint")}
          />
          <p className="field-hint" id="budget-hint">
            Include the currency, like ₹1,000 or $15
          </p>
          {errorText("budget")}
        </div>
        <div className="field">
          <label htmlFor="date">Gift exchange date</label>
          <input
            id="date"
            name="date"
            type="date"
            min={localToday()}
            value={values.date}
            onChange={(e) => update("date", e.target.value)}
            {...describe("date")}
          />
          {errorText("date")}
        </div>
      </div>

      <div className="field">
        <div className="label-row">
          <label htmlFor="names">Employee names</label>
          <output htmlFor="names" id="names-count" data-over={count > MAX_NAMES || undefined}>
            {count} {count === 1 ? "employee" : "employees"}
          </output>
        </div>
        <textarea
          id="names"
          name="names"
          rows={7}
          value={values.names}
          onChange={(e) => update("names", e.target.value)}
          autoComplete="off"
          spellCheck={false}
          {...describe("names", "names-hint")}
        />
        <p className="field-hint" id="names-hint">
          One name per line, from {MIN_NAMES} to {MAX_NAMES} people
        </p>
        {errorText("names")}
      </div>

      {failure && (
        <p className="form-failure" role="alert">
          {failure}
        </p>
      )}

      <div className="actions">
        <button type="submit" className="button button-large" aria-disabled={busy}>
          {busy ? "Matching everyone…" : "Create draw"}
        </button>
        {backHref && (
          <a className="button button-plain button-large" href={backHref}>
            {isRedraw ? "Keep current links" : "Back to events"}
          </a>
        )}
      </div>
    </form>
  );
}
