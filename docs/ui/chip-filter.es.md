> **Idioma:** [English](./chip-filter.md) | **Español** · [README del paquete](../../README.es.md)

# CoChipFilter (`co-chip-filter`)

```ts
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';
```

## Descripción general

`CoChipFilter` renderiza una barra adaptable y accesible de chips de filtro seleccionables (`role="group"`, `aria-pressed` por chip). Soporta selección múltiple y única, iconos Material opcionales (que se reemplazan por `check` al seleccionar el chip), contadores numéricos con `tabular-nums`, opciones deshabilitadas, un botón opcional para limpiar la selección y tematización por componente mediante `CoColorDirective` (`[color]`) y propiedades personalizadas CSS `--co-chip-*`.

### Cuándo usarlo

- Filtrado rápido por facetas sobre tablas, galerías, listas de actividad o resultados de búsqueda (por ejemplo, estado, categoría o región).
- Selectores compactos de opción única donde conviene mostrar todas las alternativas a la vista y permitir limpiar la selección.
- Barras de etiquetas de selección múltiple donde mostrar contadores ayuda a evaluar el volumen de resultados antes de hacer clic.

Si necesitas validación completa de formularios reactivos o Signal Forms con etiqueta y mensajes de error, usa un control basado en `CoFormControlBase`. `CoChipFilter` es una barra de selección independiente controlada con `[(selected)]` y `(selectionChange)`.

---

## Referencia de API

### Metadatos del componente (`CoChipFilter<T extends string | number = string>`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-chip-filter` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (input expuesto: `color`) |
| Imports | `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |
| Enlace de formulario | No implementa `ControlValueAccessor` ni `CoFormControlBase` — enlaza con `[(selected)]` y `(selectionChange)` |

### `CoChipFilterOption<T extends string | number = string>` (interfaz)

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `value` | `T` | Sí | Valor único de la opción (`string \| number`), usado como clave `track` en `@for` y almacenado en `selected`. |
| `label` | `string` | Sí | Texto visible del chip. |
| `icon` | `MaterialIcon` | No | Icono Material opcional que se muestra cuando el chip no está seleccionado. Se reemplaza por `check` al seleccionarlo. |
| `count` | `number` | No | Contador opcional que se muestra cuando `count !== undefined` (incluyendo `0`). |
| `disabled` | `boolean` | No | Deshabilita el botón del chip e impide que `toggle()` modifique la selección. Por defecto `false`. |

### Inputs y Model

| Nombre | Tipo de señal | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoChipFilterOption<T>[]` | `[]` | Lista de opciones de filtro a renderizar. |
| `selected` | `model()` | `readonly T[]` | `[]` | Arreglo enlazable en dos direcciones con los valores seleccionados (`[(selected)]`). |
| `multiple` | `input()` | `boolean` | `true` | Si es `true`, cada clic alterna chips de forma independiente. Si es `false`, selecciona solo ese chip (o lo deselecciona si ya estaba activo). |
| `showClear` | `input()` | `boolean` | `true` | Muestra el botón final para limpiar cuando `selected().length > 0`. |
| `clearLabel` | `input()` | `string` | `'Clear'` | Etiqueta de texto del botón para limpiar. |
| `ariaLabel` | `input()` | `string` | `'Filter options'` | Atributo accesible `aria-label` aplicado al contenedor `role="group"`. |
| `color` | Input de `CoColorDirective` | `string \| null` | `null` | Color CSS opcional (`hex`, `rgb()`, `hsl()`, `oklch()`) aplicado localmente a los tokens del chip activo y de acento. |

### Outputs

| Nombre | Tipo de payload | Descripción |
| --- | --- | --- |
| `selectionChange` | `readonly T[]` | Se emite cuando el usuario alterna un chip o cuando se llama a `clear()`. No se emite si el componente padre modifica `selected` de forma programática. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `clear` | `clear(): void` | Restablece `selected` a `[]` y emite `[]` por `selectionChange`. |

### Tokens DI y funciones proveedoras

Ninguno específico para `CoChipFilter`. Utiliza `CoColorDirective` (`@co-company/angular/directives`) y `CoIcon` (`./icon.component`).

### Errores lanzados

`CoChipFilter` no lanza errores personalizados.

### Propiedades personalizadas CSS

| Token | Fallback | Destino |
| --- | --- | --- |
| `--co-space-2` | `0.5rem` | Espaciado entre chips en `.co-chip-bar`. |
| `--co-chip-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica de la barra de chips. |
| `--co-font-sans` | `system-ui, sans-serif` | Fallback de fuente sans-serif base. |
| `--co-chip-radius` | `var(--co-radius-md, 6px)` | Radio de borde de cada botón chip. |
| `--co-radius-md` | `6px` | Fallback de radio de borde mediano. |
| `--co-chip-border` | `var(--co-border-subtle, #deded9)` | Color de borde por defecto en chips no seleccionados. |
| `--co-border-subtle` | `#deded9` | Fallback de borde sutil. |
| `--co-chip-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de los chips no seleccionados. |
| `--co-surface-layer-1` | `#ffffff` | Fallback de superficie capa 1. |
| `--co-chip-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto de chips no seleccionados (y hover del botón limpiar). |
| `--co-text-primary` | `#1d1d1b` | Fallback de texto primario. |
| `--co-chip-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo en hover para chips no seleccionados. |
| `--co-surface-layer-2` | `#ecece9` | Fallback de fondo en hover para chips y botón limpiar. |
| `--co-chip-active-bg` | `var(--co-accent-subtle, #e8effc)` | Fondo de chips seleccionados. |
| `--co-accent-subtle` | `#e8effc` | Fallback de acento sutil. |
| `--co-chip-active-border` | `var(--co-accent, #1652cc)` | Borde de chips seleccionados. |
| `--co-accent` | `#1652cc` | Fallback de acento base. |
| `--co-chip-active-text` | `var(--co-accent, #1652cc)` | Color de texto e icono en chips seleccionados. |
| `--co-radius-pill` | `9999px` | Radio de borde del contador. |
| `--co-radius-sm` | `4px` | Radio de borde del botón limpiar. |
| `--co-text-secondary` | `#4a4a46` | Color de texto por defecto del botón limpiar. |

> **`[color]` por componente:** Al pasar `[color]` se actualizan automáticamente `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-accent` y `--co-accent-subtle` en el elemento anfitrión.

---

## Ejemplos

### 1. Inicio rápido (selección múltiple con iconos y contadores)

```ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Temporal } from '@js-polyfill/temporal';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

type InvoiceStatus = 'paid' | 'pending' | 'overdue' | 'draft';

interface InvoiceRecord {
  readonly id: string;
  readonly status: InvoiceStatus;
  readonly issuedOn: Temporal.PlainDate;
}

@Component({
  selector: 'app-invoice-filters',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-chip-filter
      ariaLabel="Filtrar facturas por estado"
      clearLabel="Limpiar"
      [options]="statusOptions()"
      [(selected)]="selectedStatuses"
      (selectionChange)="onFilterChange($event)"
    />
    <p>Mostrando {{ visibleInvoices().length }} de {{ invoices().length }} facturas</p>
  `,
})
export class InvoiceFiltersComponent {
  readonly invoices = signal<readonly InvoiceRecord[]>([
    { id: 'INV-101', status: 'paid', issuedOn: Temporal.PlainDate.from('2026-12-01') },
    { id: 'INV-102', status: 'pending', issuedOn: Temporal.PlainDate.from('2026-12-12') },
    { id: 'INV-103', status: 'overdue', issuedOn: Temporal.PlainDate.from('2026-11-18') },
  ]);

  readonly selectedStatuses = signal<readonly InvoiceStatus[]>([]);

  readonly statusOptions = computed<readonly CoChipFilterOption<InvoiceStatus>[]>(() => {
    const list = this.invoices();
    const count = (s: InvoiceStatus) => list.filter((i) => i.status === s).length;
    return [
      { value: 'paid', label: 'Pagada', icon: 'check_circle', count: count('paid') },
      { value: 'pending', label: 'Pendiente', icon: 'schedule', count: count('pending') },
      { value: 'overdue', label: 'Vencida', icon: 'warning', count: count('overdue') },
      { value: 'draft', label: 'Borrador', icon: 'edit_note', count: count('draft'), disabled: count('draft') === 0 },
    ];
  });

  readonly visibleInvoices = computed(() => {
    const active = this.selectedStatuses();
    return active.length === 0
      ? this.invoices()
      : this.invoices().filter((inv) => active.includes(inv.status));
  });

  onFilterChange(next: readonly InvoiceStatus[]): void {
    // Sincronizar query params, analíticas o carga remota
    console.info('Estados activos de facturas:', next);
  }
}
```

### 2. Chips numéricos de selección única con `clear()` programático

Usar `T = number` funciona de forma directa porque `CoChipFilter` rastrea cada chip por `opt.value`. Llama a `clear()` mediante una referencia de plantilla o `viewChild` desde un control externo.

```ts
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-lookback-filter',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-chip-filter
      #windowFilter
      [options]="windowOptions"
      [(selected)]="selectedDays"
      [multiple]="false"
      [showClear]="false"
      ariaLabel="Seleccionar rango de días"
    />
    <button type="button" (click)="windowFilter.clear()">Restablecer rango</button>
  `,
})
export class LookbackFilterComponent {
  private readonly windowFilter = viewChild<CoChipFilter<number>>('windowFilter');

  readonly windowOptions: readonly CoChipFilterOption<number>[] = [
    { value: 7, label: '7 días' },
    { value: 30, label: '30 días' },
    { value: 90, label: '90 días' },
    { value: 365, label: '1 año' },
  ];

  readonly selectedDays = signal<readonly number[]>([30]);
}
```

### 3. `[color]` por componente y tokens en modo oscuro

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoChipFilter, type CoChipFilterOption } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-chips',
  standalone: true,
  imports: [CoChipFilter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Chips activos tintados con CoColorDirective -->
    <co-chip-filter
      color="#7C3AED"
      clearLabel="Limpiar todo"
      [options]="channels"
      [(selected)]="activeChannels"
    />

    <!-- Personalización para superficie oscura mediante tokens CSS -->
    <div class="dark-panel">
      <co-chip-filter
        [options]="channels"
        [(selected)]="activeChannels"
        ariaLabel="Canales sobre fondo oscuro"
      />
    </div>
  `,
  styles: `
    .dark-panel {
      padding: 1rem;
      border-radius: 10px;
      background: #14161a;
      --co-chip-bg: #1e2228;
      --co-chip-hover-bg: #2a2f38;
      --co-chip-border: #303640;
      --co-chip-text: #e5e7eb;
      --co-chip-active-bg: #1e2d4a;
      --co-chip-active-border: #5b93ff;
      --co-chip-active-text: #93b8ff;
      --co-chip-radius: 9999px;
      --co-text-secondary: #9ca3af;
    }
  `,
})
export class ThemedChipsComponent {
  readonly channels: readonly CoChipFilterOption[] = [
    { value: 'email', label: 'Correo', icon: 'mail', count: 14 },
    { value: 'sms', label: 'SMS', icon: 'sms', count: 3 },
    { value: 'push', label: 'Push', icon: 'notifications', count: 9 },
  ];
  readonly activeChannels = signal<readonly string[]>(['email']);
}
```

### 4. Notas de SSR y Zoneless

- `CoChipFilter` no accede directamente a `window` ni a `document`, por lo que se renderiza sin problemas en SSR e hidratación.
- Todo el estado utiliza señales de Angular (`input`, `model`, `output`), manteniendo compatibilidad completa con `ChangeDetectionStrategy.OnPush` y aplicaciones zoneless (`provideZonelessChangeDetection()`).
