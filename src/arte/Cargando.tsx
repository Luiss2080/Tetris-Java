/** Carga: ladrillos que se apilan. */
export function Cargando({ texto = 'Encendiendo el horno…', className = '' }: { texto?: string; className?: string }) {
  return (
    <div role="status" className={`flex flex-col items-center justify-center gap-3 py-16 text-suave ${className}`}>
      <div aria-hidden className="flex w-24 flex-wrap-reverse justify-center gap-1">
        {['brasa', 'maiz', 'esmalte', 'maiz', 'brasa'].map((c, i) => (
          <span key={i} className="apilar h-4 w-11 rounded-[3px]" style={{ background: `var(--${c})`, animationDelay: `${i * 0.14}s` }} />
        ))}
      </div>
      {texto}
    </div>
  )
}
