'use client'

import { CheckCircle2, Loader2, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { eliminarIncompletos } from '@/app/admin/acciones'
import { cn } from '@/lib/utils'
import { ErrorAccion, Modal } from './modal'
import { Avatar, BOTON_PELIGRO, BOTON_SECUNDARIO, Insignia } from './ui'

export type Incompleto = {
  id: string
  nombre: string
  avatar: string | null
  correo: string
  rol: 'cliente' | 'trabajador'
  etapa: 'correo_sin_confirmar' | 'sin_datos' | 'sin_documentos'
  registro: string
  hace: string
  enlace: string | null
}

const FALTA: Record<Incompleto['etapa'], { texto: string; clase: string }> = {
  correo_sin_confirmar: {
    texto: 'No confirmó el correo',
    clase: 'bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300',
  },
  sin_datos: {
    texto: 'No llenó sus datos',
    clase: 'bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300',
  },
  sin_documentos: {
    texto: 'No envió documentos',
    clase: 'bg-orange-400/15 text-orange-800 ring-orange-500/25 dark:text-orange-300',
  },
}

const ROL = { cliente: 'Cliente', trabajador: 'Trabajador' }

export function ListaIncompletos({ filas }: { filas: Incompleto[] }) {
  const [elegidos, setElegidos] = useState<Set<string>>(new Set())
  const [aBorrar, setABorrar] = useState<string[] | null>(null)
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()
  const [exito, setExito] = useState<string>()

  // Si una fila desaparece (ya se borró), deja de contar como elegida.
  const visibles = new Set(filas.map((f) => f.id))
  const seleccion = [...elegidos].filter((id) => visibles.has(id))
  const todos = filas.length > 0 && seleccion.length === filas.length

  const alternar = (id: string) =>
    setElegidos((prev) => {
      const s = new Set(prev)
      if (s.has(id)) s.delete(id)
      else s.add(id)
      return s
    })

  const confirmar = () =>
    iniciar(async () => {
      if (!aBorrar) return
      setError(undefined)
      const r = await eliminarIncompletos(aBorrar)
      if (!r.ok) return setError(r.error)
      setExito(
        r.eliminados === 1 ? 'Se eliminó 1 cuenta.' : `Se eliminaron ${r.eliminados} cuentas.`,
      )
      setElegidos(new Set())
      setABorrar(null)
    })

  const nombres = filas.filter((f) => aBorrar?.includes(f.id)).map((f) => f.nombre)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
        <p className="text-sm text-muted-foreground">
          Cuentas que se crearon pero nunca terminaron el registro. Eliminarlas no afecta a nadie más.
        </p>
        <button
          type="button"
          disabled={seleccion.length === 0}
          onClick={() => {
            setExito(undefined)
            setError(undefined)
            setABorrar(seleccion)
          }}
          className={BOTON_PELIGRO}
        >
          <Trash2 className="size-4" />
          Eliminar seleccionadas{seleccion.length > 0 && ` (${seleccion.length})`}
        </button>
      </div>

      {exito && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden /> {exito}
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={todos}
                  onChange={() => setElegidos(todos ? new Set() : new Set(filas.map((f) => f.id)))}
                  aria-label="Elegir todas"
                  className="accent-red-600"
                />
              </th>
              <th className="px-4 py-3 font-medium">Usuario</th>
              <th className="px-4 py-3 font-medium">Rol</th>
              <th className="px-4 py-3 font-medium">Qué le falta</th>
              <th className="px-4 py-3 font-medium">Registro</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y">
            {filas.map((f) => (
              <tr key={f.id} className={cn('transition hover:bg-accent/40', elegidos.has(f.id) && 'bg-red-500/5')}>
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={elegidos.has(f.id)}
                    onChange={() => alternar(f.id)}
                    aria-label={`Elegir a ${f.nombre}`}
                    className="accent-red-600"
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar nombre={f.nombre} url={f.avatar} />
                    <div className="min-w-0">
                      {f.enlace ? (
                        <Link href={f.enlace} className="font-medium hover:underline">
                          {f.nombre}
                        </Link>
                      ) : (
                        <p className="font-medium">{f.nombre}</p>
                      )}
                      <p className="truncate text-xs text-muted-foreground">{f.correo}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{ROL[f.rol]}</td>
                <td className="px-4 py-3">
                  <Insignia clase={FALTA[f.etapa].clase}>{FALTA[f.etapa].texto}</Insignia>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  <span className="block">{f.registro}</span>
                  <span className="text-xs">{f.hace}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setExito(undefined)
                      setError(undefined)
                      setABorrar([f.id])
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
                  >
                    <Trash2 className="size-3.5" /> Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        abierto={aBorrar !== null}
        onCerrar={() => setABorrar(null)}
        titulo={
          nombres.length === 1 ? `¿Eliminar la cuenta de ${nombres[0]}?` : `¿Eliminar ${nombres.length} cuentas?`
        }
        descripcion="Se borran la cuenta, su perfil y los archivos que alcanzó a subir. No se puede deshacer; si la persona vuelve, tendrá que registrarse de nuevo."
      >
        <div className="space-y-3">
          {nombres.length > 1 && (
            <p className="max-h-32 overflow-y-auto rounded-lg bg-muted px-3 py-2 text-sm">{nombres.join(', ')}</p>
          )}
          <ErrorAccion texto={error} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setABorrar(null)} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button type="button" disabled={pendiente} onClick={confirmar} className={BOTON_PELIGRO}>
              {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Eliminar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
