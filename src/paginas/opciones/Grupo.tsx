import type { ReactNode } from 'react'

export function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="ladrillo flex flex-col gap-4 p-5">
      <h2 className="m-0 text-center text-2xl font-extrabold">{titulo}</h2>
      {children}
    </section>
  )
}
