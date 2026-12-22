import type { CSSProperties } from "react";
import type { Opened } from "@/lib/use-opened";
import type { SavedEvent } from "@/lib/saved-events";
import { Bow } from "./gift";

export function progressFor(event: SavedEvent, opened: Opened) {
  const total = event.employees.length;
  const count = event.id ? opened.counts[event.id] : undefined;
  if (count === undefined) return null;
  const done = Math.min(count, total);
  return { done, total, left: total - done };
}

/** A ribbon that is pulled further across the parcel as gifts are opened. */
export function RibbonMeter({ done, total }: { done: number; total: number }) {
  return (
    <span
      className="meter"
      aria-hidden="true"
      style={{ "--done": total ? done / total : 0 } as CSSProperties}
    >
      <span className="meter-ribbon" />
      <span className="meter-slide">
        <Bow />
      </span>
    </span>
  );
}

export function EventProgress({ event, opened }: { event: SavedEvent; opened: Opened }) {
  const progress = progressFor(event, opened);

  if (!progress) {
    const message = !event.id
      ? "This draw was made before the app could count opened gifts. Its links still work."
      : opened.state === "off"
        ? "Counting opened gifts isn’t switched on yet. The README explains how. Links work as normal."
        : opened.state === "error"
          ? "We couldn’t load how many gifts are opened. Trying again shortly."
          : "Checking how many gifts are opened…";
    return <p className="progress-note">{message}</p>;
  }

  const { done, total, left } = progress;
  return (
    <section className="progress" aria-label="Gifts opened">
      <p className="progress-left">
        {left === 0 ? (
          <strong>Everyone has opened their gift</strong>
        ) : (
          <>
            {/* A new key replays the roll each time the number changes. */}
            <strong key={left} className="progress-number">
              {left}
            </strong>{" "}
            {left === 1 ? "person" : "people"} still to open
          </>
        )}
      </p>
      <RibbonMeter done={done} total={total} />
      <p className="progress-detail" role="status">
        {done} of {total} opened. We count openings but never show who.
      </p>
    </section>
  );
}
