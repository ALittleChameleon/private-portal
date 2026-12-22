# Máquinas John Deere

La página `/mantencion` muestra el último dato de cada máquina, leído de la API
ISO 15143-3 (AEMP 2.0) de John Deere. La ven todos, incluidos los invitados.
Cada consulta guarda además las lecturas nuevas, para armar el historial que John
Deere no entrega.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `src/app/mantencion/machines.ts` | Nombre y orden de las máquinas, las ocultas, el estado y los promedios |
| `src/app/mantencion/MachineList.tsx`, `MachineCard.tsx` | La pantalla |
| `src/app/mantencion/RefreshButton.tsx`, `actions.ts` | El botón "Actualizar" |
| `src/core/integrations/deere/fleet.ts` | Pide la flota y reutiliza la respuesta 5 minutos |
| `src/core/integrations/deere/fleetXml.ts` | Convierte el XML de John Deere en datos |
| `src/core/integrations/deere/readings.ts` | Guarda las lecturas en la base |
| `src/app/api/integrations/deere/sync/route.ts`, `vercel.json` | Consulta de cada hora en producción |
| `src/instrumentation.ts` | Consulta de cada hora en local |
| `src/core/integrations/deere/oauth.ts` | Autorización y renovación del acceso |
| `src/core/integrations/deere/config.ts` | Variables de entorno |
| `src/core/integrations/encryption.ts` | Cifrado de los tokens |
| `src/app/api/integrations/deere/` | Rutas `connect` y `callback` |

## Qué se muestra

| Dato | De dónde sale |
| --- | --- |
| Horómetro | `CumulativeOperatingHours` |
| Estanque | `FuelRemaining` |
| Horas en ralentí | `CumulativeIdleHours` ÷ horómetro (desde que la máquina es nueva) |
| Consumo promedio | `FuelUsed` ÷ horómetro (desde que la máquina es nueva) |
| Último dato | Fecha del horómetro |
| Estado | "Sin señal" si el horómetro tiene más de 3 días; "Sin datos" si no llega |

## Cuándo se consulta

- **Cada hora, sola.** En producción, Vercel Cron llama a `/api/integrations/deere/sync`.
  En local lo hace `npm run dev`, al arrancar y luego cada hora, mientras esté encendido.
- Al abrir la página, reutilizando la respuesta por 5 minutos.
- El botón **Actualizar** pregunta de inmediato, como máximo una vez por minuto. Si
  John Deere no responde, se mantienen los datos que ya estaban.
- John Deere actualiza su propia respuesta una vez por hora: consultar más seguido
  no trae datos más nuevos.

## Historial de lecturas

Tabla `maintenance.machine_reading`: una fila por máquina (`pin`), dato (`metric`) y
momento en que la máquina lo midió (`measured_at`). Leer dos veces el mismo dato no
crea otra fila.

| `metric` | Dato | Tipo |
| --- | --- | --- |
| `operating_hours` | Horómetro | Acumulado |
| `idle_hours` | Horas en ralentí | Acumulado |
| `fuel_used_litres` | Combustible consumido | Acumulado |
| `tank_percent` | Nivel de estanque | Del momento |
| `def_percent` | Nivel de DEF (solo modelos nuevos) | Del momento |

El uso en un período es la **resta** entre dos lecturas de un dato acumulado. Si faltan
lecturas intermedias el total sigue siendo correcto; solo se pierde el detalle por hora.
Se guardan todas las máquinas que entrega John Deere, también las que no se muestran.
La ubicación no se guarda.

Últimas lecturas (en Supabase Studio → SQL Editor):

```sql
select pin, metric, value, measured_at
from maintenance.machine_reading order by recorded_at desc limit 50;
```

## Agregar, renombrar u ocultar una máquina

Editar `MACHINES` o `HIDDEN_PINS` en `src/app/mantencion/machines.ts`. Se
reconocen por su PIN (número de serie). Una máquina nueva que no esté en la lista
aparece al final, con el nombre que tenga en Operations Center.

## Variables

| Variable | Valor |
| --- | --- |
| `DEERE_CLIENT_ID`, `DEERE_CLIENT_SECRET` | Application Id y Secret: developer.deere.com → My Applications → Security |
| `DEERE_REDIRECT_URI` | `https://<dominio del portal>/api/integrations/deere/callback`. Debe estar registrada **idéntica** en la aplicación de John Deere |
| `DEERE_API_URL` | `https://sandboxaemp.deere.com`, o la dirección de producción que entregue John Deere |
| `DEERE_TOKEN_KEY` | Clave que cifra los tokens. Una distinta por ambiente: `openssl rand -base64 32` |
| `CRON_SECRET` | Clave que Vercel Cron envía en cada llamada: `openssl rand -hex 32`. Sin ella la consulta de cada hora se rechaza |

En local, `npm run env:local` crea las que falten y genera `DEERE_TOKEN_KEY`; el
Id y el Secret se completan a mano en `.env.local`. Si cambia `DEERE_TOKEN_KEY`,
hay que volver a conectar.

## Conectar la cuenta

Una vez por ambiente: entrar como super administrador a `/mantencion`, presionar
**Conectar John Deere** e iniciar sesión con la cuenta de la empresa. Desde ahí el
portal renueva el acceso solo. Si John Deere lo revoca, el botón vuelve a aparecer.

Solo se pide permiso de lectura (`eq1`). Los tokens quedan cifrados en
`core.integration_credential` y nunca llegan al navegador.

## Si no aparecen las máquinas

El motivo técnico queda en la consola de `npm run dev` (o en los registros de Vercel).

| Mensaje en la página | Qué revisar |
| --- | --- |
| Faltan las credenciales | Alguna variable `DEERE_*` está vacía o mal escrita |
| Botón "Conectar John Deere" | Falta autorizar, o John Deere revocó el acceso |
| No se pudo conectar | Secret incorrecto, o la autorización tardó más de 10 minutos |
| John Deere no está respondiendo | Falla temporal de John Deere, o Id y Secret cambiados |
