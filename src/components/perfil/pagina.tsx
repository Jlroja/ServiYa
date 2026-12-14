import type { ReactNode } from 'react'
import { Footer } from '@/components/landing/footer'
import { Navbar, type UsuarioNavbar } from '@/components/landing/navbar'

/** Página pública con el fondo verde oscuro de ServiYa, el navbar y el pie. */
export function Pagina({ usuario, children }: { usuario: UsuarioNavbar; children: ReactNode }) {
  return (
    <div className="relative isolate flex flex-1 flex-col overflow-hidden bg-[#07130f] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(80%_45%_at_100%_0%,rgba(16,185,129,0.22),transparent_60%),radial-gradient(50%_35%_at_0%_20%,rgba(13,148,136,0.12),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]"
      />
      <Navbar usuario={usuario} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-24 sm:px-8 sm:pt-28">{children}</main>
      <Footer />
    </div>
  )
}
