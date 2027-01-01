> **Idioma:** [English](./skeleton.md) | **Español** · [README del paquete](../../README.es.md)

# `CoSkeleton` (`co-skeleton`)

```ts
import { CoSkeleton, type CoSkeletonVariant } from '@co-company/angular/components/ui';
```

## Descripción general

`CoSkeleton` es un componente independiente (*standalone*), `OnPush` y de cero CLS (*Cumulative Layout Shift*) para renderizar marcadores de carga animados. Admite líneas de texto, círculos, rectángulos, tarjetas y filas de tabla, con parametrización completa mediante propiedades CSS personalizadas y soporte automático para `prefers-reduced-motion: reduce`.

### Cuándo usarlo

- Preservar la geometría de la interfaz mientras se cargan datos asíncronos para evitar saltos de diseño.
- Mostrar avatares (`circle`), miniaturas o gráficos (`rect`), tarjetas (`card`), filas de tablas (`table-row`) o bloques de texto (`text`).
- Usa `CoStatePanel` (`mode="loading"`) o `CoLoadingScreen` cuando un indicador giratorio centrado con mensaje se ajuste mejor a la vista.

---

## Referencia de la API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-skeleton` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | Ninguna |
| Slots `ng-content` proyectados | Ninguno |
| Semántica ARIA raíz | `role="status"`, `[attr.aria-label]="ariaLabel()"`, `aria-busy="true"` |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoSkeletonVariant` | `type` | `'text' \| 'circle' \| 'rect' \| 'card' \| 'table-row'` |
| `CoSkeleton` | `class` | Componente independiente de marcador de carga animado. |

### Inputs

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoSkeletonVariant` | `'text'` | Preajuste visual a renderizar. Cualquier valor no reconocido cae en `@default` (`'text'`). |
| `lines` | `input()` | `number` | `3` | Cantidad de líneas (`variant="text"`) o filas (`variant="table-row"`). Se restringe al rango `[1, 20]`. |
| `width` | `input()` | `string \| null` | `null` | Ancho CSS explícito. Aplicado a `'circle'` (predeterminado `'40px'`), `'rect'` (predeterminado `'100%'`) y el contenedor `'text'` (predeterminado `'100%'`). Ignorado en `'card'` y `'table-row'`. |
| `height` | `input()` | `string \| null` | `null` | Alto CSS explícito. Aplicado a `'circle'` (predeterminado `width() \|\| '40px'`), `'rect'` (predeterminado `'120px'`) y cada línea de `'text'` (CSS predeterminado `12px`). Ignorado en `'card'` y `'table-row'`. |
| `animated` | `input()` | `boolean` | `true` | Activa la animación de brillo horizontal (`co-sk-shimmer`, `1.4s ease-in-out infinite`). |
| `ariaLabel` | `input()` | `string` | `'Loading content'` | Texto accesible enlazado a `aria-label`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Aplica las variables CSS `--co-*` gestionadas por `CoColorDirective` sobre el elemento host. |

### Outputs

Ninguno.

### Métodos públicos

Ninguno.

### Geometría por variante

| Variante | Estructura renderizada | Dimensiones y notas |
| --- | --- | --- |
| `'text'` (predeterminado) | Barras `.co-sk-line` apiladas | Contenedor de ancho `width() \|\| '100%'`, altura de línea `height()` o `12px` por CSS. Si `lines() > 1`, la última barra mide `68%`. |
| `'circle'` | Bloque circular único (`border-radius: 999px`) | `width() \|\| '40px'` × `height() \|\| width() \|\| '40px'`. |
| `'rect'` | Bloque rectangular único | `width() \|\| '100%'` × `height() \|\| '120px'`. |
| `'card'` | Contenedor de tarjeta con borde | Avatar circular `38px × 38px`, 2 líneas de título (`55%` y `35%`, la segunda de `9px`), bloque de cuerpo de `84px` y línea inferior de `82%`. |
| `'table-row'` | Filas con borde apiladas (cantidad `lines()`, limitada a `1..20`) | Cada fila muestra 4 barras de ancho `24%`, `28%`, `18%` y `14%`. |

### Tokens de DI y funciones proveedoras

Ninguno.

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-skeleton-radius` | `var(--co-radius-sm, 4px)` | Radio de borde de bloques de texto, rectángulo e internos de tarjeta/fila (los círculos conservan `999px`). |
| `--co-skeleton-base` | `var(--co-surface-layer-2, #ecece9)` | Color de relleno estático y extremo base del brillo. |
| `--co-skeleton-highlight` | `var(--co-surface-layer-3, #e2e2dd)` | Color central del brillo animado (`50%`). |
| `--co-space-4` | `1rem` | Relleno interno de la variante `'card'`. |
| `--co-border-subtle` | `#deded9` | Color del borde de los contenedores `'card'` y `'table-row'`. |
| `--co-radius-md` | `6px` | Radio de borde exterior de `'card'`. |
| `--co-radius-sm` | `4px` | Radio de borde exterior de `'table-row'` y respaldo de bloques. |
| `--co-surface-layer-1` | `#ffffff` | Color de fondo de `'card'` y `'table-row'`. |

---

## Ejemplos

### 1. Inicio rápido — Bloque de texto y avatar

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-author-bio',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
        <co-skeleton variant="circle" width="48px" ariaLabel="Cargando avatar del autor" />
        <co-skeleton variant="text" [lines]="3" ariaLabel="Cargando biografía del autor" />
      </div>
    } @else {
      <ng-content />
    }
  `,
})
export class AuthorBioComponent {
  readonly loading = input(true);
}
```

### 2. Tabla de datos asíncrona con manejo de errores y `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSkeleton, type CoSkeletonVariant } from '@co-company/angular/components/ui';

interface InvoiceRow {
  readonly id: string;
  readonly client: string;
  readonly issuedOn: Temporal.PlainDate;
  readonly totalUsd: number;
}

@Component({
  selector: 'app-invoices-panel',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <co-skeleton
        [variant]="skeletonMode()"
        [lines]="5"
        ariaLabel="Cargando facturas recientes"
      />
    } @else if (error()) {
      <p role="alert">{{ error() }}</p>
    } @else {
      @for (invoice of invoices(); track invoice.id) {
        <div class="invoice-row">
          <span>{{ invoice.id }}</span>
          <span>{{ invoice.client }}</span>
          <span>{{ invoice.issuedOn.toString() }}</span>
          <span>\${{ invoice.totalUsd.toFixed(2) }}</span>
        </div>
      }
    }
  `,
})
export class InvoicesPanelComponent {
  readonly skeletonMode = signal<CoSkeletonVariant>('table-row');
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly invoices = signal<readonly InvoiceRow[]>([]);

  async loadInvoices(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const response = await fetch('/api/invoices');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as Array<{
        id: string;
        client: string;
        issuedOn: string;
        totalUsd: number;
      }>;
      this.invoices.set(
        data.map((item) => ({
          id: item.id,
          client: item.client,
          issuedOn: Temporal.PlainDate.from(item.issuedOn),
          totalUsd: item.totalUsd,
        })),
      );
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'No se pudieron cargar las facturas.');
    } finally {
      this.loading.set(false);
    }
  }
}
```

### 3. Composición en cuadrícula de tarjetas y modo estático (sin animación)

```ts
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dashboard-skeleton-grid',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }
  `,
  template: `
    <div class="grid">
      <co-skeleton variant="card" [animated]="animate()" ariaLabel="Cargando tarjeta resumen 1" />
      <co-skeleton variant="card" [animated]="animate()" ariaLabel="Cargando tarjeta resumen 2" />
      <co-skeleton variant="rect" height="196px" [animated]="animate()" ariaLabel="Cargando gráfico" />
    </div>
  `,
})
export class DashboardSkeletonGridComponent {
  readonly animate = input(true);
}
```

### 4. Personalización de tokens CSS para temas claro y oscuro

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-skeleton',
  standalone: true,
  imports: [CoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .brand-skeleton {
      --co-skeleton-base: #e2e8f0;
      --co-skeleton-highlight: #f1f5f9;
      --co-skeleton-radius: 10px;
    }
    :host-context(.dark-theme) .brand-skeleton {
      --co-skeleton-base: #1e293b;
      --co-skeleton-highlight: #334155;
      --co-surface-layer-1: #0f172a;
      --co-border-subtle: #334155;
    }
  `,
  template: `
    <co-skeleton class="brand-skeleton" variant="card" />
    <co-skeleton class="brand-skeleton" variant="text" [lines]="2" height="16px" />
  `,
})
export class ThemedSkeletonComponent {}
```

---

## Notas de SSR, modo *zoneless* y accesibilidad

- **Seguridad SSR:** Marcador puramente HTML/CSS sin APIs del navegador (`window`, `document`, `ResizeObserver` ni temporizadores), por lo que renderiza de forma idéntica en servidor e hidratación.
- **Compatibilidad *zoneless*:** Totalmente basado en *Signals* (`input`, `computed`) con `ChangeDetectionStrategy.OnPush`.
- **Movimiento reducido:** Desactiva automáticamente la animación de brillo bajo `@media (prefers-reduced-motion: reduce)`. También puedes pasar `[animated]="false"`.
- **Lectores de pantalla:** El elemento raíz incluye `role="status"`, `aria-busy="true"` y `ariaLabel`. Personaliza `ariaLabel` cuando renderices múltiples *skeletons* independientes en una misma vista.
