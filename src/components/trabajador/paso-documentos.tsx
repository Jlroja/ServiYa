'use client'

import {
  Camera,
  CheckCircle2,
  IdCard,
  ImagePlus,
  Loader2,
  Lock,
  RefreshCw,
  Send,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useId, useState } from 'react'
import { Aviso } from '@/components/auth/piezas'
import { comprimirImagen } from '@/lib/imagenes'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type Clave = 'frente' | 'reverso' | 'perfil'

const ARCHIVOS: {
  clave: Clave
  titulo: string
  ayuda: string
  icono: LucideIcon
  bucket: 'documentos' | 'avatares'
  nombre: string
}[] = [
  {
    clave: 'frente',
    titulo: 'Documento · frente',
    ayuda: 'Que se lean tu nombre y número',
    icono: IdCard,
    bucket: 'documentos',
    nombre: 'documento-frente.jpg',
  },
  {
    clave: 'reverso',
    titulo: 'Documento · reverso',
    ayuda: 'La parte de atrás, completa',
    icono: IdCard,
    bucket: 'documentos',
    nombre: 'documento-reverso.jpg',
  },
  {
    clave: 'perfil',
    titulo: 'Tu foto de perfil',
    ayuda: 'De frente, con buena luz',
    icono: UserRound,
    bucket: 'avatares',
    nombre: 'perfil.jpg',
  },
]

type Estado = 'pendiente' | 'subiendo' | 'listo'
/** La foto ya comprimida y su URL local para la vista previa. */
type Foto = { blob: Blob; url: string }

export function PasoDocumentos({
  motivoRechazo,
  onEnviada,
}: {
  motivoRechazo?: string | null
  onEnviada: () => void
}) {
  const [fotos, setFotos] = useState<Partial<Record<Clave, Foto>>>({})
  const [estados, setEstados] = useState<Partial<Record<Clave, Estado>>>({})
  const [errores, setErrores] = useState<Partial<Record<Clave, string>>>({})
  const [error, setError] = useState<string>()
  const [enviando, setEnviando] = useState(false)

  const completas = ARCHIVOS.every((a) => fotos[a.clave])

  async function elegir(clave: Clave, archivo: File | undefined) {
    if (!archivo) return
    setErrores((e) => ({ ...e, [clave]: undefined }))
    try {
      const blob = await comprimirImagen(archivo, clave === 'perfil' ? 800 : 1600)
      const url = URL.createObjectURL(blob)
      setFotos((f) => {
        if (f[clave]) URL.revokeObjectURL(f[clave].url)
        return { ...f, [clave]: { blob, url } }
      })
      setEstados((s) => ({ ...s, [clave]: 'pendiente' }))
    } catch (err) {
      setErrores((e) => ({ ...e, [clave]: (err as Error).message }))
    }
  }

  async function enviar() {
    setError(undefined)
    if (!completas) return setError('Sube las tres fotos para enviar tu solicitud.')
    setEnviando(true)
    try {
      const supabase = createClient()
      const { data: auth } = await supabase.auth.getUser()
      const uid = auth.user?.id
      if (!uid) throw new Error('Tu sesión expiró. Inicia sesión de nuevo.')

      for (const a of ARCHIVOS) {
        if (estados[a.clave] === 'listo') continue
        setEstados((s) => ({ ...s, [a.clave]: 'subiendo' }))
        const { error } = await supabase.storage
          .from(a.bucket)
          .upload(`${uid}/${a.nombre}`, fotos[a.clave]!.blob, { upsert: true, contentType: 'image/jpeg' })
        if (error) {
          setEstados((s) => ({ ...s, [a.clave]: 'pendiente' }))
          throw new Error(`No pudimos subir "${a.titulo}". Inténtalo de nuevo.`)
        }
        setEstados((s) => ({ ...s, [a.clave]: 'listo' }))
      }

      // Foto de perfil pública (con ?v= para que el navegador no muestre la anterior).
      const { data: url } = supabase.storage.from('avatares').getPublicUrl(`${uid}/perfil.jpg`)
      const { error: errorPerfil } = await supabase
        .from('perfiles')
        .update({ avatar_url: `${url.publicUrl}?v=${Date.now()}` })
        .eq('id', uid)
      if (errorPerfil) throw new Error('No pudimos guardar tu foto de perfil.')

      const { error: errorEnvio } = await supabase.rpc('enviar_solicitud_trabajador')
      if (errorEnvio) throw new Error(errorEnvio.message || 'No pudimos enviar tu solicitud.')

      onEnviada()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="space-y-5">
      {motivoRechazo && (
        <Aviso>
          Tu solicitud anterior fue rechazada: {motivoRechazo}. Sube de nuevo tus fotos para que la
          revisemos otra vez.
        </Aviso>
      )}
      {error && <Aviso>{error}</Aviso>}

      <div className="grid gap-3 sm:grid-cols-3">
        {ARCHIVOS.map((a) => (
          <SubirFoto
            key={a.clave}
            titulo={a.titulo}
            ayuda={a.ayuda}
            icono={a.icono}
            redonda={a.clave === 'perfil'}
            foto={fotos[a.clave]}
            estado={estados[a.clave]}
            error={errores[a.clave]}
            deshabilitado={enviando}
            onElegir={(f) => elegir(a.clave, f)}
          />
        ))}
      </div>

      <ul className="grid gap-1.5 rounded-2xl bg-neutral-50 p-4 text-[13px] text-neutral-600 ring-1 ring-neutral-200/70">
        <li className="flex gap-2">
          <Camera className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
          Fotos nítidas, sin reflejos ni dedos tapando los datos.
        </li>
        <li className="flex gap-2">
          <Lock className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
          Tu documento es privado: solo lo ven nuestros asesores para verificar tu identidad.
        </li>
      </ul>

      <button
        type="button"
        onClick={enviar}
        disabled={enviando}
        className={cn(
          'flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-px disabled:cursor-wait',
          completas
            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 hover:bg-emerald-500'
            : 'bg-neutral-200 text-neutral-500',
        )}
      >
        {enviando ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Send className="size-4" aria-hidden />
        )}
        {enviando ? 'Enviando tu solicitud…' : 'Enviar solicitud'}
      </button>
    </div>
  )
}

function SubirFoto({
  titulo,
  ayuda,
  icono: Icono,
  redonda,
  foto,
  estado,
  error,
  deshabilitado,
  onElegir,
}: {
  titulo: string
  ayuda: string
  icono: LucideIcon
  redonda?: boolean
  foto?: Foto
  estado?: Estado
  error?: string
  deshabilitado: boolean
  onElegir: (archivo: File | undefined) => void
}) {
  const id = useId()
  const [arrastrando, setArrastrando] = useState(false)

  return (
    <div>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault()
          setArrastrando(true)
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => {
          e.preventDefault()
          setArrastrando(false)
          if (!deshabilitado) onElegir(e.dataTransfer.files[0])
        }}
        className={cn(
          'group relative flex aspect-[4/3] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center transition',
          'has-focus-visible:ring-4 has-focus-visible:ring-emerald-500/25',
          foto
            ? 'border-emerald-400 bg-emerald-50'
            : arrastrando
              ? 'border-emerald-500 bg-emerald-50'
              : 'border-neutral-200 bg-neutral-50 hover:border-emerald-400 hover:bg-emerald-50/50',
          error && 'border-red-300',
          deshabilitado && 'pointer-events-none',
        )}
      >
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          disabled={deshabilitado}
          onChange={(e) => {
            onElegir(e.target.files?.[0])
            e.target.value = ''
          }}
        />

        {foto ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:) */}
            <img
              src={foto.url}
              alt={`Vista previa: ${titulo}`}
              className={cn(
                'absolute inset-0 size-full object-cover',
                redonda && 'inset-[12%] size-[76%] rounded-full object-cover ring-4 ring-white',
              )}
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
              <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800">
                <RefreshCw className="size-3.5" aria-hidden /> Cambiar
              </span>
            </span>
            <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white shadow">
              {estado === 'subiendo' ? (
                <Loader2 className="size-4 animate-spin text-emerald-600" aria-hidden />
              ) : (
                <CheckCircle2 className="size-5 text-emerald-600" aria-hidden />
              )}
            </span>
          </>
        ) : (
          <>
            <span className="grid size-11 place-items-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-neutral-200 transition group-hover:scale-110">
              <Icono className="size-5" aria-hidden />
            </span>
            <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <ImagePlus className="size-3.5" aria-hidden /> Subir foto
            </span>
          </>
        )}
      </label>
      <p className="mt-2 text-[13px] font-semibold text-neutral-800">{titulo}</p>
      <p className="text-xs text-neutral-500">{ayuda}</p>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
