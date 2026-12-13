import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { AdminShell } from '@/components/admin/shell'
import { exigirAdmin } from '@/lib/admin'
import { COOKIE_COLAPSADO, COOKIE_TEMA } from '@/lib/admin-tema'

export const metadata: Metadata = {
  title: { default: 'Panel de administración', template: '%s · Admin ServiYa' },
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  const { supabase, admin } = await exigirAdmin()
  const galletas = await cookies()

  // Pendientes para las insignias rojas del menú.
  const [solicitudes, resenas, reportes] = await Promise.all([
    supabase
      .from('trabajadores')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'en_revision')
      .not('solicitud_enviada_en', 'is', null),
    supabase.from('resenas').select('id', { count: 'exact', head: true }).eq('estado', 'pendiente'),
    supabase
      .from('reportes')
      .select('id', { count: 'exact', head: true })
      .in('estado', ['abierto', 'en_revision']),
  ])

  return (
    <AdminShell
      temaInicial={galletas.get(COOKIE_TEMA)?.value === 'claro' ? 'claro' : 'oscuro'}
      colapsadoInicial={galletas.get(COOKIE_COLAPSADO)?.value === '1'}
      admin={admin}
      contadores={{
        solicitudes: solicitudes.count ?? 0,
        resenas: resenas.count ?? 0,
        reportes: reportes.count ?? 0,
      }}
    >
      {children}
    </AdminShell>
  )
}
