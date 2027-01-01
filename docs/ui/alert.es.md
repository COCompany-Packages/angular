> **Idioma:** [English](./alert.md) | **Español** · [README del paquete](../../README.es.md)

# Alerta (`CoAlert`)

```ts
import {
  CoAlert,
  type CoAlertMode,
  type CoAlertVariant,
} from '@co-company/angular/components/ui';
```

`CoAlert` (`<co-alert>`) es un componente semántico de alerta o banner en línea que ofrece dos modos—`simple` (una sola línea compacta) y `detailed` (título, descripción, detalles plegables con animación suave, botones de acción primario/secundario, contenido proyectado y botón de cierre)—en seis variantes visuales (`info`, `success`, `warning`, `error`, `neutral`, `accent`).

### Cuándo usarlo
- Retroalimentación en línea dentro de páginas o formularios que debe permanecer visible hasta que el usuario la resuelva o descarte (a diferencia de las notificaciones efímeras de `CoToastService`).
- Banners con acciones como advertencias de cuota, avisos de mantenimiento programado o diagnósticos de error de despliegue con detalles técnicos plegables.
- Diseños responsivos donde la alerta vive dentro de una tarjeta o columna estrecha (`@container co-alert` adapta el espaciado y la alineación de botones automáticamente).

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoAlert` | `class` (Componente) | `@co-company/angular/components/ui` | Componente de alerta/banner semántico con selector `co-alert`. |
| `CoAlertVariant` | `type` | `@co-company/angular/components/ui` | `'info' \| 'success' \| 'warning' \| 'error' \| 'neutral' \| 'accent'` |
| `CoAlertMode` | `type` | `@co-company/angular/components/ui` | `'simple' \| 'detailed'` |

### Metadatos de `CoAlert`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-alert` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Host Bindings | `'[attr.title]': 'null'` (evita que el input `title` genere un tooltip nativo del navegador) |
| Importaciones internas | `CoButton`, `CoIcon` |
| Tokens DI / Proveedores | Ninguno |

### Inputs, modelo y outputs de `CoAlert`

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoAlertVariant` | `'info'` | Estilo visual semántico, icono por defecto y rol ARIA. |
| `mode` | `input()` | `CoAlertMode` | `'detailed'` | `'simple'` usa espaciado compacto y oculta `title` y `details`; `'detailed'` muestra título, cuerpo y `details` plegable. |
| `title` | `input()` | `string` | `''` | Encabezado en negrita opcional renderizado solo cuando `mode === 'detailed'`. |
| `message` | `input()` | `string` | `''` | Párrafo de mensaje principal renderizado en ambos modos si no está vacío. |
| `details` | `input()` | `string` | `''` | Bloque opcional de detalles técnicos desplegable, solo en `mode === 'detailed'`. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Sobrescribe el icono por defecto de la variante. |
| `actionLabel` | `input()` | `string` | `''` | Texto del botón primario sólido con forma `pill`. Se oculta si está vacío. |
| `secondaryActionLabel` | `input()` | `string` | `''` | Texto del botón secundario `outline` con forma `pill`. Se oculta si está vacío. |
| `dismissible` | `input()` | `boolean` | `false` | Muestra el botón de cierre (`co-alert-close`). |
| `dismissed` | `model()` | `boolean` | `false` | Bandera de visibilidad bidireccional (`[(dismissed)]`). Cuando es `true`, la alerta no renderiza contenido. |
| `showDetailsLabel` | `input()` | `string` | `'Show details'` | Etiqueta del botón desplegable cuando `details` está contraído. |
| `hideDetailsLabel` | `input()` | `string` | `'Hide details'` | Etiqueta del botón desplegable cuando `details` está expandido. |
| `closeAriaLabel` | `input()` | `string` | `'Dismiss alert'` | Etiqueta accesible del botón de cierre. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS personalizado que sobrescribe acento, fondo (mezcla `15%`) y borde (mezcla `28%`). **Se ignora intencionalmente cuando `variant === 'error'`** para preservar el color semántico de error. |
| `actionClick` | `output()` | `OutputEmitterRef<void>` | — | Se emite al hacer clic en el botón de acción primario. |
| `secondaryActionClick` | `output()` | `OutputEmitterRef<void>` | — | Se emite al hacer clic en el botón de acción secundario. |
| `closed` | `output()` | `OutputEmitterRef<void>` | — | Se emite después de que el botón de cierre establezca `dismissed` en `true`. |

### Ranuras `ng-content` proyectadas

| Selector de ranura | Ubicación | Propósito |
| --- | --- | --- |
| Por defecto (`<ng-content />`) | Dentro de `.co-alert-content`, justo después de `message` y antes del desplegable `details`. | Contenido enriquecido, enlaces o insignias dentro del cuerpo de la alerta. |
| `[coAlertActions]` | Dentro de `.co-alert-actions`, después de los botones integrados y antes del botón de cierre. | Acciones personalizadas (p. ej., `<co-copy-button>`, `<co-menu>` o enlaces). |

### Valores por defecto por variante

| Variante | `MaterialIcon` por defecto | Rol ARIA | Token base de acento |
| --- | --- | --- | --- |
| `'info'` | `'info'` | `'status'` | `--co-status-info` (`#1652cc`) |
| `'success'` | `'check_circle'` | `'status'` | `--co-status-success` (`#15803d`) |
| `'warning'` | `'warning'` | `'alert'` | `--co-status-warning` (`#b45309`) |
| `'error'` | `'error'` | `'alert'` | `--co-status-error` (`#c91d26`) |
| `'neutral'` | `'notifications'` | `'status'` | `--co-text-secondary` (`#4a4a46`) |
| `'accent'` | `'auto_awesome'` | `'status'` | `--co-accent` (`#1652cc`) |

### Container Queries responsivas y animación
- `:host` declara `container-type: inline-size; container-name: co-alert;`.
- Con `max-width: 640px`, las acciones bajan debajo del contenido alineadas con el mensaje y el botón de cierre se fija en la esquina superior derecha (`top: 0.55rem; right: 0.55rem`).
- Con `max-width: 420px`, el relleno izquierdo de las acciones se restablece a `0`.
- La animación de entrada (`co-alert-in`, `240ms`), la transición del bloque de detalles (`240ms`) y la rotación del chevron (`220ms`) se desactivan bajo `@media (prefers-reduced-motion: reduce)`.

### Propiedades CSS personalizadas

| Token | Respaldo | Propósito |
| --- | --- | --- |
| `--co-alert-radius` | `var(--co-radius-lg, 10px)` | Radio de borde exterior. |
| `--co-alert-border` | `transparent` (cada variante define color mezclado) | Color de borde exterior. |
| `--co-alert-bg` | `var(--co-status-info-bg, #e8effc)` | Color de fondo de la alerta. |
| `--co-alert-text` | `var(--co-text-primary, #1d1d1b)` | Color del título y del mensaje en modo `simple`. |
| `--co-alert-muted` | `var(--co-text-secondary, #4a4a46)` | Color del mensaje en modo `detailed` y del texto de detalles. |
| `--co-alert-accent` | `var(--co-accent, #1652cc)` | Color del icono, enlace desplegable, botón de cierre y acento de botones. |
| `--co-alert-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica de la alerta. |

---

## Ejemplos

### 1. Banner simple básico y alerta detallada

```html
<!-- Banner compacto de una sola línea -->
<co-alert
  variant="success"
  mode="simple"
  message="Los cambios de tu perfil se guardaron."
  [dismissible]="true"
/>

<!-- Advertencia detallada con etiquetas localizadas -->
<co-alert
  variant="warning"
  mode="detailed"
  title="Ventana de mantenimiento programada"
  [message]="maintenanceSummary()"
  [details]="maintenanceDetails()"
  showDetailsLabel="Ver impacto"
  hideDetailsLabel="Ocultar impacto"
  actionLabel="Suscribirse"
  secondaryActionLabel="Descartar"
  (actionClick)="subscribeToStatus()"
  (secondaryActionClick)="snoozeNotice()"
/>
```

### 2. Manejo de errores con diagnósticos plegables y marca `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAlert, CoButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-sync-status',
  standalone: true,
  imports: [CoAlert, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-alert
      variant="error"
      mode="detailed"
      title="Falló la entrega del webhook"
      message="Tres intentos consecutivos agotaron el tiempo de espera en el endpoint configurado."
      [details]="diagnosticLog()"
      [dismissible]="true"
      [(dismissed)]="alertDismissed"
      actionLabel="Reintentar ahora"
      secondaryActionLabel="Abrir registros"
      showDetailsLabel="Mostrar detalles"
      hideDetailsLabel="Ocultar detalles"
      closeAriaLabel="Cerrar alerta"
      (actionClick)="retryDelivery()"
      (secondaryActionClick)="openLogs()"
      (closed)="onAlertClosed()"
    >
      <small>Último intento registrado en {{ lastAttemptIso() }}</small>
      <co-button coAlertActions variant="ghost" size="sm" icon="content_copy" (clicked)="copyTraceId()">
        Copiar ID
      </co-button>
    </co-alert>

    @if (alertDismissed()) {
      <co-button variant="outline" size="sm" (clicked)="alertDismissed.set(false)">
        Restaurar alerta
      </co-button>
    }
  `,
})
export class SyncStatusComponent {
  readonly alertDismissed = signal(false);
  readonly lastAttemptIso = signal(Temporal.Now.instant().toString());
  readonly diagnosticLog = signal(
    `POST /hooks/events -> HTTP 504 Gateway Timeout (trace=tr_98a2f) en ${this.lastAttemptIso()}`,
  );

  retryDelivery(): void {
    this.lastAttemptIso.set(Temporal.Now.instant().toString());
  }

  openLogs(): void {
    // Navegar a la vista de registros
  }

  copyTraceId(): void {
    // Copiar tr_98a2f mediante CoClipboardService
  }

  onAlertClosed(): void {
    // Persistir estado descartado
  }
}
```

### 3. Tematización con `[color]` y protección semántica en errores

```html
<!-- El acento violeta aplica a las variantes info/success/warning/neutral/accent -->
<co-alert
  variant="accent"
  mode="detailed"
  title="Nuevo resumen generado con IA"
  message="Revisa el borrador ejecutivo antes de compartirlo."
  color="#7c3aed"
  actionLabel="Vista previa"
/>

<!-- La variante error ignora [color] intencionalmente para mantener el contraste semántico -->
<co-alert
  variant="error"
  mode="simple"
  message="Clave API inválida. Rota las credenciales de inmediato."
  color="#7c3aed"
/>
```

### Notas de SSR y Zoneless
- **Compatible con SSR:** No usa APIs globales del navegador (`window`, `document`). Las container queries, animaciones y roles ARIA son HTML/CSS puros.
- **Listo para Zoneless:** Basado en Angular Signals (`input`, `model`, `output`, `computed`, `signal`) con `ChangeDetectionStrategy.OnPush`.
- **Comportamiento de `details` en el DOM:** Cuando está contraído, el párrafo de detalles se omite con `@if (detailsExpanded())` mientras la grilla anima suavemente, manteniendo sincronizado `[attr.aria-hidden]="!detailsExpanded()"`.
