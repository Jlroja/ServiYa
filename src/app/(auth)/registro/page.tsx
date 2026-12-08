import type { Metadata } from 'next'
import { PaginaAcceso } from '../pagina-acceso'

export const metadata: Metadata = { title: 'Crear cuenta' }

export default function RegistroPage({ searchParams }: PageProps<'/registro'>) {
  return <PaginaAcceso modo="registro" searchParams={searchParams} />
}
