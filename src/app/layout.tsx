import type { Metadata } from 'next'
import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { Providers } from '@/components/providers'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: {
    default: 'ServiYa · Servicios del hogar y oficios técnicos en Cali',
    template: '%s · ServiYa',
  },
  description:
    'Encuentra electricistas, plomeros, mecánicos y más trabajadores verificados y calificados cerca de ti en Cali.',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="es"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      {/* suppressHydrationWarning: extensiones del navegador inyectan atributos en <body> (p. ej. location="localhost") */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
