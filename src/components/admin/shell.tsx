'use client'

import {
  ClipboardCheck,
  Crown,
  ExternalLink,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PanelLeft,
  Search,
  Shapes,
  ShieldCheck,
  Star,
  Sun,
  UserRound,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { COOKIE_COLAPSADO, COOKIE_TEMA, type TemaAdmin } from '@/lib/admin-tema'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { Avatar } from './ui'


type Contadores = { solicitudes: number; resenas: number; reportes: number; administradores: number }

type Enlace = { href: string; texto: string; icono: LucideIcon; contador?: keyof Contadores }

const GRUPOS: { titulo?: string; enlaces: Enlace[] }[] = [
  { enlaces: [{ href: '/admin', texto: 'Resumen', icono: LayoutDashboard }] },
  {
    titulo: 'Gestión',
    enlaces: [
      { href: '/admin/solicitudes', texto: 'Solicitudes', icono: ClipboardCheck, contador: 'solicitudes' },
      { href: '/admin/trabajadores', texto: 'Trabajadores', icono: Wrench },
      { href: '/admin/clientes', texto: 'Clientes', icono: UserRound },
      { href: '/admin/resenas', texto: 'Reseñas', icono: Star, contador: 'resenas' },
      { href: '/admin/reportes', texto: 'Reportes', icono: Flag, contador: 'reportes' },
    ],
  },
  {
    titulo: 'Catálogo',
    enlaces: [
      { href: '/admin/servicios', texto: 'Servicios', icono: Shapes },
      { href: '/admin/usuarios', texto: 'Usuarios', icono: Users },
      { href: '/admin/administradores', texto: 'Administradores', icono: ShieldCheck, contador: 'administradores' },
    ],
  },
]

function guardarCookie(nombre: string, valor: string) {
  document.cookie = `${nombre}=${valor}; path=/admin; max-age=31536000; samesite=lax`
}

export function AdminShell({
  temaInicial,
  colapsadoInicial,
  admin,
  contadores,
  children,
}: {
  temaInicial: TemaAdmin
  colapsadoInicial: boolean
  admin: { nombre_completo: string; avatar_url: string | null; correo: string; esSuperAdmin: boolean }
  contadores: Contadores
  children: ReactNode
}) {
  const [tema, setTema] = useState(temaInicial)
  const [colapsado, setColapsado] = useState(colapsadoInicial)
  const [movilAbierto, setMovilAbierto] = useState(false)
  const pathname = usePathname()

  // Cierra el menú móvil al navegar.
  const [rutaAnterior, setRutaAnterior] = useState(pathname)
  if (rutaAnterior !== pathname) {
    setRutaAnterior(pathname)
    setMovilAbierto(false)
  }

  // El fondo del <body> acompaña al tema (se ve al hacer scroll elástico).
  useEffect(() => {
    document.documentElement.style.colorScheme = tema === 'oscuro' ? 'dark' : 'light'
    return () => {
      document.documentElement.style.colorScheme = ''
    }
  }, [tema])

  const cambiarTema = () => {
    const nuevo = tema === 'oscuro' ? 'claro' : 'oscuro'
    setTema(nuevo)
    guardarCookie(COOKIE_TEMA, nuevo)
  }
  const cambiarColapsado = () => {
    setColapsado((c) => {
      guardarCookie(COOKIE_COLAPSADO, c ? '0' : '1')
      return !c
    })
  }

  const barra = (enMovil: boolean) => (
    <Sidebar
      colapsado={!enMovil && colapsado}
      tema={tema}
      admin={admin}
      contadores={contadores}
      pathname={pathname}
      onTema={cambiarTema}
      onColapsar={enMovil ? () => setMovilAbierto(false) : cambiarColapsado}
      enMovil={enMovil}
    />
  )

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-1 bg-background text-foreground',
        tema === 'oscuro' && 'dark',
      )}
      style={{ colorScheme: tema === 'oscuro' ? 'dark' : 'light' }}
    >
      {/* Escritorio: barra flotante fija */}
      <div
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 p-2 transition-[width] duration-300 lg:block',
          colapsado ? 'w-[76px]' : 'w-[260px]',
        )}
      >
        {barra(false)}
      </div>

      {/* Móvil: barra superior + cajón */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMovilAbierto(true)}
          className="grid size-9 place-items-center rounded-lg hover:bg-accent"
          aria-label="Abrir menú"
        >
          <Menu className="size-5" />
        </button>
        <span className="font-semibold">ServiYa · Admin</span>
      </div>
      {movilAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setMovilAbierto(false)}
            className="absolute inset-0 bg-black/50 animate-in fade-in"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] p-2 animate-in slide-in-from-left duration-300">
            {barra(true)}
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 pb-12 pt-20 sm:px-6 lg:px-8 lg:pt-7">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  )
}

function Sidebar({
  colapsado,
  tema,
  admin,
  contadores,
  pathname,
  onTema,
  onColapsar,
  enMovil,
}: {
  colapsado: boolean
  tema: TemaAdmin
  admin: { nombre_completo: string; avatar_url: string | null; correo: string; esSuperAdmin: boolean }
  contadores: Contadores
  pathname: string
  onTema: () => void
  onColapsar: () => void
  enMovil: boolean
}) {
  const router = useRouter()
  const [busqueda, setBusqueda] = useState('')
  const [saliendo, setSaliendo] = useState(false)

  async function salir() {
    setSaliendo(true)
    await createClient().auth.signOut()
    router.replace('/')
    router.refresh()
  }

  const activo = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href))

  return (
    <aside className="flex h-full flex-col rounded-2xl border bg-card p-3 shadow-sm">
      {/* Cabecera */}
      <div className={cn('flex items-center gap-2', colapsado ? 'flex-col' : 'justify-between')}>
        <div className="flex min-w-0 items-center gap-2.5 px-1">
          <Avatar nombre={admin.nombre_completo} url={admin.avatar_url} tamano="sm" />
          {!colapsado && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-semibold">{admin.nombre_completo.split(' ')[0]}</span>
              <span className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                {admin.esSuperAdmin && <Crown className="size-3 text-amber-500" aria-hidden />}
                {admin.esSuperAdmin ? 'Super administrador' : 'Administrador'}
              </span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onColapsar}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label={enMovil ? 'Cerrar menú' : colapsado ? 'Expandir menú' : 'Contraer menú'}
          title={colapsado ? 'Expandir' : 'Contraer'}
        >
          {enMovil ? <X className="size-4" /> : <PanelLeft className="size-4" />}
        </button>
      </div>

      {/* Buscar trabajador */}
      {!colapsado && (
        <form
          className="relative mt-4"
          onSubmit={(e) => {
            e.preventDefault()
            router.push(`/admin/trabajadores?q=${encodeURIComponent(busqueda.trim())}`)
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar trabajador…"
            aria-label="Buscar trabajador"
            className="h-9 w-full rounded-lg border-0 bg-muted pl-9 pr-3 text-sm outline-none ring-ring/40 placeholder:text-muted-foreground focus:ring-2"
          />
        </form>
      )}

      {/* Navegación */}
      <nav className="mt-4 flex-1 space-y-5 overflow-y-auto" aria-label="Panel de administración">
        {GRUPOS.map((g, i) => (
          <div key={g.titulo ?? i}>
            {g.titulo && !colapsado && (
              <p className="mb-1.5 px-2.5 text-xs font-medium text-muted-foreground">{g.titulo}</p>
            )}
            {g.titulo && colapsado && <div className="mx-auto mb-2 h-px w-6 bg-border" />}
            <ul className="space-y-0.5">
              {g.enlaces.map((e) => {
                const Icono = e.icono
                const esta = activo(e.href)
                const n = e.contador ? contadores[e.contador] : 0
                return (
                  <li key={e.href}>
                    <Link
                      href={e.href}
                      title={colapsado ? e.texto : undefined}
                      aria-current={esta ? 'page' : undefined}
                      className={cn(
                        'relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition',
                        colapsado && 'justify-center px-0',
                        esta
                          ? 'bg-accent font-semibold text-foreground'
                          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
                      )}
                    >
                      <Icono className="size-4 shrink-0" aria-hidden />
                      {!colapsado && <span className="flex-1 truncate">{e.texto}</span>}
                      {n > 0 &&
                        (colapsado ? (
                          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-red-500" />
                        ) : (
                          <span className="rounded-full bg-red-500 px-1.5 text-[11px] font-semibold leading-[18px] text-white tabular-nums">
                            {n > 99 ? '99+' : n}
                          </span>
                        ))}
                      {n > 0 && <span className="sr-only">({n} pendientes)</span>}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pie: tema, ver sitio, salir */}
      <div
        className={cn(
          'mt-3 flex items-center gap-1 border-t pt-3 text-muted-foreground',
          colapsado && 'flex-col',
        )}
      >
        <BotonPie onClick={onTema} etiqueta={tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}>
          {tema === 'oscuro' ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </BotonPie>
        <Link
          href="/"
          title="Ver el sitio"
          aria-label="Ver el sitio"
          className="grid size-9 place-items-center rounded-lg transition hover:bg-accent hover:text-foreground"
        >
          <ExternalLink className="size-4" />
        </Link>
        <BotonPie onClick={salir} etiqueta="Cerrar sesión" deshabilitado={saliendo}>
          <LogOut className="size-4" />
        </BotonPie>
        {!colapsado && (
          <span className="ml-auto truncate pl-2 text-[11px]" title={admin.correo}>
            {admin.correo}
          </span>
        )}
      </div>
    </aside>
  )
}

function BotonPie({
  onClick,
  etiqueta,
  deshabilitado,
  children,
}: {
  onClick: () => void
  etiqueta: string
  deshabilitado?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={deshabilitado}
      title={etiqueta}
      aria-label={etiqueta}
      className="grid size-9 shrink-0 place-items-center rounded-lg transition hover:bg-accent hover:text-foreground disabled:opacity-50"
    >
      {children}
    </button>
  )
}
