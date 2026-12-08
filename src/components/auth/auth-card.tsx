'use client'

import { ArrowLeft, ArrowRight, BadgeCheck, MessageCircle, Star } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { RolRegistro } from '@/lib/auth/esquemas'
import { cn } from '@/lib/utils'
import { FormLogin } from './form-login'
import { FormRegistro } from './form-registro'

export type ModoAuth = 'login' | 'registro'

type Props = {
  modoInicial: ModoAuth
  rolInicial: RolRegistro
  next: string
  errorInicial?: string
}

const RUTA: Record<ModoAuth, string> = { login: '/login', registro: '/registro' }

/**
 * Tarjeta doble: login a la izquierda, registro a la derecha.
 * En escritorio un panel verde se desliza y tapa el formulario inactivo;
 * en móvil los dos formularios van en un carril que se desplaza con pestañas.
 */
export function AuthCard({ modoInicial, rolInicial, next, errorInicial }: Props) {
  const [modo, setModo] = useState<ModoAuth>(modoInicial)
  const esRegistro = modo === 'registro'

  function cambiar(nuevo: ModoAuth) {
    if (nuevo === modo) return
    setModo(nuevo)
    // Actualiza la URL sin navegar, para que el panel se anime en vez de recargar.
    const url = new URL(window.location.href)
    url.pathname = RUTA[nuevo]
    url.searchParams.delete('error')
    window.history.replaceState(null, '', url)
  }

  useEffect(() => {
    document.title = `${esRegistro ? 'Crear cuenta' : 'Iniciar sesión'} · ServiYa`
  }, [esRegistro])

  return (
    <div className="relative w-full max-w-[860px] overflow-hidden rounded-3xl bg-white text-neutral-900 shadow-2xl shadow-black/50 ring-1 ring-white/10 animate-in fade-in zoom-in-95 duration-500 md:h-[min(550px,calc(100dvh-5.5rem))]">
      {/* Pestañas (solo móvil) */}
      <div className="p-3 md:hidden" role="tablist" aria-label="Acceso">
        <div className="relative grid grid-cols-2 rounded-full bg-neutral-100 p-1">
          <span
            aria-hidden
            className={cn(
              'absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-emerald-600 shadow transition-transform duration-500 ease-[cubic-bezier(.7,0,.3,1)]',
              esRegistro && 'translate-x-full',
            )}
          />
          {(['login', 'registro'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={modo === m}
              onClick={() => cambiar(m)}
              className={cn(
                'relative z-10 h-10 rounded-full text-sm font-semibold transition-colors duration-300',
                modo === m ? 'text-white' : 'text-neutral-500',
              )}
            >
              {m === 'login' ? 'Iniciar sesión' : 'Registrarse'}
            </button>
          ))}
        </div>
      </div>

      {/* Carril: en móvil se desliza; en escritorio desaparece (contents) y cada panel ocupa su mitad */}
      <div
        className={cn(
          'flex w-[200%] items-start transition-transform duration-700 ease-[cubic-bezier(.7,0,.3,1)] md:contents',
          esRegistro && 'max-md:-translate-x-1/2',
        )}
      >
        <section
          aria-label="Iniciar sesión"
          inert={esRegistro}
          className={cn(
            'w-1/2 max-md:overflow-hidden transition-[opacity,transform] duration-700 ease-[cubic-bezier(.7,0,.3,1)]',
            'md:no-scrollbar md:absolute md:inset-y-0 md:left-0 md:overflow-y-auto',
            esRegistro && 'max-md:max-h-0 md:pointer-events-none md:translate-x-[20%] md:opacity-0',
          )}
        >
          <FormLogin
            next={next}
            errorInicial={errorInicial}
            onIrARegistro={() => cambiar('registro')}
          />
        </section>

        <section
          aria-label="Crear cuenta"
          inert={!esRegistro}
          className={cn(
            'w-1/2 max-md:overflow-hidden transition-[opacity,transform] duration-700 ease-[cubic-bezier(.7,0,.3,1)]',
            'md:no-scrollbar md:absolute md:inset-y-0 md:right-0 md:overflow-y-auto',
            !esRegistro &&
              'max-md:max-h-0 md:pointer-events-none md:-translate-x-[20%] md:opacity-0',
          )}
        >
          <FormRegistro rolInicial={rolInicial} next={next} onIrALogin={() => cambiar('login')} />
        </section>
      </div>

      {/* Panel verde deslizante (escritorio) */}
      <PanelDeslizante
        esRegistro={esRegistro}
        onCambiar={() => cambiar(esRegistro ? 'login' : 'registro')}
      />
    </div>
  )
}

function PanelDeslizante({
  esRegistro,
  onCambiar,
}: {
  esRegistro: boolean
  onCambiar: () => void
}) {
  return (
    <div
      className={cn(
        'absolute inset-y-0 left-0 z-20 hidden w-1/2 overflow-hidden text-white md:block',
        'transition-[transform,clip-path] duration-700 ease-[cubic-bezier(.7,0,.3,1)]',
        esRegistro
          ? 'translate-x-0 [clip-path:polygon(0_0,100%_0,82%_100%,0_100%)]'
          : 'translate-x-full [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)]',
      )}
    >
      {/* Fondo */}
      <div className="absolute inset-0 bg-linear-to-br from-emerald-500 via-emerald-700 to-[#063c2c]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(80%_70%_at_50%_40%,black,transparent)]" />
      <div className="absolute -right-24 -top-24 size-72 rounded-full bg-emerald-300/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-teal-300/20 blur-3xl" />

      {/* Contenido para "ir a registro" (panel a la derecha) */}
      <ContenidoPanel
        visible={!esRegistro}
        lado="derecha"
        titulo="¿Nuevo en ServiYa?"
        texto="Crea tu cuenta gratis y encuentra electricistas, plomeros y más expertos verificados cerca de ti."
        boton="Crear cuenta"
        onClick={onCambiar}
      />
      {/* Contenido para "ir a login" (panel a la izquierda) */}
      <ContenidoPanel
        visible={esRegistro}
        lado="izquierda"
        titulo="¿Ya tienes cuenta?"
        texto="Inicia sesión para chatear con los trabajadores, guardar tus favoritos y dejar reseñas."
        boton="Iniciar sesión"
        onClick={onCambiar}
      />
    </div>
  )
}

function ContenidoPanel({
  visible,
  lado,
  titulo,
  texto,
  boton,
  onClick,
}: {
  visible: boolean
  lado: 'izquierda' | 'derecha'
  titulo: string
  texto: string
  boton: string
  onClick: () => void
}) {
  return (
    <div
      inert={!visible}
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center text-center transition-[opacity,transform] duration-500',
        lado === 'derecha' ? 'pl-16 pr-8' : 'pl-8 pr-16',
        visible
          ? 'translate-x-0 opacity-100 delay-200'
          : cn(
              'pointer-events-none opacity-0',
              lado === 'derecha' ? 'translate-x-10' : '-translate-x-10',
            ),
      )}
    >
      <Link
        href="/"
        aria-label="ServiYa, ir al inicio"
        className="group inline-flex items-center gap-2.5"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur transition-transform group-hover:-rotate-6">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
            <path
              d="M16.5 7.5c-.9-1.2-2.5-2-4.4-2-2.6 0-4.4 1.4-4.4 3.3 0 4.2 9 2.4 9 6.6 0 1.9-1.9 3.3-4.6 3.3-2 0-3.7-.8-4.6-2.1"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <span className="text-lg font-extrabold tracking-tight">ServiYa</span>
      </Link>
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{titulo}</h2>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/80">{texto}</p>

      <button
        type="button"
        onClick={onClick}
        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-emerald-800 shadow-xl shadow-emerald-950/30 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
      >
        {lado === 'izquierda' && (
          <ArrowLeft
            className="size-4 transition-transform group-hover:-translate-x-0.5"
            aria-hidden
          />
        )}
        {boton}
        {lado === 'derecha' && (
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        )}
      </button>

      <ul className="mt-7 space-y-1.5 text-left text-[13px] text-white/80">
        <li className="flex items-center gap-2.5">
          <BadgeCheck className="size-4 text-emerald-200" aria-hidden /> Perfiles verificados
        </li>
        <li className="flex items-center gap-2.5">
          <Star className="size-4 text-emerald-200" aria-hidden /> Reseñas reales de clientes
        </li>
        <li className="flex items-center gap-2.5">
          <MessageCircle className="size-4 text-emerald-200" aria-hidden /> Chat directo, sin
          comisiones
        </li>
      </ul>
    </div>
  )
}
