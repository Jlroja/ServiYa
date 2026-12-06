import Link from 'next/link'
import { Logo } from './logo'

const COLUMNAS = [
  {
    titulo: 'Clientes',
    enlaces: [
      { href: '/#servicios', label: 'Servicios' },
      { href: '/#como-funciona', label: 'Cómo funciona' },
      { href: '/registro', label: 'Crear cuenta' },
    ],
  },
  {
    titulo: 'Trabajadores',
    enlaces: [
      { href: '/registro?rol=trabajador', label: 'Únete a ServiYa' },
      { href: '/login', label: 'Iniciar sesión' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 pb-10 pt-12 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
            El marketplace de servicios del hogar y oficios técnicos de Cali.
          </p>
        </div>
        {COLUMNAS.map((col) => (
          <div key={col.titulo}>
            <h2 className="text-sm font-semibold text-white">{col.titulo}</h2>
            <ul className="mt-3 space-y-2.5">
              {col.enlaces.map((e) => (
                <li key={e.href}>
                  <Link href={e.href} className="text-sm text-white/55 transition-colors hover:text-white">
                    {e.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-10 max-w-6xl text-xs text-white/40">
        © {new Date().getFullYear()} ServiYa · Hecho en Cali
      </p>
    </footer>
  )
}
