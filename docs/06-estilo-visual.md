# Estilo visual

## Regla principal

**Todos los colores, tipografías, tamaños, espacios y radios están en
`src/app/globals.css`** como variables (tokens), por ejemplo `--color-primary`
o `--space-4`. Los componentes solo usan `var(--...)`, nunca valores sueltos
como `#08777f` o `16px`. Para cambiar un color en todo el portal se cambia en
un solo lugar.

Colores principales:

| Token | Uso |
| --- | --- |
| `--color-brand` | Verde oscuro: barra superior, títulos, encabezados de tabla |
| `--color-primary` | Turquesa: botones principales, detalles |
| `--color-accent` | Celeste: líneas y foco. Nunca para texto |
| `--color-brand-soft` | Turquesa muy claro: fondos de bandas y cabeceras |
| `--color-accent-yellow` | Amarillo: detalles, siempre con texto oscuro |
| `--module-<id>` | Color de identidad de cada módulo |

Fuente: Poppins (se carga en `src/app/layout.tsx`).

## Componentes base (`src/core/components/`)

Antes de crear un elemento nuevo, usar o ampliar estos. Cambiar uno cambia todo el portal.

| Componente | Uso |
| --- | --- |
| `Field` | Base de **toda** entrada de datos: etiqueta, ayuda y error. Las entradas nuevas (número, fecha...) se construyen sobre él |
| `TextInput`, `PasswordInput`, `SelectInput` | Entradas construidas sobre `Field`. Aceptan `hideLabel` cuando el contexto ya nombra el campo |
| `Checkbox` | Casilla con etiqueta y ayuda |
| `Button` | Variantes `primary`, `secondary`, `subtle`; estado `loading` |
| `Dialog` | Ventana modal (tamaños `m` y `l`, con ícono y subtítulo opcionales). Escape la cierra |
| `Notice` | Mensajes de error o información |
| `PageLayout` | Estructura de toda página interna: barra superior, banda con título y contenido |
| `AppHeader` | Barra superior fija; la incluye `PageLayout` |
| `ButtonLink` | Enlace con aspecto de botón, para rutas que redirigen |
| `Avatar` | Círculo con iniciales |
| `EntryPanel`, `Logo` | Panel y logo de las pantallas de entrada |

Los estilos de cada componente o página van en un `.module.css` a su lado.

## Animación de entrada (`src/core/scene/`)

Login, crear cuenta y bienvenida muestran un camino con un camión que bota arena
y una barredora que la limpia.

- `machines.tsx`: los vehículos en SVG.
- `Sand.tsx`: la arena del suelo (fija) y los puñados que caen del camión.
- `Scene.tsx`: el camino. Cada vehículo lleva un "tapa" del color del camino, de
  modo que la arena aparece y desaparece sincronizada con él.
- La duración del ciclo es `--scene-cycle` (56 s). Con "reducir movimiento"
  activado en el equipo, la animación se detiene.
