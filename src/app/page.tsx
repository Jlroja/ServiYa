import { MessageCircle, ShieldCheck, Star } from 'lucide-react'
import { CategoriaIcono } from '@/components/categoria-icono'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()
  const { data: categorias, error } = await supabase
    .from('categorias')
    .select('id, nombre, slug, descripcion, icono')
    .order('nombre')

  return (
    <main className="flex-1">
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-6 py-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">ServiYa</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg opacity-90">
            Conecta con trabajadores verificados y calificados cerca de ti en Cali, de manera
            rápida, confiable y transparente.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-2xl font-semibold">¿Qué servicio necesitas?</h2>

        {error ? (
          <p className="mt-6 text-destructive">No se pudieron cargar las categorías.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categorias?.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border bg-card p-4 transition-colors hover:border-primary"
              >
                <CategoriaIcono nombre={c.icono} className="size-7 text-primary" />
                <p className="mt-3 font-medium">{c.nombre}</p>
                <p className="mt-1 text-sm text-muted-foreground">{c.descripcion}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="border-t bg-muted/40">
        <div className="mx-auto grid max-w-5xl gap-6 px-6 py-12 sm:grid-cols-3">
          {[
            { Icono: ShieldCheck, titulo: 'Verificados', texto: 'Cada trabajador es revisado antes de aparecer.' },
            { Icono: Star, titulo: 'Calificados', texto: 'Reseñas reales de otros clientes.' },
            { Icono: MessageCircle, titulo: 'Chat directo', texto: 'Coordina el servicio sin salir de la app.' },
          ].map(({ Icono, titulo, texto }) => (
            <div key={titulo}>
              <Icono className="size-6 text-primary" aria-hidden />
              <p className="mt-2 font-medium">{titulo}</p>
              <p className="text-sm text-muted-foreground">{texto}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
