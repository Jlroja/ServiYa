import { ComoFunciona } from '@/components/landing/como-funciona'
import { CtaTrabajadores } from '@/components/landing/cta-trabajadores'
import { Footer } from '@/components/landing/footer'
import { Hero } from '@/components/landing/hero'
import { Navbar } from '@/components/landing/navbar'
import { ServiciosCarousel } from '@/components/landing/servicios-carousel'
import { registroPendiente } from '@/lib/auth/destino'
import { imagenCategoria } from '@/lib/landing-imagenes'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: categorias } = await supabase
    .from('categorias')
    .select('id, nombre, slug, descripcion, icono')
    .order('nombre')

  // Sesión actual, para que el navbar muestre el nombre en vez de "Iniciar sesión".
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  const { data: perfil } = uid
    ? await supabase
        .from('perfiles')
        .select(
          'nombre_completo, avatar_url, rol, trabajadores!trabajadores_id_fkey(estado, solicitud_enviada_en)',
        )
        .eq('id', uid)
        .single()
    : { data: null }

  const servicios = (categorias ?? []).map((c) => ({ ...c, imagen: imagenCategoria(c.slug) }))

  return (
    <div className="relative isolate flex-1 overflow-hidden bg-[#07130f] text-white">
      {/* Fondo: degradado verde ServiYa */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(90%_60%_at_100%_0%,rgba(16,185,129,0.28),transparent_60%),radial-gradient(60%_40%_at_0%_30%,rgba(13,148,136,0.14),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]"
      />

      <Navbar
        usuario={
          perfil && uid
            ? {
                id: uid,
                nombre_completo: perfil.nombre_completo,
                avatar_url: perfil.avatar_url,
                rol: perfil.rol,
                registroPendiente:
                  perfil.rol === 'trabajador' && registroPendiente(perfil.trabajadores),
              }
            : null
        }
      />
      <main>
        <Hero />
        {servicios.length > 0 && <ServiciosCarousel servicios={servicios} />}
        <ComoFunciona />
        <CtaTrabajadores />
      </main>
      <Footer />
    </div>
  )
}
