import type { ReactNode } from "react";

/** A hand-tied bow, drawn so its knot sits at the centre of the viewBox. */
export function Bow() {
  return (
    <svg className="bow" viewBox="-130 -110 260 220" aria-hidden="true" focusable="false">
      <g className="bow-tails">
        <path className="ribbon-deep" d="M-4 4C-26 28-44 54-60 92l20-6 12 17C-18 66-4 36 8 8Z" />
        <path className="ribbon-mid" d="M2 4C22 24 46 44 74 68l3-20 21-5C66 34 34 20 10 0Z" />
      </g>
      <g className="bow-loop bow-loop-left">
        <path className="ribbon-mid" d="M-4-9C-36-64-102-76-114-38-122 2-52 24-4 9Z" />
        <path className="ribbon-dark" d="M-24-3C-50-36-88-48-95-28-99-6-56 6-24-3Z" />
        <path className="ribbon-line" d="M-10-8C-34-44-72-64-98-56M-10 6c-26 8-60 6-84-10" />
      </g>
      <g className="bow-loop bow-loop-right">
        <path className="ribbon-mid" d="M4-9C30-70 94-88 112-50 126-8 56 22 4 9Z" />
        <path className="ribbon-dark" d="M24-4C44-40 82-60 93-39 100-14 58 6 24-4Z" />
        <path className="ribbon-line" d="M10-9C30-48 62-74 92-68M10 6c30 6 64 0 88-22" />
      </g>
      <g className="bow-knot">
        <path className="ribbon-mid" d="M-15-14C-6-20 8-20 16-13c5 8 5 18 0 27-9 6-22 6-31 0-5-9-5-19 0-28Z" />
        <path className="ribbon-line" d="M-7-14c-3 9-3 18 0 28M6-15c4 9 4 20 0 30" />
      </g>
    </svg>
  );
}

export function Ribbon() {
  return (
    <>
      <span className="band band-across" aria-hidden="true" />
      <span className="band band-down" aria-hidden="true" />
    </>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <div className="tag">
      <svg className="tag-string" viewBox="0 0 60 70" aria-hidden="true" focusable="false">
        <path d="M4 2C6 30 26 34 40 62M4 2c14 18 34 28 36 60" />
      </svg>
      <div className="tag-card">{children}</div>
    </div>
  );
}
