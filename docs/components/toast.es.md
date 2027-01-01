> **Idioma:** [English](./toast.md) | **Español** · [README del paquete](../../README.es.md)

# Toast (`@co-company/angular/components/toast`)

```ts
import {
  CO_TOAST_CONFIG,
  provideCoToast,
  CoSimpleToast,
  CoDetailedToast,
  CoToastService,
  type CoToastConfig,
  type ToastAppearance,
} from '@co-company/angular/components/toast';
```

Sistema standalone de notificaciones construido sobre **Angular Material `MatSnackBar`** con dos diseños (`CoSimpleToast` y `CoDetailedToast`), cuatro variantes semánticas (`info`, `success`, `warning`, `error`), cuatro apariencias de superficie (`accent-left`, `soft`, `minimal`, `solid`), detalles expandibles, etiqueta de origen opcional, hasta 5 botones de acción rápida y configuración global mediante `provideCoToast` / `CO_TOAST_CONFIG`.

### Cuándo usarlo
- Retroalimentación efímera y no bloqueante tras una operación (cambios guardados, tareas encoladas, enlaces copiados) mediante `CoToastService.simple(...)`.
- Notificaciones operativas detalladas con título, cuerpo colapsable, origen, persistencia o botones de acción (reintentar, ver logs, deshacer) mediante `CoToastService.detailed(...)`.
- Aplicaciones que requieren valores globales consistentes para posición, duración, apariencia y etiquetas localizadas con `provideCoToast(...)`.

> Los tipos consumidos adicionales (`ToastVariant`, `ToastPosition`, `ToastAction`, `SimpleToastData`, `DetailedToastData`, `ToastServiceDetail`) se importan desde `@co-company/angular`.
> Incluye `@co-company/angular/styles/tokens.css` para que `.co-toast-panel-reset` elimine el fondo, relleno y sombra predeterminados de MDC Snackbar.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CO_TOAST_CONFIG` | `const` (`InjectionToken<CoToastConfig>`) | `@co-company/angular/components/toast` | Token de inyección para configurar valores globales de `CoToastService`. |
| `provideCoToast` | `function` | `@co-company/angular/components/toast` | Función proveedora de entorno que registra `CO_TOAST_CONFIG`. |
| `CoToastConfig` | `interface` (tipo reexportado) | `@co-company/angular/components/toast` | Opciones globales aceptadas por `provideCoToast`. |
| `ToastAppearance` | `type` (tipo reexportado) | `@co-company/angular/components/toast` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` |
| `CoSimpleToast` | `class` (Componente) | `@co-company/angular/components/toast` | Toast compacto de una línea (`co-simple-toast`). |
| `CoDetailedToast` | `class` (Componente) | `@co-company/angular/components/toast` | Toast multilínea expandible con origen y acciones opcionales (`co-detailed-toast`). |
| `CoToastService` | `class` (Servicio) | `@co-company/angular/components/toast` | Servicio raíz que abre toasts simples y detallados vía `MatSnackBar`. |

---

### Token DI y función proveedora

```ts
export const CO_TOAST_CONFIG = new InjectionToken<CoToastConfig>('CO_TOAST_CONFIG');

export function provideCoToast(config: CoToastConfig): EnvironmentProviders
```

`CoToastConfig` (reexportado desde `@co-company/angular`):

| Propiedad | Tipo | Requerido | Valor efectivo por defecto en `CoToastService` | Descripción |
| --- | --- | --- | --- | --- |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Estilo visual por defecto para todos los toasts. |
| `position` | `ToastPosition` | No | `{ horizontal: 'end', vertical: 'top' }` | Posición predeterminada (`MatSnackBarHorizontalPosition`, `MatSnackBarVerticalPosition`). |
| `durationMs` | `number` | No | `5000` | Duración de autocierre por defecto (ms) para `simple(...)`. |
| `detailedDurationMs` | `number` | No | `6000` | Duración de autocierre por defecto (ms) para `detailed(...)` no persistentes. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Etiqueta accesible predeterminada del botón de cierre. |
| `sourcePrefix` | `string` | No | `'Source:'` | Prefijo mostrado antes de `source` en `CoDetailedToast`. |

---

### `CoToastService` (`providedIn: 'root'`)

#### `simple(message, variant?, position?, durationMs?, appearance?)`

```ts
simple(
  message: string,
  variant: ToastVariant = 'info',
  position?: ToastPosition,
  durationMs?: number,
  appearance?: ToastAppearance,
): MatSnackBarRef<CoSimpleToast>
```

| Parámetro | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `message` | `string` | — | Texto de la notificación (renderizado dentro de `role="status"`). |
| `variant` | `ToastVariant` | `'info'` | `'info' \| 'success' \| 'warning' \| 'error'`. Define el icono y `--co-toast-accent`. |
| `position` | `ToastPosition` | `CO_TOAST_CONFIG.position` o `{ horizontal: 'end', vertical: 'top' }` | Posición del snackbar en la ventana. |
| `durationMs` | `number` | `CO_TOAST_CONFIG.durationMs` o `5000` | Tiempo de autocierre en milisegundos. |
| `appearance` | `ToastAppearance` | `CO_TOAST_CONFIG.appearance` o `'accent-left'` | Sobrescritura de la apariencia de superficie. |

#### `detailed(config)`

```ts
detailed(config: ToastServiceDetail): MatSnackBarRef<CoDetailedToast>
```

| Campo de `ToastServiceDetail` | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | Sí | — | Encabezado en negrita del toast. |
| `message` | `string` | Sí | — | Cuerpo de la notificación. |
| `source` | `string` | No | `undefined` | Etiqueta del módulo, servicio o proceso de origen. |
| `variant` | `ToastVariant` | No | `'info'` | Variante semántica que controla el icono y color de acento. |
| `appearance` | `ToastAppearance` | No | `CO_TOAST_CONFIG.appearance` o `'accent-left'` | Sobrescritura de apariencia. |
| `position` | `ToastPosition` | No | `CO_TOAST_CONFIG.position` o `{ horizontal: 'end', vertical: 'top' }` | Posición del snackbar. |
| `expandable` | `boolean` | No | `true` | Muestra el botón para expandir/contraer (`expand_less` / `expand_more`). Inicia expandido. |
| `actions` | `readonly ToastAction[]` | No | `undefined` | Botones de acción (`{ label: string; callback: () => void }`). **Limitado a un máximo de 5 elementos** (`actions?.slice(0, 5)`). |
| `persistent` | `boolean` | No | `false` | Cuando es `true`, fija `duration: undefined` hasta que el usuario cierre o pulse una acción. |

Ambos métodos pasan `panelClass: ['co-toast-panel-reset']` a `MatSnackBar.openFromComponent`.

---

### `CoSimpleToast` y `CoDetailedToast`

#### Metadatos de componentes

| Componente | Selector | Standalone | Detección de cambios | Host Directives | `ng-content` | Propiedades públicas |
| --- | --- | --- | --- | --- | --- | --- |
| `CoSimpleToast` | `co-simple-toast` | `true` | Default | `CoColorDirective` (`[color]`) | Ninguno | `data: SimpleToastData`, `snackBarRef: MatSnackBarRef<CoSimpleToast>` |
| `CoDetailedToast` | `co-detailed-toast` | `true` | Default | `CoColorDirective` (`[color]`) | Ninguno | `data: DetailedToastData`, `snackBarRef: MatSnackBarRef<CoDetailedToast>` |

Al pulsar un botón de acción en `CoDetailedToast`, se ejecuta `action.callback()` y se cierra inmediatamente el toast con `this.snackBarRef.dismiss()`.

#### Mapa variante → icono y acento

| `ToastVariant` | `MaterialIcon` | Token `--co-toast-accent` por defecto |
| --- | --- | --- |
| `'info'` | `'info'` | `var(--co-status-info, #1652cc)` |
| `'success'` | `'check_circle'` | `var(--co-status-success, #15803d)` |
| `'warning'` | `'warning'` | `var(--co-status-warning, #b45309)` |
| `'error'` | `'error'` | `var(--co-status-error, #c91d26)` |

#### Apariencias (`ToastAppearance`)

| Valor | Comportamiento visual |
| --- | --- |
| `'accent-left'` | Superficie neutra con franja izquierda de color (`--co-toast-border-left-width`, por defecto `4px`). |
| `'soft'` | Fondo tintado (`13%` de mezcla con el acento) y borde sutil (`30%`). |
| `'minimal'` | Tarjeta neutra con borde sutil; el acento semántico se limita al icono inicial. |
| `'solid'` | Fondo sólido del color de acento con texto y botones adaptativos mediante `light-dark(#ffffff, #141413)`. |

#### `SimpleToastData` (`MAT_SNACK_BAR_DATA`)

| Propiedad | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `message` | `string` | Sí | — | Texto del mensaje. |
| `variant` | `ToastVariant` | Sí | — | Variante semántica. |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Apariencia de superficie. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Etiqueta accesible del botón de cierre. |

#### `DetailedToastData` (`MAT_SNACK_BAR_DATA`)

| Propiedad | Tipo | Requerido | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `string` | Sí | — | Título principal en negrita. |
| `message` | `string` | Sí | — | Cuerpo mostrado cuando está expandido (o cuando `expandable` es `false`). |
| `source` | `string` | No | `undefined` | Etiqueta de origen opcional. |
| `variant` | `ToastVariant` | Sí | — | Variante semántica. |
| `appearance` | `ToastAppearance` | No | `'accent-left'` | Apariencia de superficie. |
| `expandable` | `boolean` | Sí | — | Controla la visibilidad del botón de contraer/expandir. |
| `actions` | `readonly ToastAction[]` | No | `undefined` | Botones de acción rápida. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Etiqueta accesible del botón de cierre. |
| `sourcePrefix` | `string` | No | `'Source:'` | Prefijo mostrado antes de `source`. |

---

### Propiedades CSS personalizadas (`--co-*`)

| Token | Por defecto (`tokens.css` / respaldo) | Propósito |
| --- | --- | --- |
| `--co-toast-accent` | Derivado de `--co-status-*` según variante | Color de acento del icono, borde izquierdo, tinte suave y fondo sólido. |
| `--co-toast-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de la tarjeta del toast. |
| `--co-toast-border` | `var(--co-border-subtle, #deded9)` | Color del borde exterior. |
| `--co-toast-border-left-width` | `4px` | Grosor de la franja izquierda en `'accent-left'`. |
| `--co-toast-text` | `var(--co-text-primary, #1d1d1b)` | Color del mensaje principal y título. |
| `--co-toast-muted` | `var(--co-text-secondary, #4a4a46)` | Color del texto del cuerpo en `CoDetailedToast`. |
| `--co-toast-helper` | `var(--co-text-helper, #61615c)` | Color del texto de origen en `CoDetailedToast`. |
| `--co-toast-radius` | `var(--co-radius-md, 6px)` | Radio exterior de las esquinas. |
| `--co-toast-shadow` | `var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.14))` | Sombra de elevación. |
| `--co-toast-min-width` | `260px` | Ancho mínimo de `CoSimpleToast`. |
| `--co-toast-max-width` | `440px` (respaldo de `CoDetailedToast`: `460px`) | Ancho máximo de la tarjeta. |
| `--co-toast-padding` | `0.625rem 0.75rem 0.625rem 1rem` | Relleno interno de `CoSimpleToast`. |
| `--co-toast-font` | `var(--co-font-sans, system-ui, sans-serif)` | Tipografía del toast. |

---

## Ejemplos

### 1. Configuración global con `provideCoToast`

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoToast } from '@co-company/angular/components/toast';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoToast({
      appearance: 'soft',
      position: { horizontal: 'end', vertical: 'bottom' },
      durationMs: 4000,
      detailedDurationMs: 8000,
      closeAriaLabel: 'Cerrar notificación',
      sourcePrefix: 'Origen:',
    }),
  ],
};
```

### 2. Notificaciones simples con distintas variantes y apariencias

```ts
import { Component, inject } from '@angular/core';
import { CoToastService } from '@co-company/angular/components/toast';

@Component({
  selector: 'app-save-toolbar',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.5rem;">
      <button type="button" (click)="notifySaved()">Guardar</button>
      <button type="button" (click)="notifyWarning()">Advertir</button>
    </div>
  `,
})
export class SaveToolbarComponent {
  private readonly toast = inject(CoToastService);

  notifySaved(): void {
    this.toast.simple(
      'Configuración guardada correctamente.',
      'success',
      { horizontal: 'end', vertical: 'top' },
      3500,
      'solid',
    );
  }

  notifyWarning(): void {
    this.toast.simple(
      'El límite de solicitudes de la API supera el 85%.',
      'warning',
      undefined,
      5000,
      'accent-left',
    );
  }
}
```

### 3. Toast detallado persistente con acciones y hora `Temporal`

```ts
import { Component, inject } from '@angular/core';
import { CoToastService } from '@co-company/angular/components/toast';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  template: `<button type="button" (click)="simulateFailure()">Simular error de sincronización</button>`,
})
export class SyncStatusComponent {
  private readonly toast = inject(CoToastService);

  simulateFailure(): void {
    const time = Temporal.Now.plainTimeISO().toString({ smallestUnit: 'second' });

    const ref = this.toast.detailed({
      title: 'Falló la sincronización del catálogo',
      message: `No se pudo contactar el endpoint de inventario a las ${time}.`,
      source: 'CatalogSyncService',
      variant: 'error',
      appearance: 'soft',
      expandable: true,
      persistent: true, // Permanece abierto hasta cerrarse o ejecutar una acción
      position: { horizontal: 'end', vertical: 'bottom' },
      actions: [
        { label: 'Reintentar ahora', callback: () => this.retrySync() },
        { label: 'Ver registros', callback: () => console.info('Abriendo registros…') },
      ],
    });

    ref.afterDismissed().subscribe(() => {
      console.info('Toast de error cerrado.');
    });
  }

  private retrySync(): void {
    this.toast.simple('Reintento encolado.', 'info', undefined, 3000, 'minimal');
  }
}
```

### 4. Integración con `CO_CLIPBOARD_NOTIFIER`

Conecta `CoToastService` en `provideCoAngular` para que `<co-copy-button>` muestre automáticamente confirmaciones y errores de copiado como toasts:

```ts
import { inject } from '@angular/core';
import { CO_CLIPBOARD_NOTIFIER } from '@co-company/angular';
import { CoToastService } from '@co-company/angular/components/toast';

export const clipboardToastProvider = {
  provide: CO_CLIPBOARD_NOTIFIER,
  useFactory: () => {
    const toast = inject(CoToastService);
    return {
      notify: (message: string, variant: 'info' | 'success' | 'warning' | 'error') => {
        toast.simple(message, variant, undefined, 2500);
      },
    };
  },
};
```

### Notas de tema claro/oscuro
- La apariencia `'solid'` emplea CSS `light-dark(#ffffff, #141413)` y `color-mix(...)` para mantener buen contraste en ambos temas.
- Asegúrate de cargar `@co-company/angular/styles/tokens.css` para que `.co-toast-panel-reset` elimine el fondo, sombra y relleno predeterminados de Angular Material.
- Angular Material muestra un único snackbar a la vez por contenedor `MatSnackBar`; abrir un nuevo toast reemplaza al visible actualmente.
