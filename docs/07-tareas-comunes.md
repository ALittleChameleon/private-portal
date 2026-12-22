# Tareas comunes

Recetas para cambios frecuentes. Después de cada una, correr:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## Construir un módulo nuevo (por ejemplo, Comercial)

1. Crear la página en `src/app/comercial/page.tsx`, empezando con
   `await requireModule("commercial")`.
2. En `src/core/modules.ts`, agregar `path: "/comercial"` al módulo. Desde ese
   momento aparece en la bienvenida y en el panel de usuarios.
3. Su API va en `src/app/api/<modulo>/` y sus tablas en un esquema propio
   (migración nueva, con RLS).
4. Agregar su ilustración en `src/app/(entry)/bienvenida/ModuleIllustration.tsx`.
5. Si todos deben poder entrar sin rol, agregarlo a `OPEN_MODULES` en
   `src/core/access/permissions.ts`.

## Revisar un permiso en una acción

En la página o ruta `/api`:

```ts
const session = await requireModule("maintenance");
if (!hasRole(session.grants, ["supervisor", "local_admin"], "maintenance")) {
  return errorResponse("No tienes permiso para esta acción.", 403);
}
```

## Agregar un nivel nuevo

1. Migración: `insert into core.role (id) values ('nuevo_nivel');`
2. Agregarlo al tipo `RoleId` en `src/core/access/permissions.ts`.
3. Agregar su nombre en `LEVEL_NAMES` y en `accessSchema` (`src/core/access/roles.ts`).
4. Actualizar [04-usuarios-y-permisos.md](04-usuarios-y-permisos.md).

## Agregar una zona

Migración: `insert into core.zone (id, name) values ('calama', 'Calama');`
Aparece sola en la ficha de usuario.

## Agregar un tipo de campo (número, fecha...)

Crear `src/core/components/<Tipo>Input.tsx` sobre `Field`, como `TextInput.tsx`.
No crear campos con estilos propios fuera de esa base.

## Cambiar un color o espacio

Editar el token en `src/app/globals.css`. Si hace falta un color nuevo, crear un
token nuevo ahí y usarlo con `var(--...)`.

## Dar super administrador sin panel

Ver "Primer super administrador" en [02-despliegue.md](02-despliegue.md).

## Probar con usuarios distintos

Entrar en http://localhost:3000 con los usuarios de prueba de
[01-entorno-local.md](01-entorno-local.md) (clave `rioloa-local`).
