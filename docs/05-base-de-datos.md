# Base de datos

PostgreSQL de Supabase. Un **esquema por módulo**: `core` para lo compartido
(usuarios, roles, zonas y, a futuro, el maestro de equipos), y uno propio para
cada módulo cuando se construya.

## Tablas actuales

Esquema `core`:

| Tabla | Contenido |
| --- | --- |
| `zone` | Zonas: `antofagasta`, `copiapo`, `santiago` |
| `module` | Módulos: `maintenance`, `services`, `commercial`, `safety` |
| `role` | Roles: `operator`, `supervisor`, `management`, `local_admin`, `admin` |
| `user_profile` | Una fila por cuenta: `username`, `full_name`, `zone_id`. Se crea sola al crear la cuenta (trigger `core.create_user_profile`) y se borra si se borra la cuenta |
| `user_module_role` | Niveles por módulo y super administrador (ver [04-usuarios-y-permisos.md](04-usuarios-y-permisos.md)). Guarda quién lo asignó (`granted_by`) y cuándo |
| `integration_credential` | Acceso a servicios externos (John Deere), con los tokens cifrados. Ver [08-john-deere.md](08-john-deere.md) |

Esquema `maintenance`:

| Tabla | Contenido |
| --- | --- |
| `machine_reading` | Historial de lecturas de las máquinas. Ver [08-john-deere.md](08-john-deere.md) |

Reglas que la base asegura sola:

- Una persona tiene como máximo un nivel por módulo.
- `admin` siempre va sin módulo, y los demás niveles siempre con módulo.

Las cuentas de login viven en `auth.users`, que administra Supabase.

## Migraciones

Cada cambio a la base es un archivo SQL en `supabase/migrations/`, con la fecha en
el nombre. Se aplican en orden y **una vez aplicadas no se editan**: un cambio
nuevo siempre es un archivo nuevo.

| Migración | Qué hace |
| --- | --- |
| `20261219200000_core_access.sql` | Esquema `core`, zonas, módulos, roles, perfiles y roles por usuario |
| `20261220120000_one_level_per_module.sql` | Pasa de roles por zona a un nivel por módulo |
| `20261221120000_user_zone.sql` | Agrega la zona al perfil |
| `20261221180000_integration_credential.sql` | Tokens cifrados de servicios externos |
| `20261221210000_machine_reading.sql` | Esquema `maintenance` y el historial de lecturas |

### Crear una migración

```bash
npx supabase migration new descripcion_corta
```

Escribe el SQL en el archivo creado y aplícalo en local:

```bash
npx supabase migration up
```

Para producción, ver [02-despliegue.md](02-despliegue.md).

### Reglas obligatorias para tablas nuevas

- **Activar RLS** en toda tabla nueva, sin excepción:
  `alter table <esquema>.<tabla> enable row level security;`
  El portal lee con la conexión directa (que no pasa por RLS), así que RLS es la
  segunda barrera si alguien obtiene la clave publicable.
- No exponer los esquemas propios a la API REST de Supabase.
- Nombres de tablas y columnas en inglés, en singular y con `snake_case`.
- Formularios en columnas reales (una por pregunta), no en JSON.
- Si la migración cambia datos de prueba, actualizar también `supabase/seed.sql`.

## Datos de prueba

`supabase/seed.sql` crea los usuarios de prueba. Solo corre en local, con
`npm run db:reset`.
