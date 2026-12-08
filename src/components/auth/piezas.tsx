import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Aviso({
  tipo = 'error',
  children,
}: {
  tipo?: 'error' | 'exito'
  children: ReactNode
}) {
  const Icono = tipo === 'error' ? AlertCircle : CheckCircle2
  return (
    <div
      role={tipo === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-[13.5px] leading-snug',
        tipo === 'error'
          ? 'bg-red-50 text-red-700 ring-1 ring-red-100'
          : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100',
      )}
    >
      <Icono className="mt-px size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  )
}

export function Separador({ texto = 'o con tu correo' }: { texto?: string }) {
  return (
    <div className="flex items-center gap-3 text-xs text-neutral-400">
      <span className="h-px flex-1 bg-neutral-200" />
      {texto}
      <span className="h-px flex-1 bg-neutral-200" />
    </div>
  )
}

export function BotonPrincipal({ cargando, children }: { cargando: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={cargando}
      className="relative flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-px disabled:cursor-wait disabled:opacity-80"
    >
      {cargando && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}
