'use client'

import { Check, Share2 } from 'lucide-react'
import { useState } from 'react'
import { BOTON_VIDRIO } from './ui'

/** Comparte el perfil público (menú nativo en el celular, copiar enlace en el computador). */
export function CompartirPerfil({ ruta, nombre }: { ruta: string; nombre: string }) {
  const [copiado, setCopiado] = useState(false)

  async function compartir() {
    const url = `${window.location.origin}${ruta}`
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: `${nombre} en ServiYa`, url })
        return
      } catch {
        /* el usuario cerró el menú: se copia */
      }
    }
    await navigator.clipboard.writeText(url)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <button type="button" onClick={compartir} className={BOTON_VIDRIO}>
      {copiado ? <Check className="size-4 text-emerald-300" /> : <Share2 className="size-4" />}
      {copiado ? 'Enlace copiado' : 'Compartir perfil'}
    </button>
  )
}
