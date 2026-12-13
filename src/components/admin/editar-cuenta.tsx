'use client'

import { Loader2, Pencil, Save } from 'lucide-react'
import { useState, useTransition, type ReactNode } from 'react'
import {
  editarAdmin,
  editarCliente,
  editarTrabajador,
  type EdicionTrabajador,
  type Resultado,
} from '@/app/admin/acciones'
import { TIPOS_DOCUMENTO } from '@/lib/trabajador/esquemas'
import { cn } from '@/lib/utils'
import { CAMPO, ErrorAccion, Modal } from './modal'
import { BOTON, BOTON_PRIMARIO, BOTON_SECUNDARIO } from './ui'

function useEdicion() {
  const [abierto, setAbierto] = useState(false)
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()

  const guardar = (accion: () => Promise<Resultado>) =>
    iniciar(async () => {
      setError(undefined)
      const r = await accion()
      if (r.ok) setAbierto(false)
      else setError(r.error)
    })

  const abrir = () => {
    setError(undefined)
    setAbierto(true)
  }
  return { abierto, abrir, cerrar: () => setAbierto(false), pendiente, error, guardar }
}

function BotonEditar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(BOTON, 'h-8 px-2.5 text-muted-foreground hover:bg-accent hover:text-foreground')}
    >
      <Pencil className="size-3.5" /> Editar
    </button>
  )
}

function Campo({ etiqueta, children, className }: { etiqueta: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('block space-y-1.5 text-sm', className)}>
      <span className="font-medium">{etiqueta}</span>
      {children}
    </label>
  )
}

function Pie({ pendiente, onCancelar, error }: { pendiente: boolean; onCancelar: () => void; error?: string }) {
  return (
    <div className="space-y-3 sm:col-span-2">
      <ErrorAccion texto={error} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancelar} className={BOTON_SECUNDARIO}>
          Cancelar
        </button>
        <button type="submit" disabled={pendiente} className={BOTON_PRIMARIO}>
          {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Guardar cambios
        </button>
      </div>
    </div>
  )
}

/* ------------------------------ Trabajador ------------------------------ */

export function EditarTrabajador({
  id,
  inicial,
  categorias,
  oficioPropuesto,
}: {
  id: string
  inicial: EdicionTrabajador
  categorias: { id: number; nombre: string }[]
  oficioPropuesto: string | null
}) {
  const e = useEdicion()
  const [d, setD] = useState(inicial)
  const cambiar = <K extends keyof EdicionTrabajador>(k: K, v: EdicionTrabajador[K]) =>
    setD((prev) => ({ ...prev, [k]: v }))

  return (
    <>
      <BotonEditar
        onClick={() => {
          setD(inicial)
          e.abrir()
        }}
      />
      <Modal abierto={e.abierto} onCerrar={e.cerrar} titulo="Editar trabajador" className="max-w-2xl">
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(ev) => {
            ev.preventDefault()
            e.guardar(() => editarTrabajador(id, d))
          }}
        >
          <Campo etiqueta="Nombre completo" className="sm:col-span-2">
            <input value={d.nombre} onChange={(ev) => cambiar('nombre', ev.target.value)} maxLength={120} className={CAMPO} />
          </Campo>
          <Campo etiqueta="Celular">
            <input
              value={d.telefono}
              onChange={(ev) => cambiar('telefono', ev.target.value)}
              inputMode="numeric"
              maxLength={10}
              className={CAMPO}
            />
          </Campo>
          <Campo etiqueta="Servicio">
            <select
              value={d.categoriaId ?? ''}
              onChange={(ev) => cambiar('categoriaId', ev.target.value ? Number(ev.target.value) : null)}
              className={CAMPO}
            >
              {oficioPropuesto && <option value="">Propone: {oficioPropuesto}</option>}
              {!oficioPropuesto && d.categoriaId === null && <option value="">Elige un servicio…</option>}
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Años de experiencia">
            <input
              type="number"
              min={0}
              max={80}
              value={d.anios}
              onChange={(ev) => cambiar('anios', Number(ev.target.value))}
              className={CAMPO}
            />
          </Campo>
          <Campo etiqueta="Zona de cobertura">
            <input
              value={d.zona}
              onChange={(ev) => cambiar('zona', ev.target.value)}
              maxLength={120}
              placeholder="Ej.: Norte de Bogotá"
              className={CAMPO}
            />
          </Campo>
          <Campo etiqueta="Descripción" className="sm:col-span-2">
            <textarea
              value={d.descripcion}
              onChange={(ev) => cambiar('descripcion', ev.target.value)}
              rows={3}
              maxLength={2000}
              className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-ring/40 focus:ring-2"
            />
          </Campo>
          <Campo etiqueta="Tipo de documento">
            <select
              value={d.tipoDocumento}
              onChange={(ev) => cambiar('tipoDocumento', ev.target.value as EdicionTrabajador['tipoDocumento'])}
              className={CAMPO}
            >
              {TIPOS_DOCUMENTO.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.nombre}
                </option>
              ))}
            </select>
          </Campo>
          <Campo etiqueta="Número de documento">
            <input
              value={d.numeroDocumento}
              onChange={(ev) => cambiar('numeroDocumento', ev.target.value)}
              maxLength={20}
              className={CAMPO}
            />
          </Campo>
          <Campo etiqueta="Dirección" className="sm:col-span-2">
            <input value={d.direccion} onChange={(ev) => cambiar('direccion', ev.target.value)} maxLength={200} className={CAMPO} />
          </Campo>
          <Pie pendiente={e.pendiente} onCancelar={e.cerrar} error={e.error} />
        </form>
      </Modal>
    </>
  )
}

/* -------------------------------- Cliente ------------------------------- */

export function EditarCliente({ id, nombre, tieneFoto }: { id: string; nombre: string; tieneFoto: boolean }) {
  const e = useEdicion()
  const [valor, setValor] = useState(nombre)
  const [quitarFoto, setQuitarFoto] = useState(false)

  return (
    <>
      <BotonEditar
        onClick={() => {
          setValor(nombre)
          setQuitarFoto(false)
          e.abrir()
        }}
      />
      <Modal
        abierto={e.abierto}
        onCerrar={e.cerrar}
        titulo="Editar cliente"
        descripcion="El correo y la contraseña los cambia el propio cliente desde su cuenta."
      >
        <form
          className="grid gap-4"
          onSubmit={(ev) => {
            ev.preventDefault()
            e.guardar(() => editarCliente(id, { nombre: valor, quitarFoto }))
          }}
        >
          <Campo etiqueta="Nombre completo">
            <input value={valor} onChange={(ev) => setValor(ev.target.value)} maxLength={120} className={CAMPO} />
          </Campo>
          {tieneFoto && (
            <label className="flex items-start gap-3 rounded-lg border p-3 text-sm">
              <input
                type="checkbox"
                checked={quitarFoto}
                onChange={(ev) => setQuitarFoto(ev.target.checked)}
                className="mt-0.5 accent-red-600"
              />
              <span>
                <span className="block font-medium">Quitar foto de perfil</span>
                <span className="text-muted-foreground">Úsalo si la foto es inapropiada.</span>
              </span>
            </label>
          )}
          <Pie pendiente={e.pendiente} onCancelar={e.cerrar} error={e.error} />
        </form>
      </Modal>
    </>
  )
}

/* ----------------------------- Administrador ---------------------------- */

export function EditarAdmin({ id, nombre }: { id: string; nombre: string }) {
  const e = useEdicion()
  const [valor, setValor] = useState(nombre)

  return (
    <>
      <BotonEditar
        onClick={() => {
          setValor(nombre)
          e.abrir()
        }}
      />
      <Modal abierto={e.abierto} onCerrar={e.cerrar} titulo="Editar administrador">
        <form
          className="grid gap-4"
          onSubmit={(ev) => {
            ev.preventDefault()
            e.guardar(() => editarAdmin(id, valor))
          }}
        >
          <Campo etiqueta="Nombre completo">
            <input value={valor} onChange={(ev) => setValor(ev.target.value)} maxLength={120} className={CAMPO} />
          </Campo>
          <Pie pendiente={e.pendiente} onCancelar={e.cerrar} error={e.error} />
        </form>
      </Modal>
    </>
  )
}
