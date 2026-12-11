# Guía para retocar los estilos

La entrada es [src/styles/index.css](../src/styles/index.css): importa las hojas en orden y no contiene reglas. Cada hoja tiene una declaración por línea y reúne sus reglas normales, estados, móvil y movimiento reducido, en ese orden.

## Qué archivo abrir

| Quiero retocar… | Archivo |
| --- | --- |
| Colores, tema oscuro, fuentes, anchos, márgenes y radios | [tokens.css](../src/styles/tokens.css) |
| Reset, títulos, enlaces, foco y enlace de salto | [base.css](../src/styles/base.css) |
| Ancho y márgenes del contenido principal | [layout.css](../src/styles/layout.css) |
| Marca y menú | [header.css](../src/styles/components/header.css) |
| Mensaje de listas vacías | [empty-state.css](../src/styles/components/empty-state.css) |
| Pantalla inicial | [home.css](../src/styles/pages/home.css) |
| Pantalla de cada área | [area.css](../src/styles/pages/area.css) |

## Variables generales (`tokens.css`)

| Variable | Valor | Qué cambia |
| --- | --- | --- |
| `--font-body`, `--font-heading` | fuente del sistema | Tipografía de texto y títulos (provisional) |
| `--text-base` | `16px` | Tamaño base del texto |
| `--content-width` | `1120px` | Ancho máximo del contenido |
| `--page-gutter` | `clamp(20px,5vw,64px)`; `20px` en móvil | Margen lateral de la página |
| `--radius`, `--radius-small` | `12px`, `6px` | Esquinas de bloques y de elementos pequeños |
| `--t-hover`, `--ease-out` | `160ms`, curva de salida | Duración y curva de los hover |
| `--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--accent`, `--focus` | paleta clara | Colores de la interfaz |

El tema oscuro sigue la preferencia del sistema y solo redefine los colores que cambian. Hasta **760 px** se aplican las medidas de móvil.

## Ajustes por hoja

| Hoja | Variable | Valor | Qué cambia |
| --- | --- | --- | --- |
| `header.css` | `--header-height` | `64px` | Altura mínima de la cabecera |
| | `--header-brand-size` | `22px` | Tamaño de «Ruma» |
| | `--header-link-size` | `15px` | Tamaño de los enlaces del menú |
| | `--header-gap` | `24px` | Separación entre marca y menú, y entre enlaces |
| `empty-state.css` | `--empty-padding` | `20px` | Espacio interior del mensaje |
| | `--empty-title-size`, `--empty-text-size` | `15px`, `14px` | Tamaño del mensaje y su detalle |
| `home.css` | `--home-title-size` | `clamp(26px,3.4vw,36px)` | Título de la pantalla inicial |
| | `--home-block-min-width` | `400px` | Ancho mínimo de cada bloque antes de pasar a otra fila |
| | `--home-gap` | `20px` | Separación entre bloques |
| | `--home-block-padding` | `20px` | Espacio interior de cada bloque |
| | `--home-block-title-size` | `18px` | Título de cada bloque |
| | `--home-link-size` | `14px` | Enlace «Ver todo» |
| `area.css` | `--area-width` | `720px` | Ancho máximo de la pantalla de un área |
| | `--area-title-size` | `clamp(26px,3.4vw,36px)` | Título del área |
| | `--area-lead-size` | `17px` | Texto introductorio |
| | `--area-gap` | `24px` | Separación vertical entre bloques |
| | `--area-catalog-title-size`, `--area-chip-size` | `16px`, `14px` | Título y etiquetas del resumen de estados |

## Antes de añadir otra regla

Busca la clase en su hoja y cambia primero su bloque `AJUSTES`. Revisa después móvil y tema oscuro. No añadas copias del selector al final ni `!important`.
