import type { Metadata } from 'next'
import { PaginaAcceso } from '../pagina-acceso'

export const metadata: Metadata = { title: 'Iniciar sesión' }

export default function LoginPage({ searchParams }: PageProps<'/login'>) {
  return <PaginaAcceso modo="login" searchParams={searchParams} />
}
