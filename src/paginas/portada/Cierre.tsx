/** Llamada final. */
import { Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { claseBoton } from '../../componentes/claseBoton'
import { Mascota } from '../../componentes/Mascota'
import { enlaceWhatsApp } from '../../sitio/config'
import { useContacto } from '../../sitio/contacto'
import { LogoRed } from '../../sitio/Redes'
import { Seccion } from './Seccion'

export function Cierre() {
  const { whatsapp } = useContacto()
  return (
    <Seccion fondo="ondas" etiqueta="Última hilada" titulo="El muro te" resalte="espera" texto="Una partida dura lo que tú quieras. La primera hilada sale en menos de un minuto.">
      <Mascota animo="feliz" className="flota size-28" />
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/jugar/maraton" className={`${claseBoton('maiz')} no-underline`}><Play aria-hidden className="size-4" /> Empezar a jugar</Link>
        {whatsapp && (
          <a href={enlaceWhatsApp(whatsapp, 'Hola, tengo una consulta sobre Hornada.')} target="_blank" rel="noopener noreferrer" className={`${claseBoton('contorno')} no-underline`}>
            <LogoRed red="whatsapp" className="size-4" /> Escribir por WhatsApp
          </a>
        )}
      </div>
    </Seccion>
  )
}
