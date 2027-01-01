> **Idioma:** [English](./state-panel.md) | **Español** · [README del paquete](../../README.es.md)

# `CoStatePanel` (`co-state-panel`)

```ts
import { CoStatePanel } from '@co-company/angular/components/ui';
import type { StatePanelMode } from '@co-company/angular';
```

## Descripción general

`CoStatePanel` muestra bloques centrados y accesibles para los tres estados asíncronos principales de una vista: **`'loading'`**, **`'empty'`** y **`'error'`**.

- **`loading`**: Renderiza un *spinner* circular de Material de `32px` (`<mat-spinner [diameter]="32" />`) con texto de estado y descripción opcional dentro de `role="status"`.
- **`empty`**: Renderiza un icono neutro (`'inbox'` por defecto), título, descripción opcional y un botón `<co-button>` sólido opcional que emite `(action)`.
- **`error`**: Renderiza un icono de error (`'error_outline'` por defecto), título, descripción opcional y un botón `<co-button>` `outline` opcional que emite `(action)` dentro de `role="alert"`.

> **Supresión del tooltip nativo:** El host aplica `[attr.title]="null"` para que pasar `[title]="..."` como input de Angular nunca dispare un tooltip nativo del navegador sobre `<co-state-panel>`.

> **Nota sobre detección de cambios y modo zoneless:** `CoStatePanel` utiliza la estrategia de detección de cambios por defecto (no declara `OnPush` explícitamente en `@Component`) con una API `input()` / `output()` basada en Signals. Es compatible con componentes padre `OnPush`, aplicaciones *zoneless* y SSR.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoStatePanel` | Clase (`@Component`) | `@co-company/angular/components/ui` | Panel standalone de retroalimentación de estado (`co-state-panel`). |
| `StatePanelMode` | Tipo | `@co-company/angular` | `'loading' \| 'empty' \| 'error'`. |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-state-panel` |
| Standalone | `true` |
| Detección de cambios | Por defecto (API basada en Signals) |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Enlaces host | `'[attr.title]': 'null'` |
| Imports de plantilla | `MatProgressSpinnerModule`, `CoButton`, `CoIcon` |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `mode` | `StatePanelMode` *(requerido)* | — | Estado visual y ARIA: `'loading'`, `'empty'` o `'error'`. |
| `title` | `string` | `''` | Título personalizado. Si está vacío, usa `loadingLabel()`, `emptyLabel()` o `errorLabel()` según `mode()`. |
| `description` | `string` | `''` | Párrafo secundario opcional (ancho máximo `44ch`). |
| `icon` | `MaterialIcon \| null` | `null` | Icono personalizado para `'empty'` (por defecto `'inbox'`) y `'error'` (por defecto `'error_outline'`). Se ignora en `'loading'`. |
| `actionLabel` | `string` | `''` | Etiqueta del botón mostrado en `'empty'` (`variant="solid"`) y `'error'` (`variant="outline"`). Se ignora en `'loading'`. |
| `loadingLabel` | `string` | `'Loading data…'` | Título de respaldo cuando `mode === 'loading'` y `title` está vacío. |
| `emptyLabel` | `string` | `'No items available'` | Título de respaldo cuando `mode === 'empty'` y `title` está vacío. |
| `errorLabel` | `string` | `'Unable to load data'` | Título de respaldo cuando `mode === 'error'` y `title` está vacío. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados (afecta al *spinner* y al botón CTA manteniendo `--co-status-error` en iconos de error). |

### Outputs

| Output | Payload | Descripción |
| --- | --- | --- |
| `action` | `void` | Se emite cuando el usuario pulsa el botón CTA en modo `'empty'` o `'error'`. |

### Métodos públicos

`CoStatePanel` no expone métodos públicos.

### Slots de contenido proyectado (`ng-content`)

Ninguno. Todo el contenido se configura mediante inputs.

### Matriz de comportamiento por modo

| `mode` | `role` ARIA | `aria-live` | Indicador visual | Elemento de título | Variante del botón |
| --- | --- | --- | --- | --- | --- |
| `'loading'` | `'status'` | `'polite'` | `<mat-spinner [diameter]="32" />` | `<p>` | No se renderiza |
| `'empty'` | `'status'` | `'polite'` | `<co-icon [icon]="icon() \|\| 'inbox'" size="2.25rem" />` | `<h3>` | `solid` (`<co-button>`) |
| `'error'` | `'alert'` | `'polite'` | `<co-icon [icon]="icon() \|\| 'error_outline'" size="2.25rem" />` | `<h3>` | `outline` (`<co-button>`) |

### Propiedades CSS personalizadas consumidas

`CoStatePanel` no define tokens específicos `--co-state-panel-*`; consume estos tokens globales de `styles/tokens.css`:

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Uso |
| --- | --- | --- | --- |
| `--co-space-3` | `0.75rem` | `0.75rem` | Separación vertical entre icono/spinner, título, descripción y botón. |
| `--co-space-5` | `1.5rem` | `1.5rem` | Relleno horizontal de `.co-state-panel`. |
| `--co-space-7` | `2.5rem` | `2.5rem` | Relleno vertical de `.co-state-panel`. |
| `--co-surface-layer-1` | `light-dark(#ffffff, #252522)` | `#ffffff` | Color de fondo del panel. |
| `--co-border-subtle` | `light-dark(#deded9, #343430)` | `#e2e6ea` | Color del borde de 1px. |
| `--co-radius-md` | `6px` | `8px` | Radio de esquina del panel. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Color del título. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Color de la descripción. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Color por defecto del icono en modo `'empty'`. |
| `--co-status-error` | `light-dark(#c91d26, #ff8389)` | `#dc2626` | Color del icono en modo `'error'`. |

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Alternar entre `loading`, `empty` y `error`

```ts
import { Component, signal } from '@angular/core';
import type { StatePanelMode } from '@co-company/angular';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-records-view',
  standalone: true,
  imports: [CoStatePanel],
  template: `
    @if (state() !== 'ready') {
      <co-state-panel
        [mode]="panelMode()"
        [description]="description()"
        [actionLabel]="state() === 'error' ? 'Reintentar' : state() === 'empty' ? 'Crear registro' : ''"
        (action)="handleAction()"
      />
    } @else {
      <p>Se cargaron {{ records().length }} registros a las {{ loadedAt() }}.</p>
    }
  `,
})
export class RecordsViewComponent {
  readonly state = signal<'loading' | 'empty' | 'error' | 'ready'>('loading');
  readonly records = signal<string[]>([]);
  readonly loadedAt = signal(Temporal.Now.instant().toString());

  panelMode(): StatePanelMode {
    const current = this.state();
    return current === 'ready' ? 'empty' : current;
  }

  description(): string {
    switch (this.state()) {
      case 'loading':
        return 'Obteniendo los últimos registros desde la API…';
      case 'empty':
        return 'Ningún registro coincide con los filtros actuales.';
      case 'error':
        return 'La solicitud agotó el tiempo de espera. Inténtalo de nuevo.';
      default:
        return '';
    }
  }

  handleAction(): void {
    this.loadedAt.set(Temporal.Now.instant().toString());
    this.records.set(['rec_101', 'rec_102']);
    this.state.set('ready');
  }
}
```

### 2. Icono personalizado y etiquetas de respaldo localizadas

```ts
import { Component, signal } from '@angular/core';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-search-results',
  standalone: true,
  imports: [CoStatePanel],
  template: `
    <co-state-panel
      mode="empty"
      icon="search"
      title="Sin transmisiones coincidentes"
      description="Prueba limpiar los filtros o buscar con otra palabra clave."
      emptyLabel="Sin resultados"
      actionLabel="Limpiar filtros"
      (action)="resetFilters()"
    />
  `,
})
export class SearchResultsComponent {
  readonly lastReset = signal<string | null>(null);

  resetFilters(): void {
    this.lastReset.set(Temporal.Now.plainDateISO().toString());
  }
}
```

### 3. Estado de error con `[color]` y tokens claro/oscuro

Incluso cuando `[color]` personaliza el acento del botón de reintento, el icono en modo `'error'` conserva `--co-status-error` para mantener claridad semántica.

```ts
import { Component } from '@angular/core';
import { CoStatePanel } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-sync-error',
  standalone: true,
  imports: [CoStatePanel],
  styles: `
    .error-frame {
      --co-surface-layer-1: light-dark(#fff7ed, #2a1d17);
      --co-border-subtle: light-dark(#fed7aa, #5c3a21);
      --co-radius-md: 12px;
    }
  `,
  template: `
    <co-state-panel
      class="error-frame"
      mode="error"
      color="#c2410c"
      icon="warning"
      title="Sincronización interrumpida"
      description="Falló la sincronización del espacio el 2026-12-31. Reconecta para reintentar."
      actionLabel="Reconectar"
      (action)="reconnect()"
    />
  `,
})
export class SyncErrorComponent {
  reconnect(): void {
    const attemptAt = Temporal.Now.instant().toString();
    void attemptAt;
  }
}
```
