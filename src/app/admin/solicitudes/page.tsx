import { ArrowRight, ClipboardCheck, Clock, Lightbulb, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Avatar, Encabezado, Insignia, Vacio } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaHora, hace } from '@/lib/fechas'

export const metadata: Metadata = { title: 'Solicitudes' }

export default async function Solicitudes() {
  const { supabase } = await exigirAdmin()

  const [{ data }, { count: incompletos }] = await Promise.all([
    supabase
      .from('trabajadores')
      .select(
        'id, telefono, oficio_propuesto, solicitud_enviada_en, categoria:categorias(nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url)',
      )
      .eq('estado', 'en_revision')
      .not('solicitud_enviada_en', 'is', null)
      .order('solicitud_enviada_en', { ascending: true }),
    supabase
      .from('trabajadores')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'en_revision')
      .is('solicitud_enviada_en', null),
  ])
  const solicitudes = data ?? []

  return (
    <>
      <Encabezado
        titulo="Solicitudes de trabajadores"
        descripcion="Revisa los datos y documentos, y aprueba o rechaza. Las más antiguas aparecen primero."
        acciones={
          (incompletos ?? 0) > 0 ? (
            <Link
              href="/admin/trabajadores?estado=incompleto"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {incompletos} {incompletos === 1 ? 'registro incompleto' : 'registros incompletos'}
            </Link>
          ) : undefined
        }
      />

      {solicitudes.length === 0 ? (
        <Vacio
          icono={ClipboardCheck}
          titulo="No hay solicitudes por revisar"
          texto="Cuando un trabajador envíe sus documentos, aparecerá aquí."
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {solicitudes.map((s, i) => (
            <li key={s.id}>
              <Link
                href={`/admin/trabajadores/${s.id}`}
                className="group flex h-full flex-col rounded-xl border bg-card p-5 transition hover:border-emerald-500/40 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <Avatar nombre={s.perfil?.nombre_completo ?? ''} url={s.perfil?.avatar_url} tamano="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{s.perfil?.nombre_completo}</p>
                    <div className="mt-1">
                      {s.categoria ? (
                        <span className="text-sm text-muted-foreground">{s.categoria.nombre}</span>
                      ) : (
                        <Insignia
                          clase="bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300"
                          icono={Lightbulb}
                        >
                          Propone: {s.oficio_propuesto}
                        </Insignia>
                      )}
                    </div>
                  </div>
                  {i === 0 && (
                    <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Siguiente
                    </span>
                  )}
                </div>

                <dl className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Clock className="size-4" aria-hidden />
                    <dt className="sr-only">Enviada</dt>
                    <dd title={s.solicitud_enviada_en ? fechaHora(s.solicitud_enviada_en) : undefined}>
                      Enviada {s.solicitud_enviada_en && hace(s.solicitud_enviada_en)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="size-4" aria-hidden />
                    <dt className="sr-only">Teléfono</dt>
                    <dd>{s.telefono}</dd>
                  </div>
                </dl>

                <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Revisar solicitud
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
