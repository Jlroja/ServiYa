# ServiYa · Frontend

Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui, conectado a Supabase.

## Empezar

```bash
npm install
cp .env.example .env.local   # completa la URL y la clave publicable de Supabase
npm run dev                  # http://localhost:3000
```

## Estructura

- `src/app/` — rutas (App Router). Las páginas públicas se renderizan en el servidor (SEO).
- `src/lib/supabase/client.ts` — cliente para Client Components (`"use client"`).
- `src/lib/supabase/server.ts` — cliente para Server Components, Server Actions y Route Handlers.
- `src/proxy.ts` — refresca la sesión de Supabase en cada petición.
- `src/types/database.types.ts` — tipos generados desde la base de datos (regenerar tras cada migración).
- `src/components/ui/` — componentes shadcn/ui (`npx shadcn@latest add <componente>`).

Las migraciones de la base de datos están en `../supabase/migrations/`.

## Seguridad

- Solo se usa la clave **publicable** de Supabase; nunca pongas la `service_role`/secret key en variables `NEXT_PUBLIC_`.
- El acceso a los datos lo controla RLS en la base de datos.
- Para proteger páginas en el servidor usa `supabase.auth.getClaims()`, no `getSession()`.
