"use client";

export function WeLivedGraffiti({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Spray-paint dripping "WE LIVED" + heart (Ref #1) */}
      <g
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* W */}
        <path d="M18 32 L28 74 L42 46 L54 74 L68 24" />
        {/* E */}
        <path d="M84 26 L78 68 M84 26 L108 20 M81 46 L102 42 M78 68 L106 62" />
        {/* Drip lines */}
        <path d="M28 74 L28 96" strokeWidth="2.4" opacity="0.6" />
        <path d="M88 66 L88 86" strokeWidth="2.2" opacity="0.55" />

        {/* L */}
        <path d="M36 86 L34 122 L58 118" />
        {/* I */}
        <path d="M74 86 L72 120" />
        {/* V */}
        <path d="M90 86 L102 120 L118 82" />
        {/* E */}
        <path d="M132 84 L128 118 M132 84 L154 80 M130 101 L148 98 M128 118 L154 114" />
        {/* D */}
        <path d="M168 80 L166 118 C188 120 198 106 196 92 C194 78 182 76 168 80 Z" />

        {/* Hand-drawn heart */}
        <path
          d="M226 42 C226 28 246 24 246 38 C246 52 226 62 222 68 C216 58 202 48 202 36 C202 24 220 26 226 42 Z"
          stroke="#ff4d5a"
          strokeWidth="4.5"
        />
      </g>
    </svg>
  );
}

export function XEyesSmileyGraffiti({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Raw hand-drawn X-eyes smiley face (Ref #1) */}
      <g
        stroke="currentColor"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M62 12 C92 10 110 34 108 62 C106 94 82 110 56 108 C26 106 10 84 14 54 C18 26 40 13 62 12 Z" />
        {/* Left X eye */}
        <path d="M36 40 L50 54 M50 38 L35 55" />
        {/* Right X eye */}
        <path d="M70 42 L84 56 M85 40 L69 57" />
        {/* Big raw grin */}
        <path d="M32 72 C44 92 78 92 90 68" />
      </g>
    </svg>
  );
}
