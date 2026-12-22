# Entorno local

El ambiente local es una copia completa del portal en tu computador: la aplicación
Next.js y un Supabase propio (base, login) corriendo en Docker. Lo que hagas aquí
no toca los datos reales.

## Requisitos

- **Node.js 24** (`node -v` para revisar).
- **Docker** instalado y en marcha (Docker Desktop en Windows/Mac; en Windows se usa WSL2).
- Git.

## Primera vez

Desde la carpeta del repositorio:

```bash
npm install
```

```bash
npm run db:start
```

La primera vez descarga las imágenes de Supabase (varios minutos). Deja corriendo
la base, el login y el panel de Supabase.

```bash
npm run env:local
```

Crea `.env.local` con las direcciones y claves del Supabase local. Este archivo
no se sube a GitHub.

```bash
npm run db:reset
```

Crea las tablas (migraciones) y carga los usuarios de prueba (`supabase/seed.sql`).

```bash
npm run dev
```

Abre http://localhost:3000.

## Usuarios de prueba

Todos con la clave `rioloa-local`. Solo existen en local.

| Usuario | Permisos |
| --- | --- |
| `operador` | Operador en Mantención |
| `supervisor` | Supervisor en Mantención |
| `gerencia` | Gerencia en Mantención |
| `adminlocal` | Administrador local en Mantención |
| `admin` | Super administrador |
| `sinrol` | Ninguno |

## Uso diario

| Comando | Qué hace |
| --- | --- |
| `npm run db:start` | Enciende Supabase local (después de reiniciar el computador) |
| `npm run dev` | Enciende el portal en http://localhost:3000 |
| `npm run db:stop` | Apaga Supabase local (los datos se conservan) |
| `npx supabase migration up` | Aplica migraciones nuevas **sin borrar** los datos |
| `npm run db:reset` | **Borra** la base local y la rehace desde cero con los usuarios de prueba |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run lint` | Revisión de estilo del código |
| `npm run typecheck` | Revisión de tipos de TypeScript |
| `npm run build` | Compila como en producción |

Con Supabase encendido también tienes:

- **Supabase Studio** (ver y editar tablas): http://localhost:54323
- **Base de datos** directa: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- **Correos de prueba** (Mailpit): http://localhost:54324

> Cuidado con `npm run db:reset`: borra también las cuentas que hayas creado a mano.
> Si solo agregaste una migración, usa `npx supabase migration up`.

## Antes de entregar un cambio

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Las cuatro deben terminar sin errores.

## Problemas frecuentes

- **"Missing or invalid environment variables"**: falta `.env.local`. Corre
  `npm run db:start` y luego `npm run env:local`.
- **El login dice que no se puede conectar**: Supabase local está apagado
  (`npm run db:start`) o Docker no está corriendo.
- **Puerto 3000 ocupado**: ya hay otro `npm run dev` abierto; ciérralo o usa ese.
- **Cambié una migración y no se nota**: las migraciones ya aplicadas no se vuelven
  a correr. Crea una migración nueva (ver [05-base-de-datos.md](05-base-de-datos.md)).
