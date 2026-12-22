# Usuarios y permisos

## Modelo

Cada persona puede tener:

- **Un nivel por módulo**, válido en todas las zonas. Niveles, de menos a más:
  Operador (`operator`), Supervisor (`supervisor`), Gerencia (`management`) y
  Administrador local (`local_admin`).
- **Super administrador** (`admin`): acceso total a todos los módulos y al panel
  de usuarios. No pertenece a ningún módulo.

La zona de la persona (Antofagasta, Copiapó, Santiago) se guarda en su perfil,
pero **no limita permisos**: es información para formularios y reportes.

Se guarda en la tabla `core.user_module_role`: una fila por módulo con nivel, y
una fila con `role_id = 'admin'` y `module_id` vacío para el super administrador.

## Reglas (código en `src/core/access/permissions.ts`)

| Función | Responde |
| --- | --- |
| `canEnterModule(grants, módulo)` | ¿Puede entrar al módulo? Sí si es un módulo abierto, si tiene nivel ahí o si es super administrador |
| `hasRole(grants, [niveles], módulo)` | ¿Tiene alguno de esos niveles en ese módulo? El super administrador siempre pasa |
| `isAdmin(grants)` | ¿Es super administrador? |

Importante:

- **Los niveles no se heredan**: Gerencia no cumple automáticamente lo que pide
  Supervisor. Una acción permitida a varios niveles debe listarlos todos, por ejemplo
  `hasRole(session.grants, ["supervisor", "local_admin"], "maintenance")`.
- **Módulos abiertos**: Mantención está en `OPEN_MODULES`, así que todos (incluidos
  invitados y cuentas sin roles) pueden **entrar**. Entrar no da derecho a datos:
  cada consulta y acción del módulo debe revisar `hasRole`.

## Cuentas

- Cualquiera puede crear una cuenta en `/crear-cuenta`. Queda activa de inmediato
  y **sin roles**; el super administrador los asigna después.
- Usuario: 3 a 30 caracteres, minúsculas, números, punto, guion o guion bajo.
- Contraseña: mínimo 8 caracteres.

## Panel de usuarios (`/administracion`)

Solo para super administradores (el enlace "Usuarios" aparece en la bienvenida).

- Lista con nombre, usuario y roles (una etiqueta por módulo). Buscador sin
  distinguir tildes ni mayúsculas.
- Al tocar una persona se abre su ficha: fecha de creación, último ingreso, zona,
  nivel en cada módulo y la casilla de super administrador.
- Protecciones: nadie puede quitarse su propio rol de super administrador (así
  siempre queda al menos uno), y solo se guardan los módulos mostrados; los demás
  quedan como estaban.

Archivos: `src/app/administracion/` (pantalla), `src/core/users/users.ts`
(consultas) y `src/app/api/core/users/[id]/route.ts` (guardar).
