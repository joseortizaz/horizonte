import type { Escudo } from './cumbre'

// El escudo personal dibujado: forma y color elegidos, un símbolo arriba,
// los valores, la fortaleza principal, la causa y el lema en una cinta.

const FORMAS: Record<string, string> = {
  clasico: 'M20 20 H280 V170 Q280 285 150 335 Q20 285 20 170 Z',
  redondo: 'M150 15 C240 15 285 85 285 170 C285 265 225 330 150 330 C75 330 15 265 15 170 C15 85 60 15 150 15 Z',
  bandera: 'M30 15 H270 V285 L150 335 L30 285 Z',
}

function Simbolo({ id }: { id: string }) {
  const p = { fill: '#ffffff', stroke: 'none' }
  switch (id) {
    case 'montana':
      return <path {...p} d="M-28 18 L-6 -18 L5 -2 L13 -12 L30 18 Z" />
    case 'corazon':
      return <path {...p} d="M0 20 C-34 -2 -20 -28 0 -12 C20 -28 34 -2 0 20 Z" />
    case 'sol':
      return (
        <g>
          <circle {...p} r="11" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} {...p} x="-2.5" y="-26" width="5" height="10" rx="2" transform={`rotate(${a})`} />
          ))}
        </g>
      )
    case 'libro':
      return (
        <g>
          <path {...p} d="M-26 -14 Q-13 -21 0 -12 Q13 -21 26 -14 V17 Q13 10 0 19 Q-13 10 -26 17 Z" />
          <path d="M0 -12 V19" stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
        </g>
      )
    case 'arbol':
      return (
        <g>
          <rect {...p} x="-4" y="4" width="8" height="18" />
          <circle {...p} cy="-6" r="17" />
        </g>
      )
    case 'ola':
      return <path {...p} d="M-30 4 Q-15 -18 0 4 T30 4 V18 H-30 Z" />
    case 'faro':
      return (
        <g>
          <path {...p} d="M-9 22 L-6 -10 H6 L9 22 Z" />
          <rect {...p} x="-8" y="-20" width="16" height="9" rx="2" />
          <path d="M8 -16 L30 -24 V-8 Z" fill="rgba(255,255,255,0.6)" />
        </g>
      )
    default:
      return <path {...p} d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z" />
  }
}

interface Props {
  escudo: Escudo
  valores: string[]
  fortaleza: string | null
  causa: string | null
  ancho?: number
}

export function EscudoSvg({ escudo, valores, fortaleza, causa, ancho = 260 }: Props) {
  const texto = { fill: '#ffffff', textAnchor: 'middle' as const, fontFamily: 'sans-serif' }
  const titulo = { ...texto, fontSize: 10, fontWeight: 700, letterSpacing: 1.5, opacity: 0.8 }
  return (
    <svg viewBox="0 0 300 380" width={ancho} role="img" aria-label={`Mi escudo. Lema: ${escudo.lema}`}>
      <path d={FORMAS[escudo.forma] ?? FORMAS.clasico} fill={escudo.color} stroke="#1c2833" strokeWidth="6" />
      <path d={FORMAS[escudo.forma] ?? FORMAS.clasico} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" transform="translate(150 175) scale(0.92) translate(-150 -175)" />
      <g transform="translate(150 68)">
        <Simbolo id={escudo.simbolo} />
      </g>
      <text {...titulo} x="150" y="118">LO QUE VALORO</text>
      {valores.slice(0, 3).map((v, i) => (
        <text key={v} {...texto} x="150" y={137 + i * 18} fontSize="15" fontWeight={i === 0 ? 700 : 400}>
          {v}
        </text>
      ))}
      <text {...titulo} x="150" y="204">MI FORTALEZA</text>
      <text {...texto} x="150" y="222" fontSize="15">{fortaleza ?? '—'}</text>
      <text {...titulo} x="150" y="250">MI HUELLA</text>
      <text
        {...texto}
        x="150"
        y="268"
        fontSize={causa && causa.length > 26 ? 12 : 14}
        {...(causa && causa.length > 26 ? { textLength: 210, lengthAdjust: 'spacingAndGlyphs' as const } : {})}
      >
        {causa ?? '—'}
      </text>
      <path d="M8 318 H292 L280 338 L292 358 H8 L20 338 Z" fill="#fdf6e3" stroke="#1c2833" strokeWidth="3" />
      <text x="150" y="343" textAnchor="middle" fontFamily="serif" fontStyle="italic" fontSize={escudo.lema.length > 34 ? 12 : 15} fill="#1c2833">
        {escudo.lema}
      </text>
    </svg>
  )
}
