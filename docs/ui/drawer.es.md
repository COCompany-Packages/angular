> **Idioma:** [English](./drawer.md) | **Español** · [README del paquete](../../README.es.md)

# CoDrawer (`co-drawer`)

```ts
import { CoDrawer, type CoDrawerPosition } from '@co-company/angular/components/ui';
```

## Descripción general

`CoDrawer` es un panel lateral deslizable y accesible (`role="dialog"`, `aria-modal="true"`) que aparece desde el borde derecho o izquierdo sobre un fondo difuminado. Incluye transiciones fluidas de entrada/salida (temporizador de salida de `230ms`, respetando `prefers-reduced-motion`), opciones para cerrar con `Escape` o clic en el fondo, bloqueo automático de scroll en `document.body` mientras está abierto, tres slots de proyección (encabezado, cuerpo con scroll y pie que se oculta automáticamente si está vacío) y personalización completa mediante propiedades CSS `--co-drawer-*` y `CoColorDirective` (`[color]`).

### Cuándo usarlo

- Inspeccionar o editar el detalle de un registro sin abandonar una tabla o listado.
- Paneles secundarios de filtros, carritos de compra o configuración contextual.
- Menús de navegación deslizables desde la izquierda (`position="left"`).

---

## Referencia de API

### Tipos exportados

| Tipo | Definición | Descripción |
| --- | --- | --- |
| `CoDrawerPosition` | `'right' \| 'left'` | Borde desde el que se desliza el panel. |

### Metadatos del componente (`CoDrawer`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-drawer` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (input expuesto: `color`) |
| Enlaces de host | `[attr.title]="null"` |
| Imports | `CoIcon` |
| Enlace de formulario | No es un control de formulario — controla visibilidad con `[(open)]` y escucha `(closed)` |

### Slots `ng-content` proyectados

| Selector del slot | Ubicación | Notas |
| --- | --- | --- |
| `[coDrawerHeader]` | Dentro de `.co-drawer-headings`, debajo de `title` y `subtitle` | Contenido personalizado opcional en la cabecera (insignias, pestañas o avatares). |
| Por defecto (sin selector) | Dentro de `.co-drawer-body` | Contenido principal desplazable (`overflow-y: auto`). |
| `[coDrawerFooter]` | Dentro de `.co-drawer-footer` | Barra de acciones alineada al final (`justify-content: flex-end`). Se oculta automáticamente vía `:empty` si no se proyecta contenido. |

### Inputs y Model

| Nombre | Tipo de señal | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `open` | `model()` | `boolean` | `false` | Enlace bidireccional de visibilidad (`[(open)]`). Mientras es `true` en el navegador, establece `document.body.style.overflow = 'hidden'`. |
| `title` | `input()` | `string` | `''` | Título renderizado como `<h2>` y usado como `aria-label` del diálogo (fallback: `'Side panel'`). |
| `subtitle` | `input()` | `string` | `''` | Subtítulo descriptivo opcional debajo del título. |
| `position` | `input()` | `CoDrawerPosition` | `'right'` | Borde de anclaje (`'right'` o `'left'`). |
| `width` | `input()` | `string` | `'440px'` | Ancho CSS del panel (limitado por `max-width: 94vw`). |
| `closeOnBackdrop` | `input()` | `boolean` | `true` | Si es `true`, hacer clic en el fondo difuminado llama a `close()`. |
| `closeOnEscape` | `input()` | `boolean` | `true` | Si es `true`, pulsar `Escape` llama a `close()`. |
| `closeAriaLabel` | `input()` | `string` | `'Close panel'` | Atributo accesible `aria-label` del botón cerrar. |
| `color` | Input de `CoColorDirective` | `string \| null` | `null` | Sobrescritura de color aplicada localmente por `CoColorDirective`. |

### Outputs

| Nombre | Tipo de payload | Descripción |
| --- | --- | --- |
| `closed` | `void` | Se emite cuando `close()` pasa el panel de abierto a cerrado (botón cerrar, clic en fondo, `Escape` o llamada programática `drawer.close()`). Cambiar `[(open)]` directamente a `false` desde el padre ejecuta la animación de salida sin emitir `closed`. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `close` | `close(): void` | Sin efecto si `!this.open()`. En caso contrario establece `open` en `false` y emite `closed`. |

### Tokens DI y funciones proveedoras

Ninguno específico para `CoDrawer`. Inyecta `PLATFORM_ID`, `DOCUMENT` y `DestroyRef`.

### Errores lanzados

`CoDrawer` no lanza errores personalizados.

### Propiedades personalizadas CSS

| Token | Fallback | Destino |
| --- | --- | --- |
| `--co-z-drawer` | `1300` | `z-index` de la capa raíz. |
| `--co-drawer-backdrop` | `var(--co-backdrop, rgba(15, 15, 14, 0.52))` | Color de fondo del overlay difuminado. |
| `--co-backdrop` | `rgba(15, 15, 14, 0.52)` | Fallback base de backdrop. |
| `--co-drawer-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo del panel. |
| `--co-surface-layer-1` | `#ffffff` | Fallback de superficie capa 1. |
| `--co-drawer-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto del panel y hover del botón cerrar. |
| `--co-text-primary` | `#1d1d1b` | Fallback de texto primario. |
| `--co-drawer-border` | `var(--co-border-subtle, #deded9)` | Borde lateral del panel, divisor inferior de cabecera y superior de pie. |
| `--co-border-subtle` | `#deded9` | Fallback de borde sutil. |
| `--co-drawer-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28))` | Sombra del panel. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.28)` | Fallback de sombra grande. |
| `--co-drawer-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del panel. |
| `--co-font-sans` | `system-ui, sans-serif` | Fallback de fuente sans-serif. |
| `--co-drawer-muted` | `var(--co-text-secondary, #4a4a46)` | Color del subtítulo y del botón cerrar en reposo. |
| `--co-text-secondary` | `#4a4a46` | Fallback de texto secundario. |
| `--co-surface-layer-2` | `#ecece9` | Fondo en hover del botón cerrar. |
| `--co-space-2` | `0.5rem` | Separación entre botones proyectados en el pie. |
| `--co-space-3` | `0.75rem` | Separación en cabecera y padding vertical del pie. |
| `--co-space-4` | `1rem` | Padding vertical de la cabecera. |
| `--co-space-5` | `1.5rem` | Padding horizontal (cabecera, cuerpo, pie) y padding vertical del cuerpo. |

---

## Ejemplos

### 1. Inicio rápido (slots de cabecera, cuerpo y pie)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Temporal } from '@js-polyfill/temporal';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-order-inspector',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="drawerOpen.set(true)">Inspeccionar pedido</button>

    <co-drawer
      #orderDrawer
      title="Pedido #ORD-4821"
      subtitle="Cliente: Studio Norte"
      width="480px"
      closeAriaLabel="Cerrar panel"
      [(open)]="drawerOpen"
      (closed)="onDrawerClosed()"
    >
      <div coDrawerHeader>
        <small>Actualizado {{ updatedAt.toString() }}</small>
      </div>

      <p>Aquí van las líneas del pedido, seguimiento de envío y resumen de facturación.</p>

      <div coDrawerFooter>
        <button type="button" (click)="orderDrawer.close()">Cerrar</button>
        <button type="button" (click)="markFulfilled(orderDrawer)">Marcar completado</button>
      </div>
    </co-drawer>
  `,
})
export class OrderInspectorComponent {
  readonly drawerOpen = signal(false);
  readonly updatedAt = Temporal.Now.instant();

  markFulfilled(drawer: CoDrawer): void {
    console.info('Pedido marcado como completado');
    drawer.close();
  }

  onDrawerClosed(): void {
    console.info('Panel del pedido cerrado');
  }
}
```

### 2. Panel izquierdo con cierre bloqueado por cambios sin guardar

Usa `position="left"` para paneles de filtros o navegación, o desactiva `[closeOnBackdrop]` / `[closeOnEscape]` mientras existan cambios sin guardar.

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dirty-edit-drawer',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="open.set(true)">Editar configuración</button>

    <co-drawer
      title="Configuración del espacio"
      position="left"
      width="360px"
      [(open)]="open"
      [closeOnBackdrop]="!hasUnsavedChanges()"
      [closeOnEscape]="!hasUnsavedChanges()"
      closeAriaLabel="Cerrar configuración del espacio"
    >
      <p>Los cambios sin guardar impiden cerrar con el fondo o la tecla Escape.</p>
      <label>
        <input
          type="checkbox"
          [checked]="hasUnsavedChanges()"
          (change)="hasUnsavedChanges.set(!hasUnsavedChanges())"
        />
        Simular cambios sin guardar
      </label>
    </co-drawer>
  `,
})
export class DirtyEditDrawerComponent {
  readonly open = signal(false);
  readonly hasUnsavedChanges = signal(false);
}
```

### 3. Modo oscuro y tematización con `[color]`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoDrawer } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dark-drawer',
  standalone: true,
  imports: [CoDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-drawer-theme">
      <co-drawer
        color="#10B981"
        title="Notas de versión"
        subtitle="Diciembre 2026"
        [(open)]="open"
      >
        <p>Tokens personalizados de superficie oscura, borde y fondo difuminado.</p>
      </co-drawer>
    </div>
  `,
  styles: `
    .dark-drawer-theme {
      --co-drawer-bg: #151921;
      --co-drawer-text: #f3f4f6;
      --co-drawer-muted: #9ca3af;
      --co-drawer-border: #2c3442;
      --co-drawer-backdrop: rgba(4, 6, 10, 0.7);
      --co-drawer-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
      --co-surface-layer-2: #242b37;
    }
  `,
})
export class DarkDrawerComponent {
  readonly open = signal(false);
}
```

### 4. Notas de SSR, bloqueo de scroll y Zoneless

- El bloqueo de scroll en `document.body.style.overflow`, los listeners `keydown` y `matchMedia('(prefers-reduced-motion: reduce)')` están protegidos con `isPlatformBrowser`.
- Al destruirse, `CoDrawer` cancela cualquier temporizador pendiente y restaura `document.body.style.overflow = ''` para no dejar la página bloqueada al navegar con el panel abierto.
- La animación deslizante de salida (temporizador de `230ms`, animación CSS de `220ms`) se omite en SSR y cuando `prefers-reduced-motion: reduce` está activo.
