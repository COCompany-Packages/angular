> **Idioma:** [English](./badge.md) | **Español** · [README del paquete](../../README.es.md)

# Insignia (`CoBadge`)

```ts
import {
  CoBadge,
  type CoBadgeShape,
  type CoBadgeSize,
} from '@co-company/angular/components/ui';
import type { BadgeVariant, MaterialIcon } from '@co-company/angular';
```

`CoBadge` (`<co-badge>`) es una insignia semántica compacta para estados, contadores o atajos de teclado, con punto pulsante opcional, icono Material inicial, estilos con borde o monoespaciados, respuesta visual interactiva al pasar el cursor, formas configurables (`pill`, `rounded`, `square`) y sobrescritura de `[color]`.

### Cuándo usarlo
- Etiquetas de estado en tarjetas, encabezados y celdas de tabla (`Pagado`, `Pendiente`, `Fallido`, `LIVE`).
- Atajos de teclado monoespaciados (`Ctrl+K`, `⌘S`) o contadores numéricos compactos (usado internamente por `CoButton` en `[badge]` y `[shortcut]`).
- Etiquetas de metadatos informativas que no requieren estado de selección (para filtros seleccionables usa `CoChipFilter`).

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoBadge` | `class` (Componente) | `@co-company/angular/components/ui` | Componente compacto de estado y atajos (`co-badge`). |
| `CoBadgeShape` | `type` | `@co-company/angular/components/ui` | `'pill' \| 'rounded' \| 'square'` |
| `CoBadgeSize` | `type` | `@co-company/angular/components/ui` | `'sm' \| 'md'` |
| `BadgeVariant` | `type` *(reutilizado)* | `@co-company/angular` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'` |

### Metadatos de `CoBadge`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-badge` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `CoIcon` |
| Proyección de contenido (`ng-content`) | Ninguna (la etiqueta proviene del input obligatorio `text`) |
| Tokens DI / Proveedores | Ninguno |

### Inputs de `CoBadge`

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `text` | `input.required()` | `string` | *(obligatorio)* | Texto mostrado dentro de `.co-badge-text`. |
| `variant` | `input()` | `BadgeVariant` | `'neutral'` | Esquema de color semántico (`neutral`, `info`, `success`, `warning`, `error`, `live`). `'live'` activa automáticamente el punto pulsante. |
| `shape` | `input()` | `CoBadgeShape` | `'pill'` | Radio de esquina: `'pill'` (`--co-radius-pill`), `'rounded'` (`--co-radius-sm`) o `'square'` (`2px`). |
| `size` | `input()` | `CoBadgeSize` | `'md'` | `'sm'` (`min-height: 20px`, `0.68rem`, icono `0.8rem`) o `'md'` (`min-height: 24px`, `0.75rem`, icono `0.92rem`). |
| `bordered` | `input()` | `boolean` | `false` | Dibuja un borde de `1px` tomado de `--co-badge-border`, color personalizado (mezcla `34%`) o `currentColor`. |
| `monospace` | `input()` | `boolean` | `false` | Aplica `--co-font-mono` y `letter-spacing: 0.01em` (ideal para atajos, IDs o códigos HTTP). |
| `interactive` | `input()` | `boolean` | `false` | Activa `cursor: pointer`, brillo sutil en hover (`1.08`) y énfasis en el borde. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Icono Material inicial opcional antes de `text`. |
| `pulse` | `input()` | `boolean` | `false` | Muestra un punto animado pulsante (`co-badge-dot`) antes del icono y texto. Siempre activo cuando `variant === 'live'`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS personalizado que sobrescribe texto, fondo (mezcla `16%`) y borde (mezcla `36%`). **Se ignora intencionalmente cuando `variant === 'error'`** para conservar el rojo semántico. |

### Tokens de color por variante

| Variante | Token de texto (Respaldo) | Token de fondo (Respaldo) | Punto pulsante |
| --- | --- | --- | --- |
| `'neutral'` | `--co-status-neutral` (`#4b5563`) | `--co-status-neutral-bg` (`#f3f4f6`) | Solo si `pulse` es `true` |
| `'info'` | `--co-status-info` (`#0284c7`) | `--co-status-info-bg` (`#e0f2fe`) | Solo si `pulse` es `true` |
| `'success'` | `--co-status-success` (`#15803d`) | `--co-status-success-bg` (`#dcfce7`) | Solo si `pulse` es `true` |
| `'warning'` | `--co-status-warning` (`#b45309`) | `--co-status-warning-bg` (`#fef3c7`) | Solo si `pulse` es `true` |
| `'error'` | `--co-status-error` (`#dc2626`) | `--co-status-error-bg` (`#fee2e2`) | Solo si `pulse` es `true` |
| `'live'` | `--co-status-live` (`#e11d48`) | `--co-status-live-bg` (`#ffe4e6`) | **Siempre activo** |

### Propiedades CSS personalizadas

| Token | Respaldo | Propósito |
| --- | --- | --- |
| `--co-badge-color` | `var(--co-badge-custom-color, var(--_badge-fg))` | Sobrescribe color de texto, punto e icono. |
| `--co-badge-bg` | `var(--co-badge-custom-bg, var(--_badge-bg))` | Sobrescribe color de fondo. |
| `--co-badge-border` | `var(--co-badge-custom-border, color-mix(in srgb, currentColor 34%, transparent))` | Sobrescribe color de borde cuando `bordered` o `interactive` está activo. |
| `--co-radius-pill` | `9999px` | Radio para `shape="pill"`. |
| `--co-radius-sm` | `4px` | Radio para `shape="rounded"`. |
| `--co-font-mono` | `ui-monospace, SFMono-Regular, Menlo, monospace` | Pila tipográfica cuando `monospace` es `true`. |

---

## Ejemplos

### 1. Insignias de estado semántico e indicador en vivo

```html
<div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
  <co-badge text="Borrador" variant="neutral" />
  <co-badge text="Sincronizando" variant="info" icon="refresh" [pulse]="true" />
  <co-badge text="Operativo" variant="success" icon="check_circle" />
  <co-badge text="Degradado" variant="warning" icon="warning" [bordered]="true" />
  <co-badge text="Sin conexión" variant="error" icon="error" />
  <co-badge text="EN VIVO" variant="live" size="sm" />
</div>
```

### 2. Atajo monoespaciado y sello de compilación (`Temporal`)

```ts
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CoBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-command-hint',
  standalone: true,
  imports: [CoBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; align-items: center; gap: 0.5rem;">
      <co-badge
        text="Ctrl+K"
        variant="neutral"
        shape="rounded"
        size="sm"
        [bordered]="true"
        [monospace]="true"
        [interactive]="true"
        (click)="openPalette()"
      />
      <co-badge
        [text]="buildStamp()"
        variant="info"
        shape="square"
        size="sm"
        [monospace]="true"
      />
    </div>
  `,
})
export class CommandHintComponent {
  readonly buildStamp = computed(() => {
    const today = Temporal.Now.plainDateISO('UTC');
    return `BUILD-${today.toString().replaceAll('-', '')}`;
  });

  openPalette(): void {
    // Abrir CoCommandPalette
  }
}
```

### 3. `[color]` personalizado y sobrescritura explícita de tokens

```html
<!-- Colores CSS válidos (hex, rgb, hsl, oklch) calculan fondo y borde suaves automáticamente -->
<co-badge text="Beta" color="#7c3aed" [bordered]="true" icon="auto_awesome" />

<!-- La variante error mantiene su color semántico aunque se pase [color] -->
<co-badge text="Fallido" variant="error" color="#7c3aed" />

<!-- Sobrescritura granular de tokens (útil en cabeceras oscuras o sobre multimedia) -->
<co-badge class="glass-badge" text="4K HDR" shape="rounded" size="sm" [bordered]="true" />
```

```css
.glass-badge {
  --co-badge-color: #ffffff;
  --co-badge-bg: rgba(15, 23, 42, 0.72);
  --co-badge-border: rgba(255, 255, 255, 0.28);
}
```

### Notas de SSR y Zoneless
- **Compatible con SSR:** Plantilla puramente declarativa y animación CSS por keyframes (`co-badge-pulse`).
- **Movimiento reducido:** Bajo `@media (prefers-reduced-motion: reduce)`, las transiciones y el pulso se desactivan automáticamente.
- **Semántica interactiva:** `[interactive]="true"` solo añade cursor puntero y realce visual en hover; cuando se disparen acciones, envuelve la insignia en un `<button>` nativo o usa `<co-button [badge]="...">` para accesibilidad por teclado y foco.
