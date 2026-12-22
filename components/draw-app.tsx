"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { formatDate } from "@/lib/format";
import { type Draw, loadEvents, newKey, type SavedEvent, saveEvents } from "@/lib/saved-events";
import { useOpened } from "@/lib/use-opened";
import { DrawForm, type FormValues } from "./draw-form";
import { EventList } from "./event-list";
import { EventView } from "./event-view";
import { Bow, Ribbon, Tag } from "./gift";
import { floodFrom, usePointerLean } from "./motion";
import { NightFlight, Snow } from "./santa";

const EMPTY: FormValues = { eventName: "", budget: "", date: "", names: "" };

// Views live in the URL hash, so the browser's back button works between them.
function useHash(): string {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener("hashchange", notify);
      return () => window.removeEventListener("hashchange", notify);
    },
    () => window.location.hash.slice(1),
    () => "",
  );
}

const toValues = (event: SavedEvent): FormValues => ({
  eventName: event.eventName,
  budget: event.budget,
  date: event.date,
  names: event.employees.map((e) => e.name).join("\n"),
});

export function DrawApp() {
  const hash = useHash();
  const [events, setEvents] = useState<SavedEvent[] | null>(null);
  const [saved, setSaved] = useState(true);
  const [freshKey, setFreshKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<FormValues>(EMPTY);
  const [redrawDraft, setRedrawDraft] = useState<{ key: string; values: FormValues } | null>(null);
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const giftRef = useRef<HTMLElement>(null);
  const lastHash = useRef<string | null>(null);
  usePointerLean(giftRef);

  useEffect(() => setEvents(loadEvents()), []);

  const find = (prefix: string) =>
    hash.startsWith(prefix) ? events?.find((e) => e.key === hash.slice(prefix.length)) : undefined;
  const viewed = find("event-");
  const redrawing = find("redraw-");
  const showForm = Boolean(redrawing) || hash === "new" || events?.length === 0;

  const trackedIds = viewed ? [viewed.id] : showForm ? [] : (events ?? []).map((e) => e.id);
  const opened = useOpened(trackedIds.filter((id) => id !== null));

  useEffect(() => {
    if (events === null) return;
    const moved = lastHash.current !== null && lastHash.current !== hash;
    lastHash.current = hash;
    if (!moved) return;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash, events]);

  function store(next: SavedEvent[]) {
    setSaved(saveEvents(next));
    setEvents(next);
  }

  async function handleCreated(draw: Draw, from: Element | null) {
    const event: SavedEvent = { ...draw, key: newKey() };
    // Save before the animation, so closing the tab midway cannot lose the links.
    const current = events ?? [];
    const next = redrawing
      ? current.map((e) => (e.key === redrawing.key ? event : e))
      : [event, ...current];
    const ok = saveEvents(next);
    await floodFrom(from, () => {
      setSaved(ok);
      setEvents(next);
      setFreshKey(event.key);
      if (!redrawing) setDraft(EMPTY);
      setRedrawDraft(null);
      window.location.replace(`#event-${event.key}`);
    });
  }

  const values = redrawing
    ? redrawDraft?.key === redrawing.key
      ? redrawDraft.values
      : toValues(redrawing)
    : draft;
  const changeValues = (next: FormValues) =>
    redrawing ? setRedrawDraft({ key: redrawing.key, values: next }) : setDraft(next);

  // The tag on the gift fills in as HR types.
  const label = viewed ?? (showForm ? values : EMPTY);

  return (
    <div className="desk">
      <aside className="desk-gift" aria-hidden="true" ref={giftRef} data-busy={busy || undefined}>
        <NightFlight />
        <div className="parcel">
          <div className="wrap">
            <Ribbon />
          </div>
          <Bow />
          <Tag>
            <p className="tag-name" data-size={label.eventName.length > 18 ? "long" : "medium"}>
              {label.eventName.trim() || "Secret Santa"}
            </p>
            {label.budget.trim() && <p className="tag-line">{label.budget}</p>}
            {label.date && <p className="tag-line">{formatDate(label.date)}</p>}
          </Tag>
        </div>
        <Snow />
      </aside>

      <main className="desk-work" aria-busy={events === null}>
        {events !== null &&
          (viewed ? (
            <EventView
              key={viewed.key}
              event={viewed}
              opened={opened}
              saved={saved}
              fresh={freshKey === viewed.key}
              headingRef={headingRef}
              onRemove={() => {
                store(events.filter((e) => e.key !== viewed.key));
                window.location.hash = "";
              }}
            />
          ) : showForm ? (
            <DrawForm
              key={redrawing?.key ?? "new"}
              values={values}
              onChange={changeValues}
              onCreated={handleCreated}
              onBusy={setBusy}
              isRedraw={Boolean(redrawing)}
              backHref={
                redrawing ? `#event-${redrawing.key}` : events.length > 0 ? "#" : undefined
              }
              headingRef={headingRef}
            />
          ) : (
            <EventList events={events} opened={opened} headingRef={headingRef} />
          ))}
        <noscript>Please turn on JavaScript to create a draw.</noscript>
      </main>
    </div>
  );
}
