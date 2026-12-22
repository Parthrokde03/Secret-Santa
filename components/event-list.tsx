import type { CSSProperties, RefObject } from "react";
import { formatDate } from "@/lib/format";
import type { SavedEvent } from "@/lib/saved-events";
import type { Opened } from "@/lib/use-opened";
import { RiseText } from "./motion";
import { progressFor, RibbonMeter } from "./progress";

type Props = {
  events: SavedEvent[];
  opened: Opened;
  headingRef: RefObject<HTMLHeadingElement | null>;
};

export function EventList({ events, opened, headingRef }: Props) {
  return (
    <div>
      <h1 ref={headingRef} tabIndex={-1}>
        <RiseText text="Your events" />
      </h1>
      <p className="lede">Events you create are kept in this browser. Open one to share its links.</p>
      <div className="actions">
        <a className="button button-large" href="#new">
          New event
        </a>
      </div>
      <ul className="events">
        {events.map((event, i) => {
          const progress = progressFor(event, opened);
          const people = `${event.employees.length} people`;
          return (
            <li key={event.key} style={{ "--i": Math.min(i, 10) } as CSSProperties}>
              <a href={`#event-${event.key}`}>
                <span className="event-name">{event.eventName}</span>
                <span className="event-date">{formatDate(event.date)}</span>
                <span className="event-left">
                  {!progress
                    ? people
                    : progress.left === 0
                      ? `All ${progress.total} opened`
                      : `${progress.left} of ${progress.total} still to open`}
                </span>
                {progress && <RibbonMeter done={progress.done} total={progress.total} />}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
