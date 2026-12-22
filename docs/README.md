# Documentación del Portal Río Loa

Esta carpeta explica cómo está organizado el código, cómo funciona, cómo se
levanta en local y cómo se despliega.
Está escrita para que la lea una persona sin perfil técnico **o un agente de IA**
(Claude, Copilot, etc.) antes de hacer cambios.

## Cómo usarla con un agente de IA

Al empezar una sesión, pídele al agente:

> Lee `docs/README.md` y los documentos que correspondan a la tarea antes de cambiar nada.
> Al terminar, actualiza la documentación que haya quedado desactualizada.

Los agentes que leen `AGENTS.md` o `CLAUDE.md` en la raíz ya reciben esta instrucción.

## Índice

| Documento | Para qué sirve |
| --- | --- |
| [01-entorno-local.md](01-entorno-local.md) | Levantar el portal en tu computador, paso a paso |
| [02-despliegue.md](02-despliegue.md) | Publicar en Vercel y Supabase (pruebas y producción) |
| [03-arquitectura.md](03-arquitectura.md) | Stack, carpetas, cómo viaja una petición, sesión y seguridad |
| [04-usuarios-y-permisos.md](04-usuarios-y-permisos.md) | Cuentas, niveles por módulo, super administrador y panel |
| [05-base-de-datos.md](05-base-de-datos.md) | Tablas, migraciones y reglas de la base |
| [06-estilo-visual.md](06-estilo-visual.md) | Tokens de diseño, componentes base y animación |
| [07-tareas-comunes.md](07-tareas-comunes.md) | Recetas: agregar un módulo, un nivel, un campo, etc. |
| [08-john-deere.md](08-john-deere.md) | De dónde salen los datos de las máquinas y cómo conectar la cuenta |

## Reglas para mantenerla

- Todo cambio que altere cómo se usa, se despliega o funciona el portal actualiza
  el documento correspondiente en el mismo cambio.
- Se escribe en español claro, con los comandos exactos y las rutas de archivo reales.
- Solo se documenta lo necesario para entender y navegar el código, desplegarlo y
  levantarlo en local. No se registran planes, pendientes ni historial de decisiones.
