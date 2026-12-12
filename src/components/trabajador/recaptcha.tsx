'use client'

import { Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type Grecaptcha = {
  render: (
    el: HTMLElement,
    opciones: {
      sitekey: string
      callback: (token: string) => void
      'expired-callback': () => void
      'error-callback': () => void
    },
  ) => number
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
    __serviyaRecaptchaListo?: () => void
  }
}

let cargando: Promise<Grecaptcha> | null = null

/** Carga el script de Google una sola vez, aunque el widget se monte varias veces. */
function cargarRecaptcha() {
  if (cargando) return cargando
  cargando = new Promise<Grecaptcha>((resolve, reject) => {
    if (window.grecaptcha?.render) return resolve(window.grecaptcha)
    window.__serviyaRecaptchaListo = () => resolve(window.grecaptcha!)
    const script = document.createElement('script')
    script.src =
      'https://www.google.com/recaptcha/api.js?onload=__serviyaRecaptchaListo&render=explicit&hl=es'
    script.async = true
    script.onerror = () => {
      cargando = null
      reject(new Error('No cargó el reCAPTCHA'))
    }
    document.head.appendChild(script)
  })
  return cargando
}

/**
 * Casilla "No soy un robot" (reCAPTCHA v2).
 * Para reiniciarla (el token sirve una sola vez) cambia su `key` desde el padre.
 */
export function Recaptcha({ onToken }: { onToken: (token: string | null) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const onTokenRef = useRef(onToken)
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando')

  useEffect(() => {
    onTokenRef.current = onToken
  }, [onToken])

  useEffect(() => {
    const sitekey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
    let cancelado = false
    if (!sitekey) {
      console.error('Falta NEXT_PUBLIC_RECAPTCHA_SITE_KEY en .env.local')
      return
    }
    cargarRecaptcha()
      .then((g) => {
        if (cancelado || !ref.current) return
        const contenedor = document.createElement('div')
        ref.current.replaceChildren(contenedor)
        g.render(contenedor, {
          sitekey,
          callback: (token) => onTokenRef.current(token),
          'expired-callback': () => onTokenRef.current(null),
          'error-callback': () => onTokenRef.current(null),
        })
        setEstado('listo')
      })
      .catch(() => !cancelado && setEstado('error'))
    return () => {
      cancelado = true
    }
  }, [])

  return (
    <div className="min-h-[78px]">
      {estado === 'cargando' && (
        <p className="flex h-[78px] items-center gap-2 text-sm text-neutral-400">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Cargando verificación…
        </p>
      )}
      {estado === 'error' && (
        <p className="text-sm text-red-600">
          No pudimos cargar el reCAPTCHA. Revisa tu conexión y recarga la página.
        </p>
      )}
      <div ref={ref} />
    </div>
  )
}
