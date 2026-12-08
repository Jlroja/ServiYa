import type { ReactNode } from 'react'
import { HerramientasCayendo } from '@/components/landing/herramientas-cayendo'
import { Logo } from '@/components/landing/logo'

/** Fondo de las páginas de autenticación: el mismo verde oscuro de la landing. */
export function AuthShell({
  children,
  compacto = false,
}: {
  children: ReactNode
  /** /login y /registro: encabezado más bajo para que logo + tarjeta quepan sin scroll. */
  compacto?: boolean
}) {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col overflow-hidden bg-[#07130f] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(80%_60%_at_100%_0%,rgba(16,185,129,0.25),transparent_60%),radial-gradient(60%_50%_at_0%_100%,rgba(13,148,136,0.18),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]"
      />
      <HerramientasCayendo />

      <header
        className={`relative z-10 mx-auto flex h-16 w-full max-w-6xl items-center px-5 ${compacto ? 'sm:h-16' : 'sm:h-20'} sm:px-8`}
      >
        <Logo />
      </header>

      <main
        className={`relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-6 ${compacto ? 'md:pb-6 md:pt-0' : ''}`}
      >
        {children}
      </main>
    </div>
  )
}

/** Tarjeta blanca simple para recuperar / cambiar la contraseña. */
export function TarjetaSimple({
  titulo,
  descripcion,
  children,
}: {
  titulo: string
  descripcion: string
  children: ReactNode
}) {
  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-7 text-neutral-900 shadow-2xl shadow-black/40 ring-1 ring-white/10 sm:p-9 animate-in fade-in zoom-in-95 duration-500">
      <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
      <p className="mt-1.5 text-[15px] text-neutral-500">{descripcion}</p>
      <div className="mt-7">{children}</div>
    </div>
  )
}
