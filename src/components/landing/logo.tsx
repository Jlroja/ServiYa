import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="ServiYa, ir al inicio"
      className={cn('group inline-flex items-center gap-2.5', className)}
    >
      <span className="relative grid size-9 place-items-center rounded-xl bg-linear-to-br from-emerald-400 to-emerald-700 shadow-lg shadow-emerald-900/40 transition-transform group-hover:-rotate-6">
        {/* Marca: check dentro de una "S" estilizada */}
        <svg viewBox="0 0 24 24" className="size-5 text-white" fill="none" aria-hidden>
          <path
            d="M16.5 7.5c-.9-1.2-2.5-2-4.4-2-2.6 0-4.4 1.4-4.4 3.3 0 4.2 9 2.4 9 6.6 0 1.9-1.9 3.3-4.6 3.3-2 0-3.7-.8-4.6-2.1"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="text-xl font-extrabold tracking-tight">
        Servi<span className="text-emerald-400">Ya</span>
      </span>
    </Link>
  )
}
