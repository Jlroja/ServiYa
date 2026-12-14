'use client'

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Loader2,
  MessageSquareText,
  Pencil,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import { useRef, useState, useTransition, type ReactNode } from 'react'
import { borrarFoto, comentarFoto, ordenarFotos, refrescarPerfil } from '@/app/mi-perfil/acciones'
import { comprimirImagen } from '@/lib/imagenes'
import { createClient } from '@/lib/supabase/client'
import { MAX_COMENTARIO_FOTO, MAX_FOTOS } from '@/lib/trabajador/perfil'
import { cn } from '@/lib/utils'
import { BOTON_VERDE, BOTON_VIDRIO, CAMPO_OSCURO } from './ui'

export type FotoGaleria = { id: number; url: string; descripcion: string | null }

type PorSubir = {
  clave: string
  blob: Blob
  vista: string
  comentario: string
  estado: 'listo' | 'subiendo' | 'subida' | 'error'
}

export function GaleriaEditor({ uid, fotos }: { uid: string; fotos: FotoGaleria[] }) {
  // La lista local permite reordenar al instante; se sincroniza cuando el servidor manda otra.
  const [lista, setLista] = useState(fotos)
  const [previas, setPrevias] = useState(fotos)
  if (previas !== fotos) {
    setPrevias(fotos)
    setLista(fotos)
  }

  const [cola, setCola] = useState<PorSubir[]>([])
  const [error, setError] = useState<string>()
  const [arrastrando, setArrastrando] = useState(false)
  const [publicando, iniciarPublicar] = useTransition()
  const entrada = useRef<HTMLInputElement>(null)

  const espacio = MAX_FOTOS - lista.length - cola.length

  async function agregar(archivos: FileList | File[]) {
    setError(undefined)
    const elegidas = [...archivos].filter((a) => a.type.startsWith('image/'))
    if (!elegidas.length) return setError('Elige fotos en JPG o PNG.')
    if (elegidas.length > espacio) {
      setError(
        espacio > 0
          ? `Solo puedes agregar ${espacio} foto${espacio === 1 ? '' : 's'} más (máximo ${MAX_FOTOS}).`
          : `Ya tienes ${MAX_FOTOS} fotos. Borra alguna para subir otra.`,
      )
    }
    const nuevas: PorSubir[] = []
    for (const archivo of elegidas.slice(0, Math.max(0, espacio))) {
      try {
        const blob = await comprimirImagen(archivo, 1600)
        nuevas.push({
          clave: crypto.randomUUID(),
          blob,
          vista: URL.createObjectURL(blob),
          comentario: '',
          estado: 'listo',
        })
      } catch (e) {
        setError((e as Error).message)
      }
    }
    setCola((c) => [...c, ...nuevas])
  }

  const quitar = (clave: string) =>
    setCola((c) => {
      const f = c.find((x) => x.clave === clave)
      if (f) URL.revokeObjectURL(f.vista)
      return c.filter((x) => x.clave !== clave)
    })

  function publicar() {
    iniciarPublicar(async () => {
      setError(undefined)
      const supabase = createClient()
      let orden = lista.length
      let fallos = 0
      for (const f of cola) {
        if (f.estado === 'subida') continue
        setCola((c) => c.map((x) => (x.clave === f.clave ? { ...x, estado: 'subiendo' } : x)))
        const ruta = `${uid}/${crypto.randomUUID()}.jpg`
        const { error: e1 } = await supabase.storage
          .from('trabajos')
          .upload(ruta, f.blob, { contentType: 'image/jpeg' })
        const { error: e2 } = e1
          ? { error: e1 }
          : await supabase.from('fotos_trabajo').insert({
              trabajador_id: uid,
              storage_path: ruta,
              descripcion: f.comentario.trim().slice(0, MAX_COMENTARIO_FOTO) || null,
              orden: orden++,
            })
        if (e2) {
          if (!e1) await supabase.storage.from('trabajos').remove([ruta])
          fallos++
        }
        setCola((c) => c.map((x) => (x.clave === f.clave ? { ...x, estado: e2 ? 'error' : 'subida' } : x)))
      }
      await refrescarPerfil()
      setCola((c) => {
        c.filter((x) => x.estado === 'subida').forEach((x) => URL.revokeObjectURL(x.vista))
        return c.filter((x) => x.estado !== 'subida')
      })
      if (fallos) setError(`No pudimos subir ${fallos} foto${fallos === 1 ? '' : 's'}. Inténtalo de nuevo.`)
    })
  }

  function mover(indice: number, paso: -1 | 1) {
    const destino = indice + paso
    if (destino < 0 || destino >= lista.length) return
    const nueva = [...lista]
    ;[nueva[indice], nueva[destino]] = [nueva[destino], nueva[indice]]
    setLista(nueva)
    void ordenarFotos(nueva.map((f) => f.id))
  }

  return (
    <div className="space-y-6">
      {/* Medidor */}
      <div className="flex items-center gap-3 text-sm text-white/60">
        <span className="tabular-nums">
          <strong className="text-white">{lista.length}</strong> de {MAX_FOTOS} fotos
        </span>
        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <span
            className="block h-full rounded-full bg-emerald-400 transition-[width]"
            style={{ width: `${(lista.length / MAX_FOTOS) * 100}%` }}
          />
        </span>
      </div>

      {/* Zona para soltar fotos */}
      {espacio > 0 && (
        <button
          type="button"
          onClick={() => entrada.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setArrastrando(true)
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault()
            setArrastrando(false)
            void agregar(e.dataTransfer.files)
          }}
          disabled={publicando}
          className={cn(
            'group flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition',
            arrastrando
              ? 'border-emerald-400 bg-emerald-400/10'
              : 'border-white/15 bg-white/[0.02] hover:border-emerald-400/50 hover:bg-white/[0.04]',
          )}
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300 transition group-hover:scale-105">
            <UploadCloud className="size-7" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold">Sube fotos de tus trabajos</span>
            <span className="mt-1 block text-sm text-white/50">
              Arrástralas aquí o toca para elegirlas · JPG o PNG · puedes elegir varias
            </span>
          </span>
        </button>
      )}
      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) void agregar(e.target.files)
          e.target.value = ''
        }}
      />

      {error && (
        <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200 ring-1 ring-red-400/20">
          {error}
        </p>
      )}

      {/* Fotos por publicar */}
      {cola.length > 0 && (
        <div className="space-y-4 rounded-2xl bg-emerald-400/[0.04] p-4 ring-1 ring-emerald-400/20">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm">
              <strong>{cola.length}</strong> foto{cola.length === 1 ? '' : 's'} por publicar. Si quieres, cuenta qué
              hiciste en cada una.
            </p>
            <button type="button" onClick={publicar} disabled={publicando} className={BOTON_VERDE}>
              {publicando ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
              {publicando ? 'Publicando…' : `Publicar ${cola.length === 1 ? 'foto' : `${cola.length} fotos`}`}
            </button>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cola.map((f) => (
              <li key={f.clave} className="overflow-hidden rounded-xl bg-[#0b1d16] ring-1 ring-white/10">
                <div className="relative aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
                  <img src={f.vista} alt="" className="size-full object-cover" />
                  {f.estado === 'subiendo' && (
                    <span className="absolute inset-0 grid place-items-center bg-black/50">
                      <Loader2 className="size-6 animate-spin" />
                    </span>
                  )}
                  {f.estado === 'error' && (
                    <span className="absolute inset-x-0 bottom-0 bg-red-600/90 px-3 py-1 text-xs">No se pudo subir</span>
                  )}
                  {!publicando && (
                    <button
                      type="button"
                      onClick={() => quitar(f.clave)}
                      className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-black/60 backdrop-blur transition hover:bg-black/80"
                      aria-label="Quitar esta foto"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </div>
                <textarea
                  value={f.comentario}
                  onChange={(e) =>
                    setCola((c) => c.map((x) => (x.clave === f.clave ? { ...x, comentario: e.target.value } : x)))
                  }
                  maxLength={MAX_COMENTARIO_FOTO}
                  rows={2}
                  disabled={publicando}
                  placeholder="¿Qué hiciste aquí? (opcional)"
                  className="block w-full resize-none bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none"
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Galería publicada */}
      {lista.length === 0 && cola.length === 0 ? (
        <p className="text-center text-sm text-white/50">
          Aún no tienes fotos. Los perfiles con fotos de trabajos reciben muchos más contactos.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((f, i) => (
            <TarjetaFoto
              key={f.id}
              foto={f}
              primera={i === 0}
              ultima={i === lista.length - 1}
              onMover={(paso) => mover(i, paso)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function TarjetaFoto({
  foto,
  primera,
  ultima,
  onMover,
}: {
  foto: FotoGaleria
  primera: boolean
  ultima: boolean
  onMover: (paso: -1 | 1) => void
}) {
  const [editando, setEditando] = useState(false)
  const [texto, setTexto] = useState(foto.descripcion ?? '')
  const [borrando, setBorrando] = useState(false)
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()

  const guardar = () =>
    iniciar(async () => {
      const r = await comentarFoto(foto.id, texto)
      if (r.ok) setEditando(false)
      else setError(r.error)
    })

  return (
    <li className="group overflow-hidden rounded-xl bg-[#0b1d16] ring-1 ring-white/10">
      <div className="relative aspect-[4/3] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto pública de Storage */}
        <img
          src={foto.url}
          alt={foto.descripcion ?? 'Trabajo realizado'}
          loading="lazy"
          className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {primera && (
          <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium backdrop-blur">
            Portada
          </span>
        )}
        <div className="absolute inset-x-2 bottom-2 flex justify-between opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <span className="flex gap-1">
            <BotonFoto etiqueta="Mover a la izquierda" onClick={() => onMover(-1)} deshabilitado={primera}>
              <ArrowLeft className="size-4" />
            </BotonFoto>
            <BotonFoto etiqueta="Mover a la derecha" onClick={() => onMover(1)} deshabilitado={ultima}>
              <ArrowRight className="size-4" />
            </BotonFoto>
          </span>
          <BotonFoto etiqueta="Borrar foto" onClick={() => setBorrando(true)} peligro>
            <Trash2 className="size-4" />
          </BotonFoto>
        </div>
        {borrando && (
          <div className="absolute inset-0 grid place-items-center bg-black/75 p-4 text-center backdrop-blur-sm">
            <div className="space-y-3">
              <p className="text-sm font-medium">¿Borrar esta foto?</p>
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() =>
                    iniciar(async () => {
                      const r = await borrarFoto(foto.id)
                      if (!r.ok) {
                        setError(r.error)
                        setBorrando(false)
                      }
                    })
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-500 px-4 text-sm font-semibold transition hover:bg-red-400"
                >
                  {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                  Borrar
                </button>
                <button type="button" onClick={() => setBorrando(false)} className={cn(BOTON_VIDRIO, 'h-9')}>
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3">
        {editando ? (
          <div className="space-y-2">
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={MAX_COMENTARIO_FOTO}
              rows={3}
              autoFocus
              placeholder="¿Qué hiciste aquí?"
              className={cn(CAMPO_OSCURO, 'resize-none py-2 text-sm')}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs tabular-nums text-white/40">
                {texto.length}/{MAX_COMENTARIO_FOTO}
              </span>
              <span className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setTexto(foto.descripcion ?? '')
                    setEditando(false)
                  }}
                  className="h-8 rounded-full px-3 text-sm text-white/70 hover:text-white"
                >
                  Cancelar
                </button>
                <button type="button" onClick={guardar} disabled={pendiente} className={cn(BOTON_VERDE, 'h-8 px-3')}>
                  {pendiente ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                  Guardar
                </button>
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="flex w-full items-start gap-2 rounded-lg p-1 text-left text-sm transition hover:bg-white/5"
          >
            {foto.descripcion ? (
              <>
                <span className="line-clamp-2 flex-1 text-white/80">{foto.descripcion}</span>
                <Pencil className="mt-0.5 size-3.5 shrink-0 text-white/40" aria-hidden />
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-white/45">
                <MessageSquareText className="size-4" aria-hidden /> Añadir un comentario
              </span>
            )}
          </button>
        )}
        {error && <p className="mt-1 text-xs text-red-300">{error}</p>}
      </div>
    </li>
  )
}

function BotonFoto({
  etiqueta,
  onClick,
  deshabilitado,
  peligro,
  children,
}: {
  etiqueta: string
  onClick: () => void
  deshabilitado?: boolean
  peligro?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado}
      aria-label={etiqueta}
      title={etiqueta}
      className={cn(
        'grid size-8 place-items-center rounded-full bg-black/60 backdrop-blur transition disabled:opacity-30',
        peligro ? 'hover:bg-red-500' : 'hover:bg-black/85',
      )}
    >
      {children}
    </button>
  )
}
