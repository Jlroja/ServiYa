'use client'

import { LayoutDashboard, LogOut, Menu, UserRoundPen, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Campana } from '@/components/notificaciones/campana'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const ENLACES = [
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#como-funciona', label: 'Cómo funciona' },
  { href: '/#trabajadores', label: 'Para trabajadores' },
]

export type UsuarioNavbar = {
  id: string
  /** Trabajador que no ha terminado su registro: la campana le recuerda terminarlo. */
  registroPendiente: boolean
  nombre_completo: string
  avatar_url: string | null
  rol: 'cliente' | 'trabajador' | 'admin'
} | null

export function Navbar({ usuario }: { usuario: UsuarioNavbar }) {
  const router = useRouter()
  const [abierto, setAbierto] = useState(false)
  const [saliendo, setSaliendo] = useState(false)

  async function cerrarSesion() {
    setSaliendo(true)
    await createClient().auth.signOut()
    setAbierto(false)
    setSaliendo(false)
    router.refresh()
  }

  const [conScroll, setConScroll] = useState(false)

  useEffect(() => {
    const alHacerScroll = () => setConScroll(window.scrollY > 12)
    alHacerScroll()
    window.addEventListener('scroll', alHacerScroll, { passive: true })
    return () => window.removeEventListener('scroll', alHacerScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
        conScroll || abierto
          ? 'border-b border-white/10 bg-[#07130f]/80 backdrop-blur-xl'
          : 'bg-transparent',
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-5 sm:h-20 sm:px-8">
        <Logo />

        <ul className="hidden items-center gap-7 md:flex">
          {ENLACES.map((e) => (
            <li key={e.href}>
              <Link
                href={e.href}
                className="text-[15px] text-white/75 transition-colors hover:text-white"
              >
                {e.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Lado derecho: campana (con sesión), usuario / botones y menú móvil */}
        <div className="ml-auto flex items-center gap-1 md:gap-2">
          {usuario && <Campana uid={usuario.id} registroPendiente={usuario.registroPendiente} />}

          <div className="hidden items-center gap-2 md:flex">
            {usuario ? (
              <MenuUsuario usuario={usuario} saliendo={saliendo} onSalir={cerrarSesion} />
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-[15px] text-white/85 transition-colors hover:text-white"
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/registro"
                  className="rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-[#07130f] transition hover:bg-emerald-100"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-white hover:bg-white/10 md:hidden"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={abierto}
            aria-controls="menu-movil"
          >
            {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Menú móvil */}
      <div
        id="menu-movil"
        className={cn(
          'grid overflow-hidden transition-[grid-template-rows] duration-300 md:hidden',
          abierto ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0">
          <ul className="space-y-1 px-5 pb-2">
            {ENLACES.map((e) => (
              <li key={e.href}>
                <Link
                  href={e.href}
                  onClick={() => setAbierto(false)}
                  className="block rounded-xl px-3 py-3 text-base text-white/85 hover:bg-white/5"
                >
                  {e.label}
                </Link>
              </li>
            ))}
          </ul>
          {usuario ? (
            <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-2">
              <MenuUsuario usuario={usuario} saliendo={saliendo} onSalir={cerrarSesion} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 px-5 pb-5 pt-2">
              <Link
                href="/login"
                className="rounded-full border border-white/15 py-3 text-center text-white"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/registro"
                className="rounded-full bg-white py-3 text-center font-semibold text-[#07130f]"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

const ROL_TEXTO = {
  cliente: 'Cliente',
  trabajador: 'Trabajador',
  admin: 'Administrador',
} as const

function MenuUsuario({
  usuario,
  saliendo,
  onSalir,
}: {
  usuario: NonNullable<UsuarioNavbar>
  saliendo: boolean
  onSalir: () => void
}) {
  const nombre = usuario.nombre_completo.split(' ')[0]
  return (
    <>
      <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-4">
        {usuario.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- foto externa (Google / Storage)
          <img
            src={usuario.avatar_url}
            alt=""
            referrerPolicy="no-referrer"
            className="size-8 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-8 place-items-center rounded-full bg-emerald-500 text-sm font-bold text-[#07130f]">
            {nombre.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="leading-tight">
          <span className="block text-sm font-semibold text-white">{nombre}</span>
          <span className="block text-xs text-white/55">{ROL_TEXTO[usuario.rol]}</span>
        </span>
      </div>
      {usuario.rol === 'admin' && (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[15px] font-semibold text-[#07130f] transition hover:bg-emerald-100"
        >
          <LayoutDashboard className="size-4" aria-hidden />
          Panel
        </Link>
      )}
      {usuario.rol === 'trabajador' && !usuario.registroPendiente && (
        <Link
          href="/mi-perfil"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[15px] font-semibold text-[#07130f] transition hover:bg-emerald-100"
        >
          <UserRoundPen className="size-4" aria-hidden />
          Mi perfil
        </Link>
      )}
      <button
        type="button"
        onClick={onSalir}
        disabled={saliendo}
        className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] text-white/80 transition-colors hover:text-white disabled:opacity-60"
      >
        <LogOut className="size-4" aria-hidden />
        Salir
      </button>
    </>
  )
}
