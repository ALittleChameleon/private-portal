# Despliegue

El código es el mismo en local, pruebas y producción: **solo cambian las variables
de entorno**. Ver `.env.example`.

## Ambientes

| Ambiente | Sitio | Supabase |
| --- | --- | --- |
| Local | http://localhost:3000 | Supabase en Docker |
| Pruebas | Vistas previas de Vercel (una por pull request) | Proyecto de Supabase de pruebas |
| Producción | portal.rioloa.cl (rama `main`) | Proyecto de Supabase de producción |

Los proyectos de Supabase van en São Paulo (`sa-east-1`) y las funciones de Vercel también
(`gru1`, en `vercel.json`), para que el portal quede junto a su base.

## Qué se sube a GitHub

Todo lo del repositorio, incluida la carpeta `supabase/` (migraciones y
configuración). Git ya ignora lo que no debe subirse: `.env.local` (claves),
`node_modules/`, `.next/` y `supabase/.temp`.

`supabase/seed.sql` se sube, pero **solo se usa en local**: nunca se carga en
pruebas ni producción.

## Variables de entorno (en Vercel)

En *Vercel → Project → Settings → Environment Variables*, una vez por ambiente
(Production y Preview), con los valores del proyecto de Supabase que corresponda:

| Variable | Dónde se obtiene en Supabase |
| --- | --- |
| `SUPABASE_URL` | Project Settings → API → Project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Project Settings → API Keys → Publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Project Settings → API Keys → Secret key (`sb_secret_...`). **Acceso total: nunca en el código ni en el navegador** |
| `DATABASE_URL` | Connect → **Transaction pooler** (puerto 6543). No usar la conexión directa: cada función de Vercel abre su propia conexión. Reemplazar `[YOUR-PASSWORD]` y agregar `?sslmode=require` al final, para que viaje cifrada |
| `USERS_EMAIL_DOMAIN` | Siempre `usuarios.rioloa.cl` |

Las variables `DEERE_*` de las máquinas John Deere se explican en
[08-john-deere.md](08-john-deere.md). Sin ellas el portal funciona, pero no muestra máquinas.

La consulta de cada hora está definida en `vercel.json`. Vercel solo la ejecuta en
**producción** (no en las vistas previas), exige el plan Pro para correr cada hora y
necesita la variable `CRON_SECRET`. Se revisa en *Project → Settings → Cron Jobs*.

## Base de datos: aplicar migraciones

Las tablas se crean con las migraciones de `supabase/migrations/`. Antes de
publicar un cambio que traiga migraciones nuevas:

```bash
npx supabase login
```

```bash
npx supabase link --project-ref <id-del-proyecto>
```

Revisar qué se aplicaría, sin cambiar nada:

```bash
npx supabase db push --remote --dry-run
```

Aplicarlo:

```bash
npx supabase db push --remote
```

**Sin `--remote` el comando actúa sobre la base local**, aunque el proyecto esté
vinculado. `db push` solo aplica las migraciones que el proyecto aún no tiene. **No** uses
`--include-seed`. Repetir para el proyecto de pruebas y el de producción.

## Ajustes de Auth en el panel de Supabase

`supabase/config.jsonc` solo configura el ambiente local. En cada proyecto real,
en *Authentication*:

- **Sign In / Providers → Email**: desactivar "Allow new users to sign up". Las
  cuentas se crean desde el portal, que usa la clave secreta.
- **Contraseña mínima**: 8 caracteres.
- **URL Configuration → Site URL**: la dirección del portal (por ejemplo `https://portal.rioloa.cl`).
- **Rate limits**: subir el límite de inicios de sesión por IP si una faena comparte
  una sola conexión (por defecto 30 cada 5 minutos).

## Primer super administrador en un proyecto nuevo

Nadie puede darse el rol desde el panel, así que el primero se crea a mano:

1. Crear la cuenta desde el portal publicado ("Crear una cuenta").
2. En Supabase → SQL Editor, ejecutar (cambiando el usuario):

```sql
insert into core.user_module_role (user_id, role_id, module_id)
select id, 'admin', null from core.user_profile where username = 'mpoblete';
```

Desde ahí, ese super administrador asigna los demás roles en `/administracion`.

## Publicar

1. Abrir un pull request en GitHub: Vercel crea una vista previa conectada a pruebas.
2. Si hay migraciones nuevas, aplicarlas en el proyecto de **pruebas** y revisar la vista previa.
3. Aplicar las migraciones en **producción** y hacer merge a `main`: Vercel publica.

Aplicar primero las migraciones y después el código: el código nuevo puede
necesitar columnas que solo existen tras la migración.
