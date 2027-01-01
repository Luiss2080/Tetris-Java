/** Horno de ladrillos con la llama encendida; lo que se le pase va dentro de la boca. */
import type { ReactNode } from 'react'

export function Llama({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" className={className} aria-hidden>
      {[[6, '#ef5b3c', 0], [20, '#f5b83d', 0.3], [34, '#ef5b3c', 0.15]].map(([x, color, t]) => (
        <path key={x} className="llama" style={{ animationDelay: `${t}s` }} fill={String(color)} d={`M${x} 40c-6-12 8-16 8-32 10 10 18 22 8 32z`} />
      ))}
    </svg>
  )
}

export function Horno({ children, pie }: { children: ReactNode; pie?: ReactNode }) {
  return (
    <div className="flex w-full max-w-xs flex-col items-center">
      <span aria-hidden className="h-7 w-14 rounded-t-md bg-[repeating-linear-gradient(#a8321b_0_8px,#4a1230_8px_10px)]" />
      <div className="w-full rounded-t-[10rem] rounded-b-xl bg-[linear-gradient(#5b2a1e_2px,transparent_2px),linear-gradient(90deg,#5b2a1e_2px,transparent_2px),linear-gradient(#c65a36,#8f3320)] bg-[length:100%_18px,38px_100%,100%] p-5 shadow-[0_10px_0_#4a1c12,0_30px_50px_-20px_#000]">
        <div className="arco flex flex-col items-center gap-1 border-4 border-[#f5b83d] bg-[radial-gradient(circle_at_50%_115%,#7a2a12,#14070c_65%)] px-4 pb-2 pt-10">
          {children}
          <Llama className="h-8 w-24" />
        </div>
      </div>
      {pie}
    </div>
  )
}
