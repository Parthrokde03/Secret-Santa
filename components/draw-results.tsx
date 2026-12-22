"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { type EmployeeLink, toCsv } from "@/lib/csv";
import type { SavedDraw } from "@/lib/saved-draw";

type Props = {
  draw: SavedDraw;
  saved: boolean;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onNewDraw: () => void;
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The clipboard API needs HTTPS, so fall back for plain HTTP on a local network.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    const previous = document.activeElement as HTMLElement | null;
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    previous?.focus();
    return copied;
  }
}

function whatsAppUrl({ name, link }: EmployeeLink, eventName: string): string {
  const text = `Hi ${name}! Here is your private link for ${eventName}. Open it to see who you’re gifting, and please don’t share it: ${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function downloadCsv(draw: SavedDraw) {
  const url = URL.createObjectURL(
    new Blob([toCsv(draw.employees)], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "secret-santa-links.csv";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DrawResults({ draw, saved, headingRef, onNewDraw }: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { employees, eventName } = draw;

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy(id: string, text: string, message: string) {
    const ok = await copyText(text);
    clearTimeout(timer.current);
    setCopied(ok ? id : null);
    setStatus(ok ? message : "Copying was blocked by the browser. Use Download CSV instead.");
    timer.current = setTimeout(() => {
      setCopied(null);
      if (ok) setStatus("");
    }, 2500);
  }

  return (
    <div>
      <h1 ref={headingRef} tabIndex={-1}>
        {employees.length} links, ready to share
      </h1>
      <p className="lede">Send each person their own link. It always shows them the same name.</p>
      <p className="care-note">
        Anyone with a link can open it, so please don’t open employees’ links.
      </p>
      {!saved && (
        <p className="form-failure" role="alert">
          This browser couldn’t save the links. Download the CSV before you close or refresh this
          page.
        </p>
      )}

      <div className="actions">
        <button
          type="button"
          className="button"
          onClick={() =>
            copy("*", employees.map((e) => `${e.name}: ${e.link}`).join("\n"), "All links copied")
          }
        >
          {copied === "*" ? "Copied all" : "Copy all"}
        </button>
        <button type="button" className="button button-plain" onClick={() => downloadCsv(draw)}>
          Download CSV
        </button>
        <button
          type="button"
          className="button button-plain"
          onClick={() => dialogRef.current?.showModal()}
        >
          New draw
        </button>
      </div>
      <p className="copy-status" role="status">
        {status}
      </p>

      <ul className="people">
        {employees.map((employee) => (
          <li key={employee.link}>
            <span className="person">{employee.name}</span>
            <button
              type="button"
              className="button button-plain button-small"
              aria-label={`Copy link for ${employee.name}`}
              onClick={() => copy(employee.link, employee.link, `Link for ${employee.name} copied`)}
            >
              {copied === employee.link ? "Copied" : "Copy link"}
            </button>
            <a
              className="button button-plain button-small"
              href={whatsAppUrl(employee, eventName)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Share on WhatsApp with ${employee.name} (opens a new tab)`}
            >
              Share on WhatsApp
            </a>
          </li>
        ))}
      </ul>

      <dialog ref={dialogRef} aria-labelledby="new-draw-title" aria-describedby="new-draw-text">
        <h2 id="new-draw-title">Start a new draw?</h2>
        <p id="new-draw-text">
          Links you’ve already shared will still work and show the old matches. If you create a new
          draw, send everyone their new link and ask them to use only that one.
        </p>
        <div className="actions">
          <button
            type="button"
            className="button"
            onClick={() => {
              dialogRef.current?.close();
              onNewDraw();
            }}
          >
            Start new draw
          </button>
          <button
            type="button"
            className="button button-plain"
            onClick={() => dialogRef.current?.close()}
          >
            Keep current links
          </button>
        </div>
      </dialog>
    </div>
  );
}
