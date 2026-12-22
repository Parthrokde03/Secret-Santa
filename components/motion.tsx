"use client";

import { type CSSProperties, type RefObject, useEffect } from "react";

/*
 * Motion adapted from three MotionSites designs: Mint Tin (masked letters, burst,
 * float, parallax), Figgo (colour flood) and Knitwear (a thread that draws itself).
 */

export const prefersCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LATIN_ONLY = /^[\u0000-\u024F\u2010-\u2026]*$/;

/** Text that rises out of a mask. Scripts with joined letters move word by word. */
export function RiseText({ text }: { text: string }) {
  const split = LATIN_ONLY.test(text);
  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="rise-word">
              {(split ? Array.from(word) : [word]).map((part, i) => (
                <span
                  key={i}
                  className="rise-part"
                  style={{ "--i": Math.min(index++, 30) } as CSSProperties}
                >
                  {part}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

const SHAPES = [
  "M0-12C3-5 5-3 12 0 5 3 3 5 0 12-3 5-5 3-12 0-5-3-3-5 0-12Z",
  "M0-13C7-6 7 6 0 13-7 6-7-6 0-13Z",
  "M-6 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z",
  "M-12-3C-6-10-2 4 4-3 7-7 11-5 12-1L10 4C7 0 5 1 3 4-3 10-7-3-11 4Z",
];
const COLOURS = ["#d8381f", "#fff1ee", "#f3b6b8", "#ee6a4f", "#7fae8e"];
const PIECES = 30;

/** Paper scraps that burst out of a gift once and fall away. */
export function Burst() {
  return (
    <span className="burst" aria-hidden="true">
      {Array.from({ length: PIECES }, (_, i) => {
        // The golden angle spreads pieces evenly without looking arranged.
        const angle = i * 2.39996;
        const reach = 0.45 + ((i * 7) % 10) / 14;
        const style = {
          "--x": `${(Math.cos(angle) * reach).toFixed(3)}`,
          "--y": `${(Math.sin(angle) * reach - 0.25).toFixed(3)}`,
          "--turn": `${(i % 2 ? 1 : -1) * (200 + ((i * 53) % 300))}deg`,
          "--wait": `${(i % 6) * 22}ms`,
          "--grow": `${0.8 + ((i * 3) % 7) / 7}`,
        } as CSSProperties;
        return (
          <svg key={i} viewBox="-14 -14 28 28" style={style}>
            <path d={SHAPES[i % SHAPES.length]} fill={COLOURS[i % COLOURS.length]} />
          </svg>
        );
      })}
    </span>
  );
}

/** Lets CSS lean a scene towards the pointer through --mx and --my (-0.5 to 0.5). */
export function usePointerLean(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || prefersCalm()) return;
    function lean(event: PointerEvent) {
      const style = ref.current?.style;
      style?.setProperty("--mx", (event.clientX / window.innerWidth - 0.5).toFixed(3));
      style?.setProperty("--my", (event.clientY / window.innerHeight - 0.5).toFixed(3));
    }
    window.addEventListener("pointermove", lean, { passive: true });
    return () => window.removeEventListener("pointermove", lean);
  }, [ref]);
}

/**
 * Floods the screen with night from an element, sends the sleigh across while the
 * page is swapped underneath, then clears.
 */
export async function floodFrom(element: Element | null, swap: () => void): Promise<void> {
  if (!element || prefersCalm()) return swap();
  const box = element.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const reach = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const flood = document.createElement("div");
  flood.className = "flood";
  flood.style.left = `${x}px`;
  flood.style.top = `${y}px`;
  document.body.append(flood);

  // Borrow the sleigh already on the page. Its gallop runs on by itself.
  const flyer = document.createElement("div");
  flyer.className = "flyer";
  const sleigh = document.querySelector(".sleigh")?.cloneNode(true);
  if (sleigh) flyer.append(sleigh);
  document.body.append(flyer);
  try {
    // Scaling a small circle keeps this on the compositor.
    await flood.animate(
      { transform: ["scale(0)", `scale(${(reach + 20) / 50})`] },
      { duration: 620, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" },
    ).finished;
    swap();
    await flyer.animate(
      [
        { transform: "translate(-100%, 24vh) rotate(-9deg)" },
        { transform: "translate(calc(50vw - 50%), -4vh) rotate(-2deg)", offset: 0.5 },
        { transform: "translate(100vw, 14vh) rotate(9deg)" },
      ],
      { duration: 1500, easing: "cubic-bezier(.4,.1,.6,.9)" },
    ).finished;
    await flood.animate(
      { opacity: [1, 0] },
      { duration: 380, delay: 60, easing: "ease-out", fill: "forwards" },
    ).finished;
  } finally {
    flood.remove();
    flyer.remove();
  }
}
