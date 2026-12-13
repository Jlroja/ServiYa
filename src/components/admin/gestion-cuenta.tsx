'use client'

import { Ban, Loader2, RotateCcw, ShieldAlert, ShieldMinus, Trash2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import {
  eliminarCuenta,
  quitarAdmin,
  reactivarCuenta,
  suspenderCuenta,
  type Resultado,
} from '@/app/admin/acciones'
import { cn } from '@/lib/utils'
import { CAMPO, ErrorAccion, Modal } from './modal'
import { BOTON_PELIGRO, BOTON_PRIMARIO, BOTON_SECUNDARIO } from './ui'

const MOTIVOS = {
  cliente: [
    'Lenguaje ofensivo o acoso a trabajadores.',
    'Reseñas falsas o malintencionadas.',
    'Reportes falsos de forma repetida.',
    'Uso de la plataforma para spam o estafas.',
  ],
  trabajador: [
    'Varias quejas de clientes por mal servicio.',
    'Cobros indebidos o incumplimiento de lo acordado.',
    'Lenguaje ofensivo o acoso a clientes.',
    'Datos o documentos falsos.',
  ],
  admin: [
    'Uso indebido del panel de administración.',
    'Ya no hace parte del equipo.',
    'Cuenta posiblemente comprometida.',
  ],
}

const DESTINO = { cliente: 'clientes', trabajador: 'trabajadores', admin: 'administradores' } as const
const QUIEN = { cliente: 'el cliente', trabajador: 'el trabajador', admin: 'el administrador' } as const

const CONFIRMACION = 'ELIMINAR'

type Props = {
  id: string
  nombre: string
  rol: 'cliente' | 'trabajador' | 'admin'
  suspension: { motivo: string; fecha: string; por: string | null } | null
  /** Qué se borra junto con la cuenta, p. ej. ["3 reseñas", "2 conversaciones"]. */
  impacto: string[]
}

export function GestionCuenta(p: Props) {
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()
  const [modal, setModal] = useState<'suspender' | 'eliminar' | 'degradar' | null>(null)
  const [motivo, setMotivo] = useState('')
  const [confirmacion, setConfirmacion] = useState('')

  const cerrar = () => {
    setModal(null)
    setError(undefined)
  }

  const ejecutar = (accion: () => Promise<Resultado>) =>
    iniciar(async () => {
      setError(undefined)
      const r = await accion()
      if (!r.ok) return setError(r.error)
      setModal(null)
      setMotivo('')
    })

  const quien = QUIEN[p.rol]

  return (
    <div className="space-y-4">
      {p.suspension ? (
        <div className="space-y-2 rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 text-sm">
          <p className="flex items-center gap-2 font-medium text-orange-800 dark:text-orange-300">
            <Ban className="size-4" aria-hidden /> Cuenta suspendida
          </p>
          <p>
            <span className="text-muted-foreground">Motivo:</span> {p.suspension.motivo}
          </p>
          <p className="text-xs text-muted-foreground">
            {p.suspension.fecha}
            {p.suspension.por && ` · por ${p.suspension.por}`}
          </p>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          La cuenta está activa. Si {quien} incumple las normas, puedes suspenderla o eliminarla.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {p.suspension ? (
          <button
            type="button"
            disabled={pendiente}
            onClick={() => ejecutar(() => reactivarCuenta(p.id))}
            className={BOTON_PRIMARIO}
          >
            {pendiente && !modal ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
            Reactivar cuenta
          </button>
        ) : (
          <button type="button" onClick={() => setModal('suspender')} className={BOTON_SECUNDARIO}>
            <Ban className="size-4" /> Suspender
          </button>
        )}
        {p.rol === 'admin' && (
          <button type="button" onClick={() => setModal('degradar')} className={BOTON_SECUNDARIO}>
            <ShieldMinus className="size-4" /> Quitar rol de admin
          </button>
        )}
        <button
          type="button"
          onClick={() => setModal('eliminar')}
          className={cn(BOTON_SECUNDARIO, 'text-red-600 hover:bg-red-500/10 dark:text-red-400')}
        >
          <Trash2 className="size-4" /> Eliminar cuenta
        </button>
      </div>
      {!modal && <ErrorAccion texto={error} />}

      {/* Suspender */}
      <Modal
        abierto={modal === 'suspender'}
        onCerrar={cerrar}
        titulo={`Suspender a ${p.nombre}`}
        descripcion={
          p.rol === 'trabajador'
            ? 'No podrá iniciar sesión, se cerrarán sus sesiones abiertas y su perfil dejará de aparecer en las búsquedas.'
            : p.rol === 'admin'
              ? 'No podrá iniciar sesión ni entrar al panel. Sigue siendo administrador cuando lo reactives.'
              : 'No podrá iniciar sesión y se cerrarán sus sesiones abiertas. Sus reseñas y reportes se conservan.'
        }
      >
        <div className="space-y-3">
          <p className="text-sm font-medium">Motivo</p>
          <div className="flex flex-wrap gap-1.5">
            {MOTIVOS[p.rol].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMotivo(m)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs transition hover:bg-accent',
                  motivo === m && 'border-orange-500/50 bg-orange-500/10',
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Queda guardado para el equipo de administración."
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-ring/40 focus:ring-2"
            aria-label="Motivo de la suspensión"
          />
          <ErrorAccion texto={error} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={cerrar} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={pendiente || motivo.trim().length < 5}
              onClick={() => ejecutar(() => suspenderCuenta(p.id, motivo))}
              className={cn(BOTON_PELIGRO, 'bg-orange-600 hover:bg-orange-500')}
            >
              {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Ban className="size-4" />}
              Suspender cuenta
            </button>
          </div>
        </div>
      </Modal>

      {/* Quitar rol de admin */}
      <Modal
        abierto={modal === 'degradar'}
        onCerrar={cerrar}
        titulo={`¿Quitarle el rol de administrador a ${p.nombre}?`}
        descripcion="Su cuenta queda como cliente: puede seguir usando ServiYa, pero ya no entra al panel. Puedes volver a nombrarlo cuando quieras."
      >
        <div className="space-y-3">
          <ErrorAccion texto={error} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={cerrar} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={pendiente}
              onClick={() => ejecutar(() => quitarAdmin(p.id))}
              className={cn(BOTON_PELIGRO, 'bg-orange-600 hover:bg-orange-500')}
            >
              {pendiente ? <Loader2 className="size-4 animate-spin" /> : <ShieldMinus className="size-4" />}
              Quitar rol de admin
            </button>
          </div>
        </div>
      </Modal>

      {/* Eliminar */}
      <Modal
        abierto={modal === 'eliminar'}
        onCerrar={() => {
          cerrar()
          setConfirmacion('')
        }}
        titulo={`Eliminar la cuenta de ${p.nombre}`}
      >
        <div className="space-y-4">
          <div className="flex gap-3 rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-sm">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-red-600" aria-hidden />
            <div className="space-y-1.5">
              <p className="font-medium">Esto no se puede deshacer.</p>
              <p className="text-muted-foreground">
                Se borran la cuenta, su perfil y sus fotos
                {p.rol === 'trabajador' && ', sus documentos'}
                {p.impacto.length > 0 && <>, junto con {p.impacto.join(', ')}</>}.
              </p>
              {!p.suspension && (
                <p className="text-muted-foreground">
                  Si solo quieres impedir que entre, es mejor <strong>suspenderla</strong>.
                </p>
              )}
            </div>
          </div>
          <label className="block space-y-1.5 text-sm">
            <span>
              Escribe <strong className="font-mono">{CONFIRMACION}</strong> para confirmar
            </span>
            <input
              value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)}
              autoComplete="off"
              className={CAMPO}
            />
          </label>
          <ErrorAccion texto={error} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={cerrar} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={pendiente || confirmacion.trim().toUpperCase() !== CONFIRMACION}
              onClick={() =>
                ejecutar(() => eliminarCuenta(p.id, DESTINO[p.rol]))
              }
              className={BOTON_PELIGRO}
            >
              {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Eliminar para siempre
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
