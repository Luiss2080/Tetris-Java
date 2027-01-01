import type { ButtonHTMLAttributes } from 'react'
import { claseBoton, type Tono } from './claseBoton'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  tono?: Tono
}

export function Boton({ tono = 'contorno', className = '', ...resto }: Props) {
  return <button type="button" className={`${claseBoton(tono)} ${className}`} {...resto} />
}
