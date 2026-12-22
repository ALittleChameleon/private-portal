# Portal Río Loa

Plataforma interna de Río Loa: Next.js (App Router) y Supabase, en TypeScript.

La documentación completa (entorno local, despliegue, arquitectura, permisos, base de datos
y estilo) está en [`docs/`](docs/README.md).

## Ambiente local

Requiere Node 24 y Docker en marcha.

```bash
npm install
npm run db:start        # levanta Supabase local (la primera vez descarga imágenes)
npm run env:local       # escribe .env.local con los datos de ese Supabase
npm run dev             # http://localhost:3000
```

Usuarios de prueba, todos con la clave `rioloa-local` (definidos en `supabase/seed.sql`, solo local):

| Usuario | Permisos |
| --- | --- |
| `operador`, `supervisor`, `gerencia`, `adminlocal` | Ese nivel en Mantención |
| `admin` | Super administrador |
| `sinrol` | Ninguno |

| Comando | Qué hace |
| --- | --- |
| `npm run db:reset` | Rehace la base local con migraciones y datos semilla |
| `npm run db:stop` | Apaga Supabase local |
| `npm test` / `npm run lint` / `npm run typecheck` | Comprobaciones |

## Pasar a un ambiente real

El código no cambia: en Vercel se definen las variables de `.env.example` con los
valores del proyecto de Supabase correspondiente (pruebas o producción).
Antes de publicar se aplican las migraciones con `npx supabase db push --remote`.
`supabase/config.jsonc` y `seed.sql` solo afectan al ambiente local; en el panel del
proyecto real hay que repetir sus ajustes de Auth (registro público desactivado y
contraseña de 8 caracteres o más).

## Organización

- `src/app/globals.css`: **todos** los colores, tipografía, espacios y radios. Los componentes no usan valores sueltos.
- `src/app/(entry)/`: login, crear cuenta y bienvenida; comparten la animación.
- `src/app/api/core/`: back compartido. El navegador nunca habla directo con Supabase.
- `src/core/components/`: componentes base. Toda entrada de datos se construye sobre `Field`.
- `src/core/scene/`: camino animado y maquinaria en SVG.
- `src/core/session/`: sesión de usuario o invitado.
- `src/core/access/`: reglas de permisos: un nivel por módulo y el super administrador.
- `src/app/administracion/`: usuarios y roles, solo para el administrador.
- `supabase/migrations/`: cambios de la base. Toda tabla nueva lleva RLS activado.
- `src/core/modules.ts`: módulos del portal y quién los ve.

## Convenciones

El código va en inglés: nombres, archivos, comentarios y rutas `/api`. Quedan en español
solo los textos de la interfaz y las direcciones que ve el usuario (`/bienvenida`, `/mantencion`).
