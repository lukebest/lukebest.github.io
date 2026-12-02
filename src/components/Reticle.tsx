export function Reticle() {
  return (
    <svg className="reticle" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="86" />
      <circle cx="100" cy="100" r="58" />
      <circle cx="100" cy="100" r="8" />
      <path d="M100 6 V28 M100 172 V194 M6 100 H28 M172 100 H194" />
      <g className="reticle-spin">
        <polygon points="100,18 171,59 171,141 100,182 29,141 29,59" />
        <polygon points="100,42 148,70 148,130 100,158 52,130 52,70" />
      </g>
      <g className="reticle-spin reticle-spin-reverse">
        <circle cx="100" cy="100" r="72" strokeDasharray="8 14" />
      </g>
    </svg>
  );
}
