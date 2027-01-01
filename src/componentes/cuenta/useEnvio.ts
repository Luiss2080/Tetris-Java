/** Estado de un formulario que habla con la API. */
import { useState, type FormEvent } from 'react'
import { mensajeDe } from '../../api/cliente'

export function useEnvio(enviar: () => Promise<string | void>) {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [hecho, setHecho] = useState('')

  const alEnviar = async (e: FormEvent) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    setHecho('')
    try {
      setHecho((await enviar()) ?? '')
    } catch (fallo) {
      setError(mensajeDe(fallo))
    }
    setEnviando(false)
  }

  return { enviando, error, hecho, alEnviar }
}
