/** Recuperar la contraseña: enlace de un solo uso, con vencimiento, y respuesta idéntica exista o no la cuenta. */
import type { FastifyInstance } from 'fastify'
import { errorClave } from '../../src/compartido/cuentas'
import type { Contexto } from '../contexto'
import { exigir, texto } from '../errores'
import { cifrarClave, huella, tokenNuevo } from '../seguridad/claves'
import { crearLimite } from '../seguridad/limite'

export const MINUTOS_ENLACE = 30
const RESPUESTA = { mensaje: 'Si ese correo tiene una cuenta, te enviamos un enlace para cambiar la contraseña.' }

export async function rutasRecuperacion(app: FastifyInstance, { base, correo, config, ahora }: Contexto) {
  const porIp = crearLimite(5, 3_600_000, ahora)
  const porCorreo = crearLimite(3, 3_600_000, ahora)

  app.post('/api/cuenta/recuperar', async (peticion) => {
    const para = texto(peticion.body, 'correo').trim().toLowerCase()
    exigir(porIp.intentar(peticion.ip), 429, 'Demasiadas solicitudes. Prueba más tarde.')
    const usuario = await base.una<{ id: number }>('SELECT id FROM usuarios WHERE correo = ?', [para])
    if (usuario && porCorreo.intentar(para)) {
      const token = tokenNuevo()
      await base.ejecutar('DELETE FROM recuperaciones WHERE usuario_id = ?', [usuario.id])
      await base.ejecutar('INSERT INTO recuperaciones (token_hash, usuario_id, expira_en) VALUES (?, ?, ?)', [
        huella(token), usuario.id, new Date(ahora() + MINUTOS_ENLACE * 60_000),
      ])
      // El token va tras «#»: el navegador no lo envía al servidor ni queda en registros.
      await correo({
        para,
        asunto: 'Hornada: cambia tu contraseña',
        cuerpo: `Abre este enlace en los próximos ${MINUTOS_ENLACE} minutos:\n${config.appUrl}/restablecer#${token}\n\nSi no lo pediste, ignora este mensaje.`,
      })
    }
    return RESPUESTA
  })

  app.post('/api/cuenta/restablecer', async (peticion) => {
    exigir(porIp.intentar(`r|${peticion.ip}`), 429, 'Demasiadas solicitudes. Prueba más tarde.')
    const token = texto(peticion.body, 'token')
    const clave = texto(peticion.body, 'clave')
    const fallo = errorClave(clave)
    exigir(!fallo, 400, fallo ?? '')
    // Marcar como usado y comprobar en un solo paso impide usar el enlace dos veces a la vez.
    const momento = new Date(ahora())
    const { affectedRows } = await base.ejecutar(
      'UPDATE recuperaciones SET usado_en = ? WHERE token_hash = ? AND usado_en IS NULL AND expira_en > ?',
      [momento, huella(token), momento],
    )
    exigir(affectedRows === 1, 400, 'El enlace no es válido o ya venció. Pide uno nuevo.')
    const fila = await base.una<{ usuario_id: number }>('SELECT usuario_id FROM recuperaciones WHERE token_hash = ?', [huella(token)])
    await base.ejecutar('UPDATE usuarios SET clave_hash = ? WHERE id = ?', [await cifrarClave(clave), fila!.usuario_id])
    await base.ejecutar('DELETE FROM sesiones WHERE usuario_id = ?', [fila!.usuario_id])
    return { ok: true }
  })
}
