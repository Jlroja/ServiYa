'use client'

import { Camera, Loader2 } from 'lucide-react'
import { useRef, useState, useTransition } from 'react'
import { refrescarPerfil } from '@/app/mi-perfil/acciones'
import { comprimirImagen } from '@/lib/imagenes'
import { createClient } from '@/lib/supabase/client'
import { FotoPerfil } from './ui'

/** Foto de perfil con botón de cámara para cambiarla. */
export function CambiarFoto({ uid, nombre, url }: { uid: string; nombre: string; url: string | null }) {
  const entrada = useRef<HTMLInputElement>(null)
  const [vista, setVista] = useState<string | null>(null)
  const [subiendo, iniciar] = useTransition()
  const [error, setError] = useState<string>()

  function elegir(archivo: File | undefined) {
    if (!archivo) return
    iniciar(async () => {
      setError(undefined)
      try {
        const blob = await comprimirImagen(archivo, 800)
        setVista(URL.createObjectURL(blob))
        const supabase = createClient()
        const ruta = `${uid}/perfil.jpg`
        const { error: e1 } = await supabase.storage
          .from('avatares')
          .upload(ruta, blob, { upsert: true, contentType: 'image/jpeg' })
        if (e1) throw new Error('No pudimos subir la foto.')
        const { data } = supabase.storage.from('avatares').getPublicUrl(ruta)
        const { error: e2 } = await supabase
          .from('perfiles')
          .update({ avatar_url: `${data.publicUrl}?v=${Date.now()}` })
          .eq('id', uid)
        if (e2) throw new Error('No pudimos guardar la foto.')
        await refrescarPerfil()
      } catch (err) {
        setVista(null)
        setError((err as Error).message)
      }
    })
  }

  return (
    <div className="relative shrink-0">
      <FotoPerfil
        nombre={nombre}
        url={vista ?? url}
        className="size-28 text-3xl ring-4 ring-[#07130f] sm:size-32"
      />
      <button
        type="button"
        onClick={() => entrada.current?.click()}
        disabled={subiendo}
        className="absolute bottom-1 right-1 grid size-9 place-items-center rounded-full bg-emerald-500 text-[#07130f] shadow-lg ring-4 ring-[#07130f] transition hover:bg-emerald-400"
        aria-label="Cambiar foto de perfil"
        title="Cambiar foto de perfil"
      >
        {subiendo ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
      </button>
      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png"
        className="sr-only"
        onChange={(e) => {
          elegir(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {error && <p className="absolute left-0 top-full mt-2 w-48 text-xs text-red-300">{error}</p>}
    </div>
  )
}
