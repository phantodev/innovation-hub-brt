export function HeroArtwork() {
  return (
    <svg
      className="pointer-events-none absolute right-0 top-0 h-full w-[48%] opacity-90 max-[900px]:w-[45%] max-[620px]:w-[70%] max-[620px]:opacity-30"
      viewBox="0 0 450 260"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
    >
      <defs>
        <pattern id="ih-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#c8bfff" opacity=".23" />
        </pattern>
      </defs>
      <rect width="450" height="260" fill="url(#ih-dots)" />
      <g stroke="#b5a9ff" strokeOpacity=".35">
        <circle cx="280" cy="130" r="110" />
        <circle cx="280" cy="130" r="80" />
        <circle cx="280" cy="130" r="140" strokeDasharray="3 7" />
        <path d="M110 130h340M280 0v260M160 10l240 240M160 250 400 10" strokeDasharray="4 8" />
      </g>
      <g stroke="#d9d1ff" strokeWidth="1.2" strokeLinejoin="round">
        <path
          d="m280 55 65 37v76l-65 37-65-37V92l65-37Z"
          fill="#7a69e5"
          fillOpacity=".34"
        />
        <path d="m215 92 65 38 65-38M280 130v75M247 74l65 38v38" />
        <path
          d="m280 81 42 24v49l-42 25-42-25v-49l42-24Z"
          fill="#a595ff"
          fillOpacity=".16"
        />
        <path d="m238 105 42 25 42-25" />
      </g>
      <g fill="#ddd5ff">
        <circle cx="280" cy="130" r="5" />
        <circle cx="215" cy="92" r="3" />
        <circle cx="345" cy="168" r="3" />
        <circle cx="280" cy="55" r="3" />
      </g>
    </svg>
  );
}