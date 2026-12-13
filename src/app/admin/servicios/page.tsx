import type { Metadata } from 'next'
import { TablaServicios } from '@/components/admin/tabla-servicios'
import { Encabezado } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { imagenCategoria } from '@/lib/landing-imagenes'

export const metadata: Metadata = { title: 'Servicios' }

export default async function Servicios() {
  const { supabase } = await exigirAdmin()
  const [{ data: categorias }, { data: trabajadores }] = await Promise.all([
    supabase.from('categorias').select('id, nombre, slug, descripcion, icono, activa').order('nombre'),
    supabase.from('trabajadores').select('categoria_id').eq('estado', 'aprobado'),
  ])

  const conteo = new Map<number, number>()
  for (const t of trabajadores ?? []) {
    if (t.categoria_id) conteo.set(t.categoria_id, (conteo.get(t.categoria_id) ?? 0) + 1)
  }

  return (
    <>
      <Encabezado
        titulo="Servicios"
        descripcion="El catálogo de oficios. Los que ocultes dejan de aparecer en la página y en el registro."
      />
      <TablaServicios
        servicios={(categorias ?? []).map((c) => ({
          ...c,
          trabajadores: conteo.get(c.id) ?? 0,
          imagen: imagenCategoria(c.slug),
        }))}
      />
    </>
  )
}
