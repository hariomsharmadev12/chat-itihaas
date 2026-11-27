// Hero ka chalta-phirta sunset scene: sooraj ki kirne ghoomti hain, jhande lehrate hain,
// panchhi udte hain, ghudsavaar chalte hain. (Animations: globals.css "Sunset hero")
export default function HeroSunset() {
  const rider = "M0 26c4-10 16-12 26-10l6-6 4 2-4 8c2 4 0 10-4 12l2 12h-4l-2-10h-14l-4 10h-4l2-12c-4-1-6-4-4-6z";
  const riderBody = "M14 16v-12l-3-2c0-5 7-5 6 0l-1 2 2 12z";

  return (
    <svg aria-hidden className="absolute inset-x-0 top-0 h-[230px] w-full lg:inset-0 lg:h-full" viewBox="0 0 1136 404" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1838" />
          <stop offset=".28" stopColor="#9a2f30" />
          <stop offset=".5" stopColor="#ef6a2a" />
          <stop offset=".72" stopColor="#ffb757" />
          <stop offset="1" stopColor="#ffe0a0" />
        </linearGradient>
        <radialGradient id="hs-sun" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(610 190) scale(320)">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".12" stopColor="#ffd36d" stopOpacity=".95" />
          <stop offset=".45" stopColor="#ff8a3d" stopOpacity=".35" />
          <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hs-fort" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b2a24" />
          <stop offset="1" stopColor="#2a1218" />
        </linearGradient>
        <linearGradient id="hs-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1820" />
          <stop offset="1" stopColor="#140b12" />
        </linearGradient>
      </defs>

      <rect width="1136" height="404" fill="url(#hs-sky)" />
      <circle cx="610" cy="190" r="320" fill="url(#hs-sun)" />
      <g className="sun-rays" stroke="#ffe3a0" strokeWidth="3" opacity=".35" strokeLinecap="round">
        <path d="M610 120v-44M610 260v44M540 190h-44M680 190h44M560 140l-30-30M660 140l30-30M560 240l-30 30M660 240l30 30" />
      </g>
      <circle cx="610" cy="190" r="40" fill="#fff4cc" />

      {/* Badal */}
      <g className="clouds" fill="#ffcf8a" opacity=".35">
        <rect x="440" y="150" width="260" height="6" rx="3" />
        <rect x="520" y="164" width="200" height="5" rx="2.5" />
        <rect x="760" y="120" width="230" height="6" rx="3" />
        <rect x="820" y="134" width="150" height="4" rx="2" />
        <rect x="380" y="96" width="160" height="4" rx="2" opacity=".6" />
      </g>

      {/* Panchhi */}
      <g className="birds" fill="none" stroke="#3a1820" strokeWidth="2.2" strokeLinecap="round">
        <path className="bird" d="M700 110q6-6 12 0q6-6 12 0" />
        <path className="bird" style={{ animationDelay: ".2s" }} d="M740 92q5-5 10 0q5-5 10 0" />
        <path className="bird" style={{ animationDelay: ".4s" }} d="M675 130q4-4 8 0q4-4 8 0" />
      </g>

      <path d="M0 300C120 260 220 280 330 262S560 240 700 262S960 236 1136 258V404H0z" fill="#5a2228" opacity=".7" />

      {/* Kila */}
      <g transform="translate(-60 0)">
        <g fill="url(#hs-fort)">
          <path d="M520 300V250h14v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h12v-8h8v8h14v50z" />
          <path d="M540 252V196h44v56z" />
          <path d="M536 198h52l-6-10h-40z" />
          <path d="M546 188c0-22 32-22 32 0z" />
          <path d="M816 252V196h44v56z" />
          <path d="M812 198h52l-6-10h-40z" />
          <path d="M822 188c0-22 32-22 32 0z" />
          <path d="M640 252V176h120v76z" />
          <path d="M634 178h132l-8-12H642z" />
          <path d="M660 166c0-28 30-36 40-50 10 14 40 22 40 50z" />
          <path d="M646 166c0-14 22-14 22 0zM732 166c0-14 22-14 22 0z" />
        </g>
        <g fill="#2a1016">
          <path d="M680 252v-36c0-22 40-22 40 0v36z" />
          <path d="M556 252v-20c0-10 12-10 12 0v20zM832 252v-20c0-10 12-10 12 0v20z" />
          <rect x="699" y="72" width="2.5" height="44" />
          <rect x="561" y="138" width="2" height="34" />
          <rect x="837" y="138" width="2" height="34" />
        </g>
        <g className="twinkle" fill="#ffb35a" opacity=".85">
          <rect x="600" y="214" width="6" height="12" rx="3" />
          <rect x="620" y="214" width="6" height="12" rx="3" />
          <rect x="774" y="214" width="6" height="12" rx="3" />
          <rect x="794" y="214" width="6" height="12" rx="3" />
        </g>
        {/* Lehrate kesariya jhande */}
        <path className="flag" d="M701.5 72l30 9-30 9z" fill="#ff8a1e" />
        <path className="flag" style={{ animationDelay: ".3s" }} d="M563 138l18 6-18 6z" fill="#ff8a1e" />
        <path className="flag" style={{ animationDelay: ".6s" }} d="M839 138l18 6-18 6z" fill="#ff8a1e" />
      </g>

      <path d="M0 330C140 300 260 318 380 300S520 296 600 312 820 296 940 306 1060 290 1136 296V404H0z" fill="url(#hs-hill)" />

      {/* Ghudsavaar */}
      <g transform="translate(390 280)">
        <g className="riders" fill="#1a0c12">
          <g>
            <path d={rider} />
            <path d={riderBody} />
          </g>
          <g transform="translate(50 6) scale(.85)">
            <path d={rider} />
            <path d={riderBody} />
            <rect x="18" y="-6" width="1.6" height="22" />
            <path className="flag" d="M19.6 -6l14 4-14 4z" fill="#ff8a1e" />
          </g>
          <g transform="translate(-52 12) scale(.75)">
            <path d={rider} />
            <path d={riderBody} />
          </g>
        </g>
      </g>

      <path d="M0 372c180-22 380-6 560-18s380 10 576-6V404H0z" fill="#120c16" />
    </svg>
  );
}
