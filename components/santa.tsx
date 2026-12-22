import type { CSSProperties } from "react";

/*
 * Original artwork in the gift-wrap palette. The flight (a curved path that banks
 * as it dives) takes its idea from the MotionSites design "Melli".
 */

function Reindeer({ lead = false }: { lead?: boolean }) {
  return (
    <g className="deer">
      <g className="far">
        <g transform="translate(98 88)">
          <path className="leg leg-b" d="M0 0 16 18 12 38" />
        </g>
        <g transform="translate(46 90)">
          <path className="leg leg-a" d="M0 0-12 17-6 25-18 42" />
        </g>
      </g>
      <path className="fawn" d="M30 74c-10-4-14-11-12-19 9 1 16 7 18 14Z" />
      <path
        className="fawn"
        d="M26 80c0-16 18-20 40-18 18 1 30-2 38-16 3-7 6-13 10-18l15 8c-1 16-4 31-11 43-6 13-19 19-37 19-15 0-29-2-39 0-10 0-16-8-16-18Z"
      />
      <path className="cream" d="M127 44c1 14-3 28-9 36-3-10-3-24 1-37Z" />
      <path className="antler" d="M121 19C116 7 119-5 111-17M119 5c8-4 10-10 10-19M118-4c-8-1-13-6-15-13" />
      <path className="fawn-dark" d="M115 23c-8-3-13-8-13-15 9 0 16 5 18 12Z" />
      <path
        className="fawn"
        d="M110 30c1-10 11-15 21-12 11 3 22 9 25 16 1 6-5 9-13 8-9 0-17 3-23 0-8-2-11-6-10-12Z"
      />
      <circle className="ink" cx="131" cy="27" r="2.6" />
      <circle className={lead ? "red" : "ink"} cx="154" cy="33" r={lead ? 6 : 4} />
      <path className="strap" d="M84 62c5 12 5 25 0 36M106 45l20 13" />
      <circle className="gold" cx="124" cy="61" r="4.5" />
      <g transform="translate(106 90)">
        <path className="leg leg-a" d="M0 0 17 17 15 38" />
      </g>
      <g transform="translate(38 91)">
        <path className="leg leg-b" d="M0 0-12 17-6 25-18 42" />
      </g>
    </g>
  );
}

/** Santa, his sleigh and two reindeer, facing right. */
export function Sleigh() {
  return (
    <svg className="sleigh" viewBox="-4 -14 594 196" aria-hidden="true" focusable="false">
      <g transform="translate(424 14)">
        <Reindeer lead />
      </g>
      <g transform="translate(264 32)">
        <Reindeer />
      </g>
      <path className="rein" d="M192 86c50 26 102 26 158 14M350 100c60 0 104-10 160-20" />

      <g className="sled">
        <path className="runner" d="M34 170h152c28 0 40-12 38-28-2-11-15-9-13 1M74 142l-7 28M150 142l7 28" />
        <g className="sack">
          <path className="ribbon-deep" d="m42 24 20-7 7 20-20 7Z" />
          <path className="cream" d="m66 20 19 4-4 19-19-4Z" />
          <path className="pink" d="M32 112C20 78 34 46 60 42c28-2 46 28 44 70Z" />
          <path className="sack-tie" d="M42 48c12 5 26 4 38-2" />
        </g>
        <path className="red" d="M100 116c-3-32 8-56 32-59 26 1 38 25 36 59Z" />
        <path className="cream" d="M128 60c9-1 16 0 18 3l2 53h-14Z" />
        <g className="santa-head">
          <circle className="skin" cx="136" cy="40" r="17" />
          <path
            className="cream"
            d="M117 40c-5 21 5 38 21 39 15-2 21-17 17-35-4 5-10 6-15 4-7 3-17 1-23-8Z"
          />
          <circle className="skin-dark" cx="149" cy="43" r="4.6" />
          <circle className="ink" cx="142" cy="36" r="2.2" />
          <g className="hat-tail">
            <path className="red" d="M128 9C110-2 92 4 85 18c12-3 22 2 32 12Z" />
            <circle className="cream" cx="85" cy="20" r="8" />
          </g>
          <path className="red" d="M114 33c-2-19 12-31 28-25 9 4 14 13 13 25Z" />
          <rect className="cream" x="109" y="28" width="50" height="11" rx="5.5" />
        </g>
        <path
          className="gold"
          d="M18 92C10 82 6 64 22 60c12-3 18 12 22 26 6 20 34 22 76 21h46c20-1 29-16 29-39 0-11 10-18 19-12s4 17 1 29c-7 36-28 57-60 57H70c-30 0-45-22-52-50Z"
        />
        <path className="sled-trim" d="M34 104c10 18 26 24 50 24h70c24 0 38-14 44-34" />
        <path className="arm" d="M148 82c14-3 24-2 34 3" />
        <path className="cuff" d="m178 77-3 15" />
        <circle className="ribbon-dark" cx="190" cy="86" r="8" />
      </g>
    </svg>
  );
}

const PAPERS = ["#d8381f", "#2c6a49", "#e3a53a"];
const BOWS = ["#e3a53a", "#f3b6b8", "#b92b15"];

function MiniGift({ look, style }: { look: number; style?: CSSProperties }) {
  const ribbon = BOWS[look % BOWS.length];
  return (
    <span className="mini" style={style}>
      <svg viewBox="0 0 40 46" aria-hidden="true" focusable="false">
        <path fill={PAPERS[look % PAPERS.length]} d="M3 14h34v30H3z" />
        <path fill={ribbon} d="M16.5 14h7v30h-7zM3 25h34v6H3z" />
        <path
          fill={ribbon}
          d="M20 14C10 13 4 8 8 4s11 2 12 10Zm0 0c10-1 16-6 12-10s-11 2-12 10Z"
        />
      </svg>
    </span>
  );
}

export function Snow({ flakes = 26 }: { flakes?: number }) {
  return (
    <span className="snow" aria-hidden="true">
      {Array.from({ length: flakes }, (_, i) => (
        <i
          key={i}
          style={
            {
              left: `${(i * 61.8) % 100}%`,
              "--s": `${3 + ((i * 5) % 6)}px`,
              "--d": `${8 + ((i * 7) % 9)}s`,
              "--wait": `${-((i * 3.7) % 16)}s`,
              "--drift": `${((i * 11) % 9) - 4}rem`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

function House({ x, y, wall, roof }: { x: number; y: number; wall: string; roof: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#8f1e0d" d="M34-46h9v20h-9z" />
      <path fill={wall} d="M2-24h48V8H2z" />
      <path fill={roof} d="m-5-22 31-24 31 24Z" />
      <path className="window" d="M9-14h11v11H9zM32-14h11v11H32z" />
    </g>
  );
}

const pine = (x: number, y: number, s: number) => (
  <path
    key={x}
    transform={`translate(${x} ${y}) scale(${s})`}
    fill="#2c6a49"
    d="M-3 0v-8h-15l10-14h-6l9-13h-5L0-52l10 17H5l9 13H8l10 14H3v8Z"
  />
);

export function Hills() {
  return (
    <svg className="hills" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path className="hill-back" d="M0 92C90 40 180 44 280 84s210 36 320-20v236H0Z" />
      {[60, 92, 330, 490].map((x, i) => pine(x, [66, 60, 98, 98][i], 0.8 + (i % 2) * 0.25))}
      <House x={150} y={62} wall="#fff1ee" roof="#d8381f" />
      <House x={416} y={92} wall="#fdeceb" roof="#b92b15" />
      <path className="hill-front" d="M0 150c110-46 230-34 330 0s190 22 270-22v172H0Z" />
      {[28, 466, 560].map((x, i) => pine(x, [148, 166, 150][i], 1.2 + i * 0.12))}
    </svg>
  );
}

/** Where each gift lands, in percent. The CSS works out when the sleigh passes over. */
const DROPS = [
  { at: 8, bottom: 24 },
  { at: 12, bottom: 6 },
  { at: 91, bottom: 17 },
];

/** The looping night flight on HR's page. */
export function NightFlight() {
  return (
    <div className="flight">
      <span className="moon" />
      <span className="stars" />
      <Hills />
      <div className="lane">
        <div className="glide">
          <Sleigh />
        </div>
      </div>
      {DROPS.map(({ at, bottom }, i) => (
        <MiniGift
          key={at}
          look={i}
          style={{ left: `${at}%`, "--ground": `${bottom}cqh`, "--at": at } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** One pass across the screen on the employee page. The parcel falls from it in CSS. */
export function Delivery() {
  return (
    <div className="delivery" aria-hidden="true">
      <Hills />
      <Snow />
      <div className="lane">
        <div className="glide">
          <Sleigh />
        </div>
      </div>
    </div>
  );
}
