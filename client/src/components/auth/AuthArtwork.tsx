type Props = {
  mode: 'login' | 'register'
}

const ink = 'var(--color-ink-secondary)'
const soft = 'var(--color-line-strong)'
const faint = 'var(--color-line)'
const paper = 'var(--color-surface)'
const sunken = 'var(--color-sunken)'
const pine = 'var(--color-brand)'
const applied = 'var(--color-applied-dot)'
const interview = 'var(--color-interview-dot)'
const offer = 'var(--color-offer-dot)'
const rejected = 'var(--color-rejected-dot)'

const sw = {
  fill: 'none',
  stroke: ink,
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

/** Login scene: a desk that is already in use — laptop checklist, lamp, board. */
function LoginScene() {
  return (
    <>
      {/* wall clock */}
      <circle cx="74" cy="70" r="26" {...sw} />
      <path d="M74 56v14l10 6" {...sw} />
      <circle cx="74" cy="70" r="2.5" fill={pine} />

      {/* status board */}
      <rect x="292" y="38" width="116" height="94" rx="6" fill={paper} stroke={soft} strokeWidth="2" />
      <path d="M292 62h116" stroke={faint} strokeWidth="2" fill="none" />
      <circle cx="308" cy="50" r="3" fill={pine} />
      <path d="M316 50h52" stroke={faint} strokeWidth="4" strokeLinecap="round" />
      <circle cx="310" cy="80" r="4" fill={applied} />
      <circle cx="330" cy="80" r="4" fill={interview} />
      <circle cx="350" cy="80" r="4" fill={offer} />
      <circle cx="370" cy="80" r="4" fill={rejected} />
      <path d="M308 102h84M308 116h64" stroke={faint} strokeWidth="4" strokeLinecap="round" />

      {/* plant */}
      <path d="M64 196c-14-8-20-22-18-36 10 4 16 12 18 22M64 196c0-16 4-28 12-38 6 10 4 24-2 34M64 196c12-6 22-8 32-4-4 10-14 16-24 16" {...sw} />
      <path d="M48 196h34l-5 30H53l-5-30Z" fill={sunken} stroke={ink} strokeWidth="2" strokeLinejoin="round" />

      {/* laptop with finished checklist */}
      <rect x="118" y="112" width="168" height="106" rx="6" fill={paper} stroke={ink} strokeWidth="2" />
      <rect x="134" y="128" width="136" height="9" rx="4.5" fill={sunken} />
      <path d="M142 156l6 6 10-12" {...sw} stroke={pine} />
      <path d="M172 160h76" stroke={faint} strokeWidth="4" strokeLinecap="round" />
      <path d="M142 184l6 6 10-12" {...sw} stroke={pine} />
      <path d="M172 188h58" stroke={faint} strokeWidth="4" strokeLinecap="round" />
      <circle cx="146" cy="210" r="5" {...sw} />
      <path d="M162 210h66" stroke={faint} strokeWidth="4" strokeLinecap="round" />
      <path d="M104 232h188l14 14H90l14-14Z" fill={sunken} stroke={ink} strokeWidth="2" strokeLinejoin="round" />

      {/* desk lamp */}
      <path d="M352 246v-58l38-26" {...sw} />
      <path d="M376 150l30 12-8 26-30-12 8-26Z" fill={pine} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M334 246h36" {...sw} />

      {/* mug */}
      <path d="M252 210h26v22a6 6 0 0 1-6 6h-14a6 6 0 0 1-6-6v-22Z" fill={paper} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M278 216c8 0 12 4 12 9s-4 9-12 9" {...sw} />

      {/* desk + rug */}
      <path d="M24 246h392" {...sw} />
      <path d="M56 268h296" stroke={faint} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

/** Register scene: a form being filled for the first time. */
function RegisterScene() {
  return (
    <>
      {/* papers behind */}
      <rect x="132" y="52" width="168" height="200" rx="8" fill={sunken} stroke={faint} strokeWidth="2" transform="rotate(-4 216 152)" />
      <rect x="146" y="44" width="168" height="204" rx="8" fill={paper} stroke={soft} strokeWidth="2" transform="rotate(2.5 230 146)" />

      {/* main form */}
      <g transform="rotate(2.5 230 146)">
        <rect x="150" y="40" width="168" height="216" rx="8" fill={paper} stroke={ink} strokeWidth="2" />
        <path d="M218 40h32v14h-32z" fill={sunken} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="234" cy="47" r="3" fill={pine} />
        {/* input rows */}
        <rect x="170" y="76" width="128" height="22" rx="4" fill={sunken} stroke={faint} strokeWidth="1.5" />
        <rect x="170" y="112" width="128" height="22" rx="4" fill={paper} stroke={soft} strokeWidth="1.5" />
        <path d="M182 123h64" stroke={faint} strokeWidth="4" strokeLinecap="round" />
        {/* checklist */}
        <path d="M176 158l7 7 12-14" {...sw} stroke={pine} />
        <path d="M204 162h82" stroke={ink} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <path d="M176 186l7 7 12-14" {...sw} stroke={pine} />
        <path d="M204 190h64" stroke={ink} strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <rect x="172" y="208" width="17" height="17" rx="3" {...sw} />
        <path d="M206 216h52" stroke={faint} strokeWidth="4" strokeLinecap="round" />
        {/* submit bar */}
        <rect x="170" y="238" width="128" height="0" fill="none" />
      </g>
      <rect x="186" y="222" width="92" height="18" rx="4" fill={pine} opacity="0.18" transform="rotate(2.5 232 231)" />

      {/* pencil */}
      <g transform="rotate(38 330 210)">
        <rect x="318" y="160" width="20" height="86" rx="3" fill={sunken} stroke={ink} strokeWidth="2" />
        <path d="M318 246h20l-10 20-10-20Z" fill={paper} stroke={ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M328 266v-12" stroke={pine} strokeWidth="3" strokeLinecap="round" />
        <path d="M318 176h20" stroke={soft} strokeWidth="2" />
      </g>

      {/* mini calendar with target */}
      <rect x="52" y="176" width="76" height="70" rx="6" fill={paper} stroke={ink} strokeWidth="2" />
      <path d="M52 198h76" stroke={soft} strokeWidth="2" />
      <path d="M70 166v14M110 166v14" {...sw} stroke={pine} />
      <circle cx="90" cy="224" r="11" fill="none" stroke={pine} strokeWidth="2.5" />
      <circle cx="90" cy="224" r="3.5" fill={pine} />

      {/* plant */}
      <path d="M352 246c-12-7-17-20-15-33 9 3 14 10 15 20M352 246c0-15 4-26 11-35 6 9 3 22-2 31" {...sw} stroke={pine} />
      <path d="M338 246h30l-4 26h-22l-4-26Z" fill={sunken} stroke={ink} strokeWidth="2" strokeLinejoin="round" />

      {/* target sparkle */}
      <circle cx="372" cy="72" r="13" fill="none" stroke={pine} strokeWidth="2" />
      <path d="M372 50v10M372 84v10M350 72h10M384 72h10" stroke={pine} strokeWidth="2" strokeLinecap="round" />
      <path d="M56 246h368" {...sw} />
      <path d="M88 268h272" stroke={faint} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

/**
 * Decorative office scenes for the auth rail, drawn in the product's own
 * tokens: stone linework, pine reserved for brand moments, status colours
 * only as the four dots on the login board. One scene per mode so the two
 * pages feel related but not identical.
 */
export function AuthArtwork({ mode }: Props) {
  return (
    <svg
      viewBox="0 0 440 300"
      className="h-auto w-full"
      focusable="false"
      aria-hidden="true"
    >
      {mode === 'login' ? <LoginScene /> : <RegisterScene />}
    </svg>
  )
}
