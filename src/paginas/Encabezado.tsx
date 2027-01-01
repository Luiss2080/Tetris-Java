export function Encabezado({ etiqueta, titulo, resalte, texto }: { etiqueta: string; titulo: string; resalte: string; texto: string }) {
  return (
    <header className="mx-auto flex max-w-2xl flex-col items-center gap-2 text-center">
      <span className="rounded-full border border-borde bg-panel px-3 py-1 text-sm font-bold text-esmalte">{etiqueta}</span>
      <h1 className="m-0 text-4xl font-extrabold sm:text-5xl">
        {titulo} <span className="text-maiz">{resalte}</span>
      </h1>
      <p className="m-0 text-suave">{texto}</p>
    </header>
  )
}
