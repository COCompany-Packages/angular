> **Idioma:** [English](./loading-screen.md) | **Español** · [README del paquete](../../README.es.md)

# `CoLoadingScreen`

```ts
import { CoLoadingScreen } from '@co-company/angular/components/ui';
```

`CoLoadingScreen` (`<co-loading-screen>`) renderiza una capa superpuesta de carga a pantalla completa (`position: fixed; inset: 0; z-index: 9998`) con un indicador circular de progreso de Angular Material centrado y una etiqueta de estado opcional.

**Cuándo usarlo**

- Durante el arranque de la aplicación o la hidratación de sesión antes de que las rutas iniciales estén listas.
- En transiciones bloqueantes a pantalla completa donde la interacción del usuario debe pausarse hasta finalizar una operación crítica (por ejemplo, cambio de espacio de trabajo o resolución inicial de permisos).
- Usa `CoStatePanel` con `mode="loading"` si solo necesitas un indicador de carga en línea dentro de una tarjeta o sección.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-loading-screen` |
| Standalone | Sí (`standalone: true`) |
| Detección de cambios | Por defecto (no define explícitamente `ChangeDetectionStrategy.OnPush`) |
| Directivas de host | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `MatProgressSpinnerModule` |
| Accesibilidad | `<div class="co-loading-overlay" role="status" aria-live="polite">` |
| Posicionamiento | `position: fixed; inset: 0; z-index: 9998;` |

### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | `'Loading…'` | Texto de estado mostrado debajo del spinner. Si se establece en `''` (cadena vacía), el elemento `<p>` se omite del DOM. |
| `diameter` | `number` | `40` | Diámetro (en píxeles) pasado a `<mat-spinner [diameter]>`. |
| `color` | `string \| null` | `null` | Heredado de `CoColorDirective`. Valida valores `hex`, `rgb`, `rgba`, `hsl`, `hsla` u `oklch` y aplica propiedades CSS locales `--co-*` y `--mat-sys-primary` en el elemento host. |

### Outputs

Ninguno.

### Proyección de contenido (`ng-content`)

Ninguna.

### Métodos y propiedades públicas

Ninguno.

### Tokens DI y funciones proveedoras

`CoLoadingScreen` no define ni inyecta tokens DI propios. Los tokens globales de tema se configuran mediante propiedades CSS personalizadas (`@co-company/angular/styles/tokens.css`).

### Propiedades CSS personalizadas (`--co-*`)

| Propiedad | Respaldo | Propósito |
| --- | --- | --- |
| `--co-space-4` | `1rem` | Separación vertical entre el spinner y la etiqueta. |
| `--co-bg` | `#f8f9fa` | Color de fondo del overlay a pantalla completa (cambia automáticamente en modo oscuro mediante `light-dark()` en `tokens.css`). |
| `--co-text-secondary` | `#4a525a` | Color del texto de `.co-loading-label`. |

Cuando se pasa `[color]`, `CoColorDirective` define variables locales de color como `--co-accent`, `--co-color-primary` y `--mat-sys-primary` en el elemento `<co-loading-screen>` para que el spinner de Material adopte el acento indicado sin alterar los tokens globales. Los tokens de error (`--co-status-error`, `--mat-sys-error`) se excluyen intencionalmente.

> **Consejo:** `@co-company/angular/styles/tokens.css` protege `.mdc-circular-progress svg` frente a reglas globales `svg { max-width: 100% }`. Asegúrate de importar `tokens.css` en tu hoja de estilos global.

---

## Ejemplos

### 1. Inicio rápido (Overlay condicional de arranque)

```ts
import { Component, signal } from '@angular/core';
import { CoLoadingScreen } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CoLoadingScreen],
  template: `
    @if (isInitializing()) {
      <co-loading-screen />
    } @else {
      <main>Aplicación lista</main>
    }
  `,
})
export class AppComponent {
  readonly isInitializing = signal(true);
}
```

### 2. Etiqueta personalizada, diámetro y modo solo spinner

```html
<!-- Spinner más grande con mensaje contextual -->
<co-loading-screen
  label="Restaurando sesión de trabajo…"
  [diameter]="56"
/>

<!-- Overlay solo con spinner (la etiqueta vacía omite el <p>) -->
<co-loading-screen label="" [diameter]="36" />
```

### 3. Tema claro/oscuro, `[color]` personalizado y marca de tiempo con `Temporal`

```ts
import { Component, computed, signal } from '@angular/core';
import { CoLoadingScreen } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-workspace-gate',
  standalone: true,
  imports: [CoLoadingScreen],
  styles: `
    .brand-overlay {
      --co-bg: color-mix(in srgb, var(--co-surface-layer-1) 92%, transparent);
      --co-text-secondary: var(--co-text-primary);
    }
  `,
  template: `
    @if (isSyncing()) {
      <co-loading-screen
        class="brand-overlay"
        color="#0f766e"
        [label]="statusLabel()"
        [diameter]="48"
      />
    }
  `,
})
export class WorkspaceGateComponent {
  readonly isSyncing = signal(true);
  private readonly startedAt = signal<Temporal.Instant>(Temporal.Now.instant());

  readonly statusLabel = computed(() => {
    const start = this.startedAt();
    return `Sincronizando espacio de trabajo (inicio ${start.toString({ smallestUnit: 'second' })})…`;
  });

  finishSync(): void {
    this.isSyncing.set(false);
  }
}
```

### 4. Notas sobre SSR, hidratación y zoneless

- **Renderizado en servidor (SSR):** Si `isInitializing()` comienza en `true` en el servidor, el overlay fijo se renderizará en el HTML inicial con `z-index: 9998`, cubriendo el contenido hasta que la hidratación lo pase a `false`. En páginas públicas orientadas a SEO, prefiere `CoSkeleton` o `CoStatePanel` en línea en lugar de bloquear toda la pantalla.
- **Compatibilidad zoneless:** `label` y `diameter` son signal inputs de Angular, por lo que los cambios mediante signals actualizan la vista sin depender de Zone.js.
- **Accesibilidad:** Como el overlay usa `role="status"` y `aria-live="polite"`, mantén `label` breve y claro para evitar anuncios repetitivos en lectores de pantalla. Ten en cuenta que `CoLoadingScreen` no atrapa el foco ni aplica `inert` al contenido subyacente; gestiona el foco o oculta el fondo con `@if` cuando necesites bloquear entradas.
