# `@co-company/angular/components/toast`

Sistema de notificaciones toast standalone construido sobre `MatSnackBar` de Angular Material con dos estilos visuales (`CoSimpleToast` y `CoDetailedToast`), variantes semánticas (`info`, `success`, `warning`, `error`), soporte para notificaciones expandibles, etiqueta de origen y botones de acción rápida mediante `CoToastService`.

```ts
import {
  CoToastService,
  CoSimpleToast,
  CoDetailedToast,
} from '@co-company/angular/components/toast';
```

> Los tipos `ToastVariant`, `ToastPosition`, `ToastAction`, `SimpleToastData`, `DetailedToastData` y `ToastServiceDetail` se exportan desde la raíz `@co-company/angular`.
> Asegúrate de incluir `@co-company/angular/styles/tokens.css` para que la clase `.co-toast-panel-reset` elimine el fondo y relleno predeterminados del contenedor MDC Snackbar.

---

## 1. `CoToastService`

- **Tipo:** Servicio injectable (`@Injectable({ providedIn: 'root' })`)
- **Importación:** `@co-company/angular/components/toast`

### Métodos públicos

| Método | Firma | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `simple(...)` | `(message: string, variant?: ToastVariant, position?: ToastPosition, durationMs?: number) => MatSnackBarRef<CoSimpleToast>` | `variant = 'info'`, `position = { horizontal: 'end', vertical: 'top' }`, `durationMs = 5000` | Abre una notificación compacta de una línea con icono de variante y botón de cierre. |
| `detailed(config)` | `(config: ToastServiceDetail) => MatSnackBarRef<CoDetailedToast>` | `variant = 'info'`, `expandable = true`, `position = { horizontal: 'end', vertical: 'top' }`, `persistent = false` (6000 ms) | Abre una notificación detallada con título, cuerpo colapsable, origen opcional y hasta 5 botones de acción. |

### Opciones de `ToastServiceDetail`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | *(requerido)* | Encabezado principal en negrita del toast. |
| `message` | `string` | *(requerido)* | Descripción o detalle de la notificación. |
| `source` | `string` | `undefined` | Nombre del módulo, servicio o proceso que originó la notificación. |
| `variant` | `ToastVariant` (`'info' \| 'success' \| 'warning' \| 'error'`) | `'info'` | Define el icono (`info`, `check_circle`, `warning`, `error`) y el color del borde izquierdo. |
| `position` | `ToastPosition` (`{ horizontal, vertical }`) | `{ horizontal: 'end', vertical: 'top' }` | Posición del snackbar en la ventana. |
| `expandable` | `boolean` | `true` | Muestra un botón para contraer/expandir el cuerpo del mensaje, el origen y las acciones. |
| `actions` | `readonly ToastAction[]` | `undefined` | Hasta 5 botones (`{ label: string; callback: () => void }`). Al pulsar uno, ejecuta el callback y cierra el toast. |
| `persistent` | `boolean` | `false` | Cuando es `true`, desactiva el autocierre (`duration: undefined`) hasta que el usuario cierre o pulse una acción. |

---

## 2. `CoSimpleToast`

- **Selector:** `co-simple-toast`
- **Importación:** `@co-company/angular/components/toast`
- **Datos (`MAT_SNACK_BAR_DATA`):** `SimpleToastData`

| Propiedad de `SimpleToastData` | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `message` | `string` | *(requerido)* | Texto de la notificación (renderizado dentro de `role="status"`). |
| `variant` | `ToastVariant` | *(requerido)* | Variante visual e icono asociado. |
| `closeAriaLabel` | `string` | `'Close notification'` | Etiqueta accesible del botón de cierre. |

---

## 3. `CoDetailedToast`

- **Selector:** `co-detailed-toast`
- **Importación:** `@co-company/angular/components/toast`
- **Datos (`MAT_SNACK_BAR_DATA`):** `DetailedToastData`

| Propiedad de `DetailedToastData` | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | *(requerido)* | Título mostrado en la barra superior del toast. |
| `message` | `string` | *(requerido)* | Cuerpo detallado de la notificación. |
| `variant` | `ToastVariant` | *(requerido)* | Variante semántica del borde izquierdo e icono. |
| `expandable` | `boolean` | *(requerido)* | Habilita el botón `expand_less` / `expand_more`. Inicia expandido (`expanded = true`). |
| `source` | `string` | `undefined` | Etiqueta de fuente/origen mostrada en texto auxiliar. |
| `sourcePrefix` | `string` | `'Source:'` | Prefijo mostrado antes de `source`. |
| `actions` | `readonly ToastAction[]` | `undefined` | Acciones interactivas en la parte inferior del toast. |
| `closeAriaLabel` | `string` | `'Close notification'` | Etiqueta accesible del botón de cierre. |

---

## Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-1` | Color CSS | `#ffffff` | Fondo de la tarjeta del toast. |
| `--co-border-subtle` | Color CSS | `#e2e6ea` | Borde exterior de la notificación. |
| `--co-shadow-md` | Sombra CSS | `0 8px 24px rgba(0, 0, 0, 0.14)` | Sombra flotante del toast. |
| `--co-status-info` | Color CSS | `#0284c7` | Borde izquierdo de variante `'info'`. |
| `--co-status-success` | Color CSS | `#15803d` | Borde izquierdo de variante `'success'`. |
| `--co-status-warning` | Color CSS | `#b45309` | Borde izquierdo de variante `'warning'`. |
| `--co-status-error` | Color CSS | `#dc2626` | Borde izquierdo de variante `'error'`. |
| `--co-text-primary` / `--co-text-secondary` / `--co-text-helper` | Color CSS | `#1d1d1b` / `#4a525a` / `#6b7280` | Colores del título, mensaje y texto de origen. |

---

## Ejemplo práctico completo

```ts
import { Component, inject } from '@angular/core';
import { CoToastService } from '@co-company/angular/components/toast';

@Component({
  selector: 'app-toast-demo',
  standalone: true,
  template: `
    <div style="display: flex; gap: 0.75rem;">
      <button type="button" (click)="notifySaved()">Toast simple</button>
      <button type="button" (click)="notifySyncError()">Toast detallado</button>
    </div>
  `,
})
export class ToastDemoComponent {
  private readonly toast = inject(CoToastService);

  notifySaved(): void {
    // Notificación breve en la esquina superior derecha durante 4 segundos
    this.toast.simple(
      'Cambios guardados correctamente.',
      'success',
      { horizontal: 'end', vertical: 'top' },
      4000,
    );
  }

  notifySyncError(): void {
    const timestamp = Temporal.Now.plainTimeISO().toString({ smallestUnit: 'second' });

    // Notificación persistente con botón de reintento y origen
    this.toast.detailed({
      title: 'Error de sincronización',
      message: `No se pudo sincronizar el catálogo a las ${timestamp}.`,
      source: 'CatalogSyncService',
      variant: 'error',
      expandable: true,
      persistent: true,
      position: { horizontal: 'end', vertical: 'bottom' },
      actions: [
        {
          label: 'Reintentar ahora',
          callback: () => console.info('Reintentando sincronización…'),
        },
        {
          label: 'Ver registros',
          callback: () => console.info('Abriendo registros…'),
        },
      ],
    });
  }
}
```
