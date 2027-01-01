> **Idioma:** [English](./search-input.md) | **Español** · [README del paquete](../../README.es.md)

# `CoSearchInput` (`co-search-input`)

```ts
import { CoSearchInput } from '@co-company/angular/components/ui';
```

## Descripción general

`CoSearchInput` es un campo de búsqueda independiente (*standalone*), `OnPush` y basado en *Signals* con *debounce* configurable, indicador de carga giratorio, botón animado para limpiar, insignia opcional de atajo de teclado (`CoBadge`) y tecla global opcional para enfocar el campo (como `'/'`).

### Cuándo usarlo

- Filtrado de tablas, catálogos, bibliotecas multimedia o registros con consultas con *debounce* en cliente o servidor.
- Barras de búsqueda en encabezados o barras de herramientas donde los usuarios esperan un indicador de atajo (`/`), botón para limpiar y envío inmediato con `Enter`.
- Usa `CoInput` desde `@co-company/angular/forms` cuando necesites formularios reactivos (`formControlName` / `[formControl]`), Signal Forms (`[formField]`) o mensajes de error de validación.

---

## Referencia de la API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-search-input` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `CoBadge`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |
| Integración de formularios (`ControlValueAccessor` / `FormValueControl`) | No implementada (usa `[(value)]`, `(searchChange)` y `(submitted)`) |

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `CoSearchInput` | `class` | Componente independiente de búsqueda con *debounce*, botón para limpiar, indicador de carga y atajo global opcional de enfoque. |

### Inputs y Models

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `value` | `model()` | `string` | `''` | Texto actual de búsqueda. Admite enlace bidireccional (`[(value)]`). Se actualiza al escribir y se restablece a `''` mediante `clear()`. |
| `placeholder` | `input()` | `string` | `'Search…'` | Texto `placeholder` del `<input type="search">` nativo. |
| `ariaLabel` | `input()` | `string` | `'Search'` | Etiqueta accesible aplicada mediante `aria-label` en el campo nativo. |
| `clearAriaLabel` | `input()` | `string` | `'Clear search'` | Etiqueta accesible aplicada mediante `aria-label` en el botón para limpiar. |
| `debounceMs` | `input()` | `number` | `250` | Retardo en milisegundos antes de emitir `searchChange` tras escribir. Los valores `<= 0` se ajustan a `0` y emiten de forma síncrona. |
| `loading` | `input()` | `boolean` | `false` | Muestra un indicador de carga giratorio (`role="status"`, `aria-label="Searching"`) en el espacio derecho. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el input nativo, aplica `.co-search--disabled` (`opacity: 0.55; pointer-events: none`) y desactiva `focusKey`. |
| `shortcutHint` | `input()` | `string` | `''` | Texto opcional renderizado en un `CoBadge` neutral con borde y fuente monoespaciada (`size="sm"`, `shape="rounded"`) cuando no está cargando y `value()` está vacío. |
| `focusKey` | `input()` | `string` | `''` | Tecla opcional (por ejemplo `'/'`) que enfoca el input cuando se presiona globalmente fuera de `INPUT`, `TEXTAREA` o elementos `contentEditable`, sin `Ctrl`, `Meta` ni `Alt`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color de acento por instancia normalizado con `normalizeCssColor()`, aplicando `--co-accent` y variables derivadas en el elemento host. |

> **Prioridad del espacio derecho:** Solo se renderiza un elemento a la vez:
> 1. Indicador giratorio `loading()` (cuando es `true`)
> 2. Botón para limpiar (cuando `loading()` es `false` y `value()` no está vacío)
> 3. Insignia `shortcutHint()` (cuando `loading()` es `false`, `value()` está vacío y `shortcutHint()` no está vacío)

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `searchChange` | `string` | Emite la consulta tras `debounceMs` milisegundos de inactividad (o inmediatamente cuando `debounceMs <= 0`). También emite `''` de inmediato al invocar `clear()`. |
| `submitted` | `string` | Cancela cualquier temporizador de *debounce* pendiente y emite el `value()` actual cuando el usuario presiona `Enter`. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `focus` | `focus(): void` | Enfoca el elemento nativo `<input type="search">`. |
| `clear` | `clear(): void` | Cancela cualquier temporizador de *debounce* pendiente, asigna `''` a `value`, emite `searchChange` con `''` y enfoca el campo. |

### Tokens de DI y funciones proveedoras

No exporta ninguno. Internamente inyecta `PLATFORM_ID`, `DOCUMENT` y `DestroyRef` para registrar y limpiar de forma segura el *listener* global `keydown` y el temporizador de *debounce*.

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-search-radius` | `var(--co-radius-pill, 9999px)` | Radio de borde del contenedor principal. |
| `--co-search-border` | `var(--co-border-subtle, #deded9)` | Color de borde predeterminado. |
| `--co-search-border-focus` | `var(--co-accent, #1652cc)` | Color de borde e icono al pasar el cursor y en `:focus-within`. |
| `--co-search-bg` | `var(--co-surface-layer-1, #ffffff)` | Color de fondo del contenedor. |
| `--co-search-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto escrito. |
| `--co-search-placeholder` | `var(--co-text-helper, #61615c)` | Color del *placeholder* y del icono en reposo. |
| `--co-search-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del contenedor y del input. |
| `--co-accent` | `#1652cc` | Anillo de enfoque (`color-mix` al `20%`), fondo/color *hover* del botón limpiar (`14%`) y borde superior del *spinner*. |
| `--co-text-secondary` | `#4a4a46` | Color predeterminado del icono del botón limpiar. |
| `--co-border-strong` | `#8a8a84` | Color del anillo base del *spinner*. |

---

## Ejemplos

### 1. Inicio rápido — Búsqueda con *debounce*, limpieza y atajo

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-asset-toolbar',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-search-input
      [(value)]="draftQuery"
      placeholder="Buscar activos multimedia…"
      ariaLabel="Buscar activos multimedia"
      clearAriaLabel="Limpiar búsqueda de activos"
      shortcutHint="/"
      focusKey="/"
      [debounceMs]="300"
      (searchChange)="appliedQuery.set($event)"
      (submitted)="onImmediateSubmit($event)"
    />
    <p>Consulta activa: {{ appliedQuery() || 'Todos los activos' }}</p>
  `,
})
export class AssetToolbarComponent {
  readonly draftQuery = signal('');
  readonly appliedQuery = signal('');

  onImmediateSubmit(query: string): void {
    // Enter cancela cualquier debounce pendiente y ejecuta de inmediato.
    this.appliedQuery.set(query.trim());
  }
}
```

### 2. Consulta asíncrona con estado de carga, manejo de errores y metadatos `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

interface AuditRecord {
  readonly id: string;
  readonly summary: string;
  readonly recordedAt: Temporal.Instant;
}

@Component({
  selector: 'app-audit-search',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-search-input
      placeholder="Filtrar eventos de auditoría…"
      [loading]="isSearching()"
      [debounceMs]="250"
      (searchChange)="runSearch($event)"
      (submitted)="runSearch($event)"
    />

    @if (errorMessage()) {
      <p role="alert">{{ errorMessage() }}</p>
    } @else if (lastUpdatedAt()) {
      <small>Actualizado: {{ lastUpdatedAt()!.toString() }} ({{ results().length }} resultados)</small>
    }
  `,
})
export class AuditSearchComponent {
  readonly isSearching = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly lastUpdatedAt = signal<Temporal.Instant | null>(null);
  readonly results = signal<readonly AuditRecord[]>([]);

  async runSearch(query: string): Promise<void> {
    this.isSearching.set(true);
    this.errorMessage.set(null);

    try {
      const response = await fetch(`/api/audit?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        throw new Error(`La búsqueda falló con HTTP ${response.status}`);
      }
      const rows = (await response.json()) as Array<{ id: string; summary: string; recordedAt: string }>;
      this.results.set(
        rows.map((row) => ({
          id: row.id,
          summary: row.summary,
          recordedAt: Temporal.Instant.from(row.recordedAt),
        })),
      );
      this.lastUpdatedAt.set(Temporal.Now.instant());
    } catch (error) {
      this.errorMessage.set(error instanceof Error ? error.message : 'No fue posible completar la búsqueda.');
      this.results.set([]);
    } finally {
      this.isSearching.set(false);
    }
  }
}
```

### 3. Control programático con `viewChild` y filtrado instantáneo (`debounceMs="0"`)

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoButton, CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-command-filter',
  standalone: true,
  imports: [CoSearchInput, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toolbar">
      <co-search-input
        #searchBox
        [(value)]="filterText"
        placeholder="Filtrar perfiles al instante…"
        [debounceMs]="0"
      />
      <co-button variant="outline" size="sm" (clicked)="resetAndFocus()">Restablecer</co-button>
    </div>

    <ul>
      @for (preset of filteredPresets(); track preset) {
        <li>{{ preset }}</li>
      }
    </ul>
  `,
})
export class CommandFilterComponent {
  private readonly searchBox = viewChild.required<CoSearchInput>('searchBox');

  readonly filterText = signal('');
  private readonly presets = ['HLS Live', 'DASH Low-Latency', 'MP4 Archive', 'Audio Podcast'];

  readonly filteredPresets = computed(() => {
    const term = this.filterText().trim().toLowerCase();
    return term ? this.presets.filter((p) => p.toLowerCase().includes(term)) : this.presets;
  });

  resetAndFocus(): void {
    // clear() cancela temporizadores, emite '', limpia value y devuelve el foco.
    this.searchBox().clear();
  }
}
```

### 4. Personalización con `[color]` y tokens CSS claro/oscuro

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoSearchInput } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-search',
  standalone: true,
  imports: [CoSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .compact-square {
      --co-search-radius: 6px;
      --co-search-bg: var(--co-surface-layer-2, #f4f4f2);
      --co-search-border: transparent;
    }
    :host-context(.dark-theme) .compact-square {
      --co-search-bg: #1e2430;
      --co-search-text: #f1f5f9;
      --co-search-placeholder: #94a3b8;
    }
  `,
  template: `
    <!-- Color de acento por instancia mediante CoColorDirective -->
    <co-search-input color="#0f766e" placeholder="Buscar expedientes…" shortcutHint="/" />

    <!-- Variante compacta cuadrada controlada por tokens -->
    <co-search-input
      class="compact-square"
      color="#7c3aed"
      placeholder="Buscar documentación interna…"
    />
  `,
})
export class ThemedSearchComponent {}
```

---

## Notas de SSR, modo *zoneless* y accesibilidad

- **Seguridad SSR:** El *listener* global `keydown` para `focusKey` solo se registra cuando `isPlatformBrowser(inject(PLATFORM_ID))` es `true`, y tanto el *listener* como el temporizador de *debounce* pendiente se limpian mediante `DestroyRef.onDestroy`.
- **Compatibilidad *zoneless*:** Utiliza `ChangeDetectionStrategy.OnPush` y *Signals* (`model`, `input`, `output`, `viewChild`).
- **Teclado:** Presionar `Enter` cancela el *debounce* pendiente y emite `submitted`. La tecla global `focusKey` ignora pulsaciones dentro de `INPUT`, `TEXTAREA` y elementos `contentEditable`, así como combinaciones con `Ctrl`, `Meta` o `Alt`.
- **Accesibilidad:** El `<input type="search">` nativo expone `ariaLabel`; el indicador giratorio expone `role="status"` y `aria-label="Searching"`; el botón para limpiar expone `clearAriaLabel`.
