> **Idioma:** [English](./card.md) | **Español** · [README del paquete](../../README.es.md)

# `CoCard` (`co-card`)

```ts
import { CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';
```

## Descripción general

`CoCard` es un contenedor de superficie standalone construido sobre `MatCardModule` de Angular Material con *theming* dinámico mediante tokens `--co-card-*`, elevación opcional, modo de contenido sin relleno (`flush`) y proyección condicional de encabezado y pie de tarjeta.

Úsalo para agrupar contenido relacionado, métricas, paneles de configuración, formularios o vistas previas multimedia de borde a borde manteniendo bordes, radios, espaciados y contraste coherentes en tema claro y oscuro.

> **Requisito importante para los slots:** `CoCard` detecta los slots de encabezado y pie mediante `contentChild(CoCardHeader)` y `contentChild(CoCardFooter)`. **Debes** importar `CoCardHeader` y/o `CoCardFooter` desde `@co-company/angular/directives` en el arreglo `imports` del componente consumidor; de lo contrario, los envoltorios `<mat-card-header>` y `<mat-card-footer>` no se renderizarán.

> **Nota sobre detección de cambios y modo zoneless:** `CoCard` utiliza la estrategia de detección de cambios por defecto (no declara `OnPush` explícitamente en `@Component`) y se basa únicamente en APIs de Signals (`input()`, `contentChild()`). Es seguro para SSR, componentes padre `OnPush` y aplicaciones *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoCard` | Clase (`@Component`) | `@co-company/angular/components/ui` | Contenedor standalone de tarjeta (`co-card`). |
| `CoCardHeader` | Clase (`@Directive`) | `@co-company/angular/directives` | Directiva marcadora (`[coCardHeader]`) que habilita el slot de encabezado. |
| `CoCardFooter` | Clase (`@Directive`) | `@co-company/angular/directives` | Directiva marcadora (`[coCardFooter]`) que habilita el slot de pie de tarjeta. |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-card` |
| Standalone | `true` |
| Detección de cambios | Por defecto (API basada en Signals) |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `MatCardModule` |
| Display del host | `display: block; width: 100%; min-width: 0;` |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `elevated` | `boolean` | `false` | Cambia `[appearance]` de `mat-card` de `'outlined'` a `'raised'` y aplica `.co-card--elevated` (`--co-card-shadow` con respaldo `--co-shadow-sm`). |
| `flush` | `boolean` | `false` | Elimina el relleno interno de `.co-card-content`, aplica `display: flex; flex-direction: column;` y activa `overflow: hidden` para contenido de borde a borde (por ejemplo, `CoMediaCard`). |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados para los componentes hijos. Los valores inválidos se ignoran. |

### Outputs

`CoCard` no define outputs.

### Métodos públicos

`CoCard` no expone métodos públicos.

### Slots de contenido proyectado (`ng-content`)

| Selector | Directiva requerida | Elemento envoltorio | Condición de renderizado |
| --- | --- | --- | --- |
| `[coCardHeader]` | `CoCardHeader` (`@co-company/angular/directives`) | `<mat-card-header class="co-card-header">` | Se renderiza solo si `contentChild(CoCardHeader)` encuentra una coincidencia. |
| *(por defecto)* | Ninguna | `<mat-card-content class="co-card-content">` | Se renderiza siempre. |
| `[coCardFooter]` | `CoCardFooter` (`@co-company/angular/directives`) | `<mat-card-footer class="co-card-footer">` | Se renderiza solo si `contentChild(CoCardFooter)` encuentra una coincidencia. |

### Propiedades CSS personalizadas (`--co-card-*`)

Los valores corresponden a `styles/tokens.css` (importado con `@import '@co-company/angular/styles/tokens.css'`). Los *fallbacks* inline aplican si no se importa `tokens.css`.

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-card-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Color de fondo de la tarjeta. |
| `--co-card-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Color del borde exterior y separadores de encabezado/pie. |
| `--co-card-radius` | `var(--co-radius-md)` | `var(--co-radius-md, 8px)` | Radio de esquina exterior (`6px` en `tokens.css`). Los radios internos del encabezado y pie se calculan con `max(0px, calc(var(--co-card-radius) - 1px))`. |
| `--co-card-shadow` | `none` | `none` (outlined) / `var(--co-shadow-sm, 0 4px 16px rgba(0, 0, 0, 0.08))` (elevated) | Sombra aplicada a `.co-card` (y `.co-card--elevated`). |
| `--co-card-text` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Color base de texto dentro de la tarjeta. |
| `--co-card-padding` | `var(--co-space-5)` | `var(--co-space-5, 1.5rem)` | Relleno interno de `.co-card-content` (pasa a `0` cuando `[flush]="true"`). |
| `--co-card-header-padding` | `var(--co-space-4) var(--co-space-5)` | `var(--co-space-4, 1rem) var(--co-space-5, 1.5rem)` | Relleno interno de `.co-card-header`. |
| `--co-card-footer-bg` | `var(--co-surface-layer-2)` | `var(--co-surface-layer-2, #f1f3f5)` | Fondo de `.co-card-footer`. |

> Nota: el relleno de `.co-card-footer` usa directamente `var(--co-space-3, 0.75rem) var(--co-space-5, 1.5rem)` (no existe un token `--co-card-footer-padding`).

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Tarjeta con encabezado, contenido y pie

```ts
import { Component } from '@angular/core';
import { CoButton, CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-release-summary-card',
  standalone: true,
  imports: [CoCard, CoCardHeader, CoCardFooter, CoButton],
  template: `
    <co-card [elevated]="true">
      <div coCardHeader>
        <strong>Versión v1.6.0</strong>
      </div>

      <p>Publicada el {{ releaseDate }}. Todas las pruebas de integración pasaron.</p>

      <div coCardFooter>
        <co-button variant="outline" size="sm">Ver cambios</co-button>
      </div>
    </co-card>
  `,
})
export class ReleaseSummaryCardComponent {
  // Usar siempre TC39 Temporal en lugar de Date heredado
  readonly releaseDate = Temporal.PlainDate.from('2026-12-31').toString();
}
```

### 2. Tarjeta de borde a borde (`flush`) para contenido multimedia

```ts
import { Component } from '@angular/core';
import { CoCard } from '@co-company/angular/components/ui';
import { CoCardFooter } from '@co-company/angular/directives';

@Component({
  selector: 'app-preview-card',
  standalone: true,
  imports: [CoCard, CoCardFooter],
  template: `
    <!-- flush elimina el padding de contenido y recorta el desbordamiento al radio -->
    <co-card [flush]="true" [elevated]="true">
      <img
        src="/assets/studio-banner.webp"
        alt="Sala de control del estudio en vivo"
        style="display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover;"
      />
      <div coCardFooter>
        <small>Última captura: {{ capturedAt }}</small>
      </div>
    </co-card>
  `,
})
export class PreviewCardComponent {
  readonly capturedAt = Temporal.Now.zonedDateTimeISO()
    .toPlainTime()
    .toString({ smallestUnit: 'second' });
}
```

### 3. Tokens claro/oscuro personalizados y acento por instancia `[color]`

```ts
import { Component } from '@angular/core';
import { CoButton, CoCard, CoProgressBar } from '@co-company/angular/components/ui';
import { CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-quota-card',
  standalone: true,
  imports: [CoCard, CoCardHeader, CoProgressBar, CoButton],
  styles: `
    .quota-card {
      --co-card-bg: light-dark(#fefce8, #272214);
      --co-card-border: light-dark(#fde68a, #5c4b1f);
      --co-card-radius: 12px;
      --co-card-padding: 1.25rem;
      --co-card-header-padding: 0.875rem 1.25rem;
      --co-card-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
    }
  `,
  template: `
    <!-- [color] propaga los tokens de acento a CoProgressBar y CoButton internos -->
    <co-card class="quota-card" color="#b45309">
      <div coCardHeader>Cuota de almacenamiento</div>
      <co-progress-bar [value]="74" [showValue]="true" ariaLabel="Espacio usado" />
      <p>74 GB de 100 GB asignados.</p>
      <co-button variant="solid" size="sm">Mejorar plan</co-button>
    </co-card>
  `,
})
export class QuotaCardComponent {}
```

### 4. Composición en cuadrícula sin encabezado ni pie

Cuando no se proyectan `CoCardHeader` ni `CoCardFooter`, `CoCard` renderiza únicamente `<mat-card-content>` con altura uniforme (`height: 100%`) para que las tarjetas hermanas en un CSS Grid se alineen automáticamente.

```ts
import { Component } from '@angular/core';
import { CoCard } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-metrics-grid',
  standalone: true,
  imports: [CoCard],
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }
  `,
  template: `
    <div class="grid">
      <co-card>
        <h3>Nodos activos</h3>
        <p>18 en línea</p>
      </co-card>
      <co-card>
        <h3>Latencia (p95)</h3>
        <p>42 ms</p>
      </co-card>
    </div>
  `,
})
export class MetricsGridComponent {}
```
