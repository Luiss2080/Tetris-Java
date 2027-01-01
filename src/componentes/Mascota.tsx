/** Tito, el hornero albañil, con sombreros de obra ganados en el pase. */
import type { Sombrero } from '../taller/coleccion'

export type Animo = 'normal' | 'feliz' | 'preocupado' | 'dormido'

const SOMBRERO: Record<Sombrero['id'], React.ReactNode> = {
  casco: <><path d="M50 38c2-20 42-24 50-2Z" fill="#f5b83d" /><rect x="46" y="36" width="58" height="6" rx="3" fill="#d99a1e" /></>,
  gorra: <><path d="M52 36c3-18 38-20 44 0Z" fill="#17b5a3" /><path d="M86 34h28v6H86z" fill="#0f8f82" /></>,
  chef: <><path d="M58 28c-14-4-8-22 6-17 3-12 24-12 26 0 14-4 19 13 5 17Z" fill="#fff7ea" /><rect x="58" y="27" width="33" height="10" rx="2" fill="#f3e3cc" /></>,
  flor: <>{[0, 72, 144, 216, 288].map((g) => <circle key={g} cx="64" cy="18" r="7" fill="#f27aa8" transform={`rotate(${g} 64 26)`} />)}<circle cx="64" cy="26" r="5" fill="#f5b83d" /></>,
  corona: <path d="m52 38-3-24 14 12 11-18 11 18 14-12-3 24Z" fill="#ffd05a" stroke="#c98a10" strokeWidth="2" />,
}

interface Props {
  animo?: Animo
  sombrero?: Sombrero['id']
  className?: string
}

export function Mascota({ animo = 'normal', sombrero = 'casco', className = '' }: Props) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Tito, el hornero">
      <path d="M22 66 6 52l4 24z" fill="#8a4b26" />
      <ellipse cx="60" cy="72" rx="40" ry="34" fill="#b8693a" />
      <ellipse cx="68" cy="82" rx="26" ry="21" fill="#f3d9b1" />
      <circle cx="74" cy="46" r="24" fill="#b8693a" />
      {SOMBRERO[sombrero]}
      <path d="m95 50 20 5-20 7z" fill="#4a2c1a" />
      {animo === 'dormido' ? (
        <path d="M76 50q6 7 12 0" fill="none" stroke="#231019" strokeWidth="4" strokeLinecap="round" />
      ) : animo === 'feliz' ? (
        <path d="M76 52q6-8 12 0" fill="none" stroke="#231019" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="82" cy="51" r="6" fill="#fff" />
          <circle cx="84" cy={animo === 'preocupado' ? 53 : 51} r="3.4" fill="#231019" style={{ translate: 'var(--mira-x, 0px) var(--mira-y, 0px)' }} />
        </>
      )}
      {animo === 'preocupado' && <path d="m74 42 15 4" stroke="#4a2c1a" strokeWidth="3" strokeLinecap="round" />}
      <path d="M30 70c12-6 28-2 32 10-12 12-28 8-32-10Z" fill="#8a4b26" />
      <path d="M50 104v11M72 104v11M44 116h12M66 116h12" stroke="#4a2c1a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
