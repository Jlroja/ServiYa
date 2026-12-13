'use client'

import { CheckCircle2, Loader2, UserPlus } from 'lucide-react'
import { useState, useTransition } from 'react'
import { proponerAdmin } from '@/app/admin/acciones'
import { CAMPO, ErrorAccion } from './modal'
import { BOTON_PRIMARIO } from './ui'

/** Super admin: nombra directamente. Admin normal: deja una propuesta para el super admin. */
export function ProponerAdmin({ esSuperAdmin }: { esSuperAdmin: boolean }) {
  const [pendiente, iniciar] = useTransition()
  const [correo, setCorreo] = useState('')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState<string>()
  const [exito, setExito] = useState<string>()

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        iniciar(async () => {
          setError(undefined)
          setExito(undefined)
          const r = await proponerAdmin(correo, motivo)
          if (!r.ok) return setError(r.error)
          setExito(
            r.nombrado
              ? `${correo} ya es administrador.`
              : `Propuesta enviada. El super administrador debe aceptarla.`,
          )
          setCorreo('')
          setMotivo('')
        })
      }}
    >
      <p className="text-sm text-muted-foreground">
        {esSuperAdmin
          ? 'Escribe el correo de una cuenta de cliente ya registrada. Quedará como administrador de inmediato.'
          : 'Escribe el correo de una cuenta de cliente ya registrada. El super administrador decidirá si la acepta.'}
      </p>
      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Correo</span>
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="nombre@ejemplo.com"
          required
          className={CAMPO}
        />
      </label>
      {!esSuperAdmin && (
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium">¿Por qué? (opcional)</span>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={2}
            maxLength={500}
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-ring/40 focus:ring-2"
          />
        </label>
      )}
      <ErrorAccion texto={error} />
      {exito && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden /> {exito}
        </p>
      )}
      <button type="submit" disabled={pendiente || !correo.trim()} className={BOTON_PRIMARIO}>
        {pendiente ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
        {esSuperAdmin ? 'Nombrar administrador' : 'Proponer administrador'}
      </button>
    </form>
  )
}
