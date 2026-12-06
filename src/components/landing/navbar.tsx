'use client'

import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Logo } from './logo'

const ENLACES = [
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#como-funciona', label: 'Cómo funciona' },
  { href: '/#trabajadores', label: 'Para trabajadores' },
]

export function Navbar() {
  const [abierto, setAbierto] = useState(false)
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

        <div className="ml-auto hidden items-center gap-2 md:flex">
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
        </div>

        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="ml-auto grid size-10 place-items-center rounded-full text-white hover:bg-white/10 md:hidden"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          aria-controls="menu-movil"
        >
          {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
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
        </div>
      </div>
    </header>
  )
}
