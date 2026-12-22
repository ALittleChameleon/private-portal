# Arquitectura

## Stack

| Pieza | Herramienta |
| --- | --- |
| Lenguaje | TypeScript |
| Front y back | Next.js 16 (App Router). Las páginas son el front; las rutas `/api` son el back |
| Hosting | Vercel |
| Base de datos y login | Supabase: PostgreSQL + Supabase Auth |
| Validación | zod |
| Pruebas | Vitest (`*.test.ts` junto al archivo que prueban) |
| Estilos | CSS Modules + tokens en `src/app/globals.css` |

> Next.js 16 difiere de versiones anteriores (por ejemplo, el antiguo
> `middleware.ts` ahora es `proxy.ts`). Antes de escribir código de Next.js, leer
> la guía en `node_modules/next/dist/docs/`.

Idioma: el código va en inglés (nombres, archivos, comentarios, tokens y rutas
`/api`); los textos de la interfaz y las direcciones de las páginas van en
español (`/login`, `/bienvenida`, `/mantencion`, `/administracion`).

## Organización

Es un **monolito modular**: un solo sitio, una sola API y una sola base de datos,
con los módulos separados por carpeta, por ruta y por esquema de base.

## Carpetas

```
portal/
├── docs/                    Esta documentación
├── public/brand/            Logos servidos tal cual
├── scripts/local-env.mjs    Genera .env.local desde el Supabase local
├── supabase/
│   ├── config.jsonc         Configuración del Supabase LOCAL
│   ├── migrations/          Cambios de la base, en orden (ver 05-base-de-datos.md)
│   └── seed.sql             Usuarios de prueba, solo local
└── src/
    ├── instrumentation.ts   Al arrancar en local: consulta de las máquinas cada hora
    ├── proxy.ts             Primer filtro de cada página: redirige según haya sesión
    ├── app/                 Páginas y rutas /api (la URL sigue a la carpeta)
    │   ├── globals.css      TODOS los colores, tipografía y espacios
    │   ├── layout.tsx       Estructura común: fuente, idioma, título
    │   ├── (entry)/         Login, crear cuenta y bienvenida (con la animación)
    │   ├── administracion/  Panel de usuarios y roles
    │   ├── mantencion/      Módulo de Mantención
    │   ├── api/core/        Back compartido: sesión, cuentas, usuarios
    │   └── api/integrations/ Conexión con servicios externos (John Deere)
    └── core/                Piezas compartidas por todos los módulos
        ├── access/          Reglas de permisos y niveles
        ├── components/      Componentes base (botón, campos, diálogo...)
        ├── integrations/    Lectura de servicios externos (ver 08-john-deere.md)
        ├── scene/           Animación de camiones y arena
        ├── session/         Sesión de usuario o invitado, Supabase
        ├── users/           Consultas del panel de usuarios
        ├── database.ts      Conexión directa a PostgreSQL
        ├── env.ts           Variables de entorno (valida que existan)
        └── modules.ts       Lista de módulos y quién los ve
```

Los módulos futuros siguen el mismo patrón: `src/app/<modulo>/` para páginas,
`src/app/api/<modulo>/` para su API y un esquema propio en la base.

## Cómo viaja una petición

1. **`src/proxy.ts`** recibe cada visita a una página. Renueva la sesión y redirige:
   sin sesión → `/login`; con sesión en `/login` → `/bienvenida`. Es solo un primer filtro.
2. **La página** (componente de servidor) vuelve a revisar con `requireSession`,
   `requireModule("maintenance")` o `requireAdmin()` (`src/core/session/session.ts`).
3. **Las rutas `/api`** revisan sesión y permisos por su cuenta y validan el cuerpo con zod.
4. **La base** se consulta desde el servidor con `database()` (`src/core/database.ts`).

**El navegador nunca habla directo con Supabase.** Todo pasa por páginas de
servidor o rutas `/api`. Por eso las cookies de sesión son `httpOnly` (JavaScript
no puede leerlas) y la clave secreta solo existe en el servidor.

## Rutas `/api`

| Ruta | Método | Qué hace | Quién |
| --- | --- | --- | --- |
| `/api/core/session` | POST | Iniciar sesión con usuario y contraseña | Cualquiera |
| `/api/core/session` | DELETE | Cerrar sesión (o salir del modo invitado) | Cualquiera |
| `/api/core/session/guest` | POST | Entrar como invitado | Cualquiera |
| `/api/core/accounts` | POST | Crear una cuenta (activa de inmediato, sin roles) | Cualquiera |
| `/api/core/users/[id]` | PUT | Guardar zona, niveles y super administrador de alguien | Super administrador |
| `/api/integrations/deere/connect` | GET | Llevar al inicio de sesión de John Deere | Super administrador |
| `/api/integrations/deere/callback` | GET | Recibir la autorización de John Deere | Super administrador |
| `/api/integrations/deere/sync` | GET | Guardar las lecturas de las máquinas | Vercel Cron, con `CRON_SECRET` |

`connect` y `callback` se abren en el navegador y siempre terminan en una redirección.

Errores de las demás: siempre `{ "error": "mensaje en español" }` con el código HTTP adecuado
(400 datos inválidos, 401 sin sesión, 403 sin permiso, 404 no existe, 409 conflicto).

## Sesión

- **Usuario**: Supabase Auth, guardada en cookies `httpOnly`. `getSession()` la
  confirma con Supabase y lee nombre y roles **desde la base en cada petición**:
  un cambio de permisos rige al recargar, sin volver a entrar.
- **Invitado**: cookie `rl_guest` (12 horas). No identifica a nadie y no tiene
  roles; solo ve los módulos abiertos.
- **Usuarios sin correo**: Supabase identifica por correo, así que cada usuario
  recibe una dirección interna `<usuario>@usuarios.rioloa.cl` que nunca recibe
  correos. La persona solo escribe su nombre de usuario (`src/core/session/username.ts`).

## Dos conexiones a Supabase

| Cliente | Archivo | Para qué |
| --- | --- | --- |
| `createUserClient()` | `src/core/session/supabase.ts` | Login y sesión, con la clave publicable |
| `createAdminClient()` | `src/core/session/supabase.ts` | Crear cuentas, con la clave secreta |
| `database()` | `src/core/database.ts` | Leer y escribir tablas con SQL directo (postgres.js) |

Las tablas propias se leen con SQL directo y no por la API REST de Supabase:
el esquema `core` no está expuesto a esa API.

## Seguridad en capas

1. `proxy.ts` redirige a quien no tiene sesión.
2. Cada página y cada ruta `/api` revisa sesión y permisos.
3. La base tiene RLS activado en todas las tablas y el esquema `core` no está
   expuesto: aunque alguien obtuviera la clave publicable, no lee nada.
4. El registro abierto de Supabase está desactivado: las cuentas solo se crean por `/api/core/accounts`.
