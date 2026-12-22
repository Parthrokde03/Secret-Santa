"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import { loadDraw, saveDraw, type SavedDraw } from "@/lib/saved-draw";
import { DrawForm, type FormValues } from "./draw-form";
import { DrawResults } from "./draw-results";
import { Bow, Ribbon, Tag } from "./gift";

const EMPTY: FormValues = { eventName: "", budget: "", date: "", names: "" };

export function DrawApp() {
  const [ready, setReady] = useState(false);
  const [draw, setDraw] = useState<SavedDraw | null>(null);
  const [saved, setSaved] = useState(true);
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState<FormValues>(EMPTY);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    setDraw(loadDraw());
    setReady(true);
  }, []);

  const showResults = draw !== null && !editing;

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [showResults, draw]);

  function handleCreated(next: SavedDraw) {
    moveFocus.current = true;
    setSaved(saveDraw(next));
    setDraw(next);
    setEditing(false);
  }

  function startNewDraw() {
    if (!draw) return;
    moveFocus.current = true;
    setValues({
      eventName: draw.eventName,
      budget: draw.budget,
      date: draw.date,
      names: draw.employees.map((e) => e.name).join("\n"),
    });
    setEditing(true);
  }

  function keepCurrentLinks() {
    moveFocus.current = true;
    setEditing(false);
  }

  // The tag on the gift fills in as HR types.
  const label = showResults ? draw : values;

  return (
    <div className="desk">
      <aside className="desk-gift" aria-hidden="true">
        <Ribbon />
        <Bow />
        <Tag>
          <p className="tag-name" data-size={label.eventName.length > 18 ? "long" : "medium"}>
            {label.eventName.trim() || "Secret Santa"}
          </p>
          {label.budget.trim() && <p className="tag-line">{label.budget}</p>}
          {label.date && <p className="tag-line">{formatDate(label.date)}</p>}
        </Tag>
      </aside>

      <main className="desk-work" aria-busy={!ready}>
        {ready &&
          (showResults ? (
            <DrawResults
              draw={draw}
              saved={saved}
              headingRef={headingRef}
              onNewDraw={startNewDraw}
            />
          ) : (
            <DrawForm
              values={values}
              onChange={setValues}
              onCreated={handleCreated}
              onCancel={draw ? keepCurrentLinks : undefined}
              headingRef={headingRef}
            />
          ))}
        <noscript>Please turn on JavaScript to create a draw.</noscript>
      </main>
    </div>
  );
}
