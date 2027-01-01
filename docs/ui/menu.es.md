> **Idioma:** [English](./menu.md) | **Español** · [README del paquete](../../README.es.md)

# `CoMenu`, `CoMenuPanel` y posicionamiento de overlays

```ts
import {
  CoMenu,
  CoMenuPanel,
  type CoMenuAlign,
  type CoMenuItem,
  type CoMenuPosition,
  type CoMenuTriggerVariant,
} from '@co-company/angular/components/ui';
```

`CoMenu` (`co-menu`) es un menú desplegable contextual autónomo utilizable dentro de barras de herramientas, tarjetas, tablas u overlays. Compone `CoMenuPanel` (`co-menu-panel`) — el mismo panel accesible compartido por `CoContextMenu` — para ofrecer submenús anidados, divisores, etiquetas de grupo, elementos peligrosos, atajos de teclado, animaciones suaves de escala y opacidad, disparadores personalizados, tokens CSS `--co-menu-*` y `[color]` por componente.

El posicionamiento relativo al viewport (incluyendo ancestros con `transform` como barras de control de video, cajones laterales y modales) se gestiona internamente mediante `overlay-position.utils.ts`.

---

## Metadatos de los componentes

### `CoMenu`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-menu` |
| Clase | `CoMenu` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoIcon`, `CoMenuPanel` |
| Directivas host | `CoColorDirective` (expone la entrada `[color]`) |
| Contenido proyectado (`ng-content`) | `[coMenuTrigger]` (debe incluir también `#coMenuTrigger` — ver nota abajo) |
| Métodos públicos | `open(): void`, `close(): void` |
| Tipos referenciados | `MaterialIcon` (desde `@co-company/angular`) |
| Archivo fuente | [`menu.component.ts`](../../components/ui/menu.component.ts) |

### `CoMenuPanel`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-menu-panel` |
| Clase | `CoMenuPanel` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoBadge`, `CoIcon` |
| Directivas host | `CoColorDirective` (expone la entrada `[color]`) |
| Contenido proyectado (`ng-content`) | Ninguno |
| Métodos públicos | `focusFirst(): void` |
| Tipos referenciados | `MaterialIcon` (desde `@co-company/angular`) |
| Archivo fuente | [`menu-panel.component.ts`](../../components/ui/menu-panel.component.ts) |

> **Requisito importante para disparadores personalizados:** `CoMenu` proyecta el contenido mediante `<ng-content select="[coMenuTrigger]" />`, pero detecta si hay un disparador personalizado con `contentChild<ElementRef>('coMenuTrigger')`. Por ello, el elemento disparador personalizado **debe incluir ambos**: el atributo `coMenuTrigger` y la referencia de plantilla `#coMenuTrigger`:
> ```html
> <co-menu [items]="items">
>   <button #coMenuTrigger coMenuTrigger type="button">Opciones</button>
> </co-menu>
> ```
> Si omites `#coMenuTrigger`, el botón disparador por defecto también se renderizará junto al elemento proyectado.

---

## Referencia de API

### Entradas de `CoMenu`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly CoMenuItem[]` | **Requerida** | Elementos del menú pasados a `CoMenuPanel`. Las entradas con `hidden: true` se filtran. |
| `triggerIcon` | `MaterialIcon` | `'more_vert'` | Icono de Material mostrado en el botón disparador integrado. |
| `triggerLabel` | `string` | `''` | Etiqueta opcional dentro del disparador integrado. Cuando se define, aparece un icono `expand_more` giratorio y la variante `icon` cambia automáticamente al estilo outline. |
| `triggerVariant` | `CoMenuTriggerVariant` | `'icon'` | Estilo visual del disparador integrado: `'icon'`, `'outline'`, `'ghost'` o `'solid'`. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Altura y relleno del disparador integrado (`32px`, `38px`, `44px`) cuando no se renderiza como botón circular de `34px × 34px`. |
| `triggerAriaLabel` | `string` | `'Open menu'` | `aria-label` de respaldo para el disparador y el `role="menu"` interno cuando `triggerLabel` está vacío. |
| `align` | `CoMenuAlign` | `'end'` | Alineación horizontal respecto al disparador (`'start'` o `'end'`). Cuando es `'end'`, también activa `submenuFlipLeft` en `CoMenuPanel`. |
| `position` | `CoMenuPosition` | `'below'` | Ubicación vertical preferida (`'below'` o `'above'`). Se invierte automáticamente al lado opuesto si no hay espacio suficiente en el viewport. |
| `minWidth` | `string` | `'196px'` | `min-width` CSS aplicado al panel flotante. |
| `disabled` | `boolean` | `false` | Deshabilita el disparador integrado e impide ejecutar `open()`. |
| `closeOnSelect` | `boolean` | `true` | Cierra el menú automáticamente tras seleccionar un elemento hoja. |
| `color` | `string \| null` | `null` | Heredada de `CoColorDirective`. El color resuelto también se reenvía al `<co-menu-panel>` principal. |

### Salidas de `CoMenu`

| Salida | Tipo de carga | Descripción |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Se emite al activar un elemento hoja no deshabilitado (después de ejecutar `item.action?.()`). |
| `openedChange` | `boolean` | Se emite con `true` cuando `open()` abre el menú y `false` cuando `close()` inicia el cierre. |

### Métodos públicos de `CoMenu`

| Método | Firma | Descripción |
| --- | --- | --- |
| `open` | `open(): void` | No hace nada si está deshabilitado o ya abierto. Cancela el temporizador de cierre pendiente, calcula coordenadas del viewport o bloque contenedor, monta el panel y emite `openedChange(true)`. |
| `close` | `close(): void` | Inicia la animación de salida de 130 ms (desmonta tras 135 ms), establece `isOpen` en `false` y emite `openedChange(false)`. |

### Entradas de `CoMenuPanel`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly CoMenuItem[]` | **Requerida** | Elementos renderizados dentro de `role="menu"`. Se excluyen aquellos con `hidden: true`. |
| `ariaLabel` | `string` | `'Menu'` | Etiqueta accesible asignada a `[attr.aria-label]` en el contenedor `role="menu"`. |
| `preserveFocus` | `boolean` | `false` | Cuando es `true`, ejecuta `event.preventDefault()` en `mousedown` para conservar la selección de texto o el foco de un input (usado por menús contextuales). |
| `submenuFlipLeft` | `boolean` | `false` | Abre los submenús anidados hacia la izquierda del elemento padre en lugar de hacia la derecha. |
| `color` | `string \| null` | `null` | Heredada de `CoColorDirective`. Los submenús anidados heredan en cascada las propiedades CSS del host ancestro. |

### Salidas de `CoMenuPanel`

| Salida | Tipo de carga | Descripción |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Se emite al hacer clic en un elemento hoja no deshabilitado (o de un submenú). |
| `requestClose` | `void` | Se emite al pulsar `ArrowLeft` o `Escape` dentro del panel (los submenús interceptan el evento para cerrarse y devolver el foco al elemento padre). |

### Métodos públicos de `CoMenuPanel`

| Método | Firma | Descripción |
| --- | --- | --- |
| `focusFirst` | `focusFirst(): void` | Enfoca el primer botón `menuitem` no deshabilitado dentro del panel. |

### Interfaz `CoMenuItem`

Reexportada tanto desde `menu-panel.component.ts` como desde `menu.component.ts`:

| Propiedad | Tipo | Opcional | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | Sí | Identificador estable usado en `@for` (`item.id ?? item.label + '-' + $index`). |
| `label` | `string` | No | Texto principal del elemento. |
| `icon` | `MaterialIcon` | Sí | Icono inicial opcional renderizado con `<co-icon size="1.1rem">`. |
| `shortcut` | `string` | Sí | Insignia de atajo de teclado (se oculta automáticamente si el elemento tiene `children` visibles). |
| `description` | `string` | Sí | Texto secundario `<small>` opcional debajo de `label`. |
| `disabled` | `boolean` | Sí | Deshabilita el botón, reduce la opacidad a `0.45` e ignora clics/selección. |
| `hidden` | `boolean` | Sí | Excluye el elemento de `visibleItems()` y del cálculo de submenús. |
| `danger` | `boolean` | Sí | Estiliza texto, icono y fondo hover con colores destructivos/error. |
| `dividerBefore` | `boolean` | Sí | Muestra un `<div role="separator">` encima del elemento cuando `idx > 0`. |
| `groupLabel` | `string` | Sí | Muestra un encabezado en mayúsculas (`role="presentation"`) encima del elemento. |
| `children` | `readonly CoMenuItem[]` | Sí | Submenú anidado. Se abre con hover, clic o `ArrowRight`; se cierra al salir el puntero o con `ArrowLeft` / `Escape`. |
| `action` | `() => void` | Sí | Callback opcional invocado automáticamente por `CoMenu` (antes de `itemSelect.emit(item)`). Nota: `CoMenuPanel` usado de forma independiente solo emite `itemSelect` y **no** ejecuta `item.action`. |

### Tipos de unión exportados

```ts
export type CoMenuAlign = 'start' | 'end';
export type CoMenuPosition = 'below' | 'above';
export type CoMenuTriggerVariant = 'icon' | 'outline' | 'ghost' | 'solid';
```

### Utilidades internas de posicionamiento (`overlay-position.utils.ts`)

> Estos símbolos residen en [`overlay-position.utils.ts`](../../components/ui/overlay-position.utils.ts) y son **internos** (no se reexportan desde `@co-company/angular/components/ui`).

| Símbolo | Firma / Forma | Descripción |
| --- | --- | --- |
| `FixedContainingBlockBox` | `{ readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }` | Coordenadas del border-box interior de un elemento que crea un bloque contenedor `position: fixed`. |
| `findFixedContainingBlock` | `(el: HTMLElement) => HTMLElement \| null` | Recorre los ancestros (antes de `document.body`/`document.documentElement`) buscando `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change` (`transform\|perspective\|filter\|backdrop-filter`) o `contain` (`paint\|layout\|strict\|content`). Devuelve `null` en SSR. |
| `getFixedContainingBlockBox` | `(cb: HTMLElement) => FixedContainingBlockBox` | Resta los anchos de borde calculados a `cb.getBoundingClientRect()` para alinear `top`, `bottom`, `left` y `right` con precisión dentro de contenedores transformados o filtrados. |

**Errores lanzados:** Ninguno en `CoMenu`, `CoMenuPanel` ni `overlay-position.utils.ts`.

---

## Navegación por teclado y desplazamiento

| Tecla | Dónde | Comportamiento |
| --- | --- | --- |
| `ArrowDown`, `Enter`, `Space` | Disparador cerrado de `CoMenu` | Evita la acción por defecto, abre el menú y ejecuta `menuPanel()?.focusFirst()` tras 10 ms. |
| `Escape` | Disparador abierto de `CoMenu` | Evita la acción por defecto y cierra el menú. |
| `ArrowDown` / `ArrowUp` | `CoMenuPanel` | Mueve el foco cíclicamente entre botones `menuitem` habilitados. |
| `Home` / `End` | `CoMenuPanel` | Enfoca el primer / último elemento habilitado. |
| `ArrowRight` | `CoMenuPanel` | Abre el submenú si el elemento enfocado tiene `children` visibles. |
| `ArrowLeft` / `Escape` | `CoMenuPanel` | Cierra cualquier submenú abierto y emite `requestClose` (cierra el menú o devuelve el foco al elemento padre). |

- **Menús planos vs. submenús:** Cuando ningún elemento tiene `children.length > 0`, `CoMenu` aplica `.co-menu-panel--scrollable` (`overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin`) y limita `maxHeight` al espacio disponible. Cuando algún elemento define `children`, se omiten el scroll y `maxHeight` para no recortar los submenús flotantes.
- **Clics externos, scroll y resize:** Un listener de `scroll` en fase de captura sobre `document` (ignorando desplazamientos internos del panel), `window:resize` y `document:pointerdown` mantienen actualizado o cierran el menú automáticamente.

---

## Propiedades CSS personalizadas

| Token | Valor por defecto | Uso |
| --- | --- | --- |
| `--co-menu-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica para el disparador, panel y submenús. |
| `--co-menu-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de paneles flotantes y submenús. |
| `--co-menu-border` | `var(--co-border-subtle, #deded9)` | Borde del panel, submenú y divisores. |
| `--co-menu-shadow` | `var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18))` | Sombra de elevación para paneles y submenús. |
| `--co-menu-radius` | `var(--co-radius-lg, 10px)` | Radio de esquina para panel y submenú. |
| `--co-menu-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto de los elementos. |
| `--co-menu-muted` | `var(--co-text-secondary, #4a4a46)` | Color de iconos, descripciones y flechas de submenú. |
| `--co-menu-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo al pasar el cursor, enfocar o abrir un submenú. |
| `--co-menu-danger` | `var(--co-status-error, #c91d26)` | Color de texto e icono para elementos con `danger: true`. |
| `--co-menu-trigger-color` | `var(--co-text-secondary, #4a4a46)` | Color del disparador de solo icono. |
| `--co-menu-trigger-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo hover/abierto del disparador de solo icono. |
| `--co-menu-trigger-hover-color` | `var(--co-text-primary, #1d1d1b)` | Color del icono hover/abierto del disparador de solo icono. |
| `--co-accent` | `#1652cc` | Relleno de disparador `solid`, anillo de foco, icono hover y tinte de atajo hover (actualizado por `[color]`). |
| `--co-accent-hover` | `#1244ab` | Fondo hover del disparador `solid`. |
| `--co-accent-contrast` | `#f6f6f6` | Color de primer plano del disparador `solid`. |

---

## Ejemplos de uso

### 1. Menú básico de acciones con divisores, atajos y opción destructiva

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoMenu, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-document-actions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenu],
  template: `
    <co-menu
      [items]="menuItems"
      triggerAriaLabel="Acciones del documento"
      align="end"
      (itemSelect)="lastAction.set($event.id ?? $event.label)"
    />
    @if (lastAction()) {
      <span class="status">Última acción: {{ lastAction() }}</span>
    }
  `,
})
export class DocumentActionsComponent {
  readonly lastAction = signal<string>('');

  readonly menuItems: readonly CoMenuItem[] = [
    { id: 'open', label: 'Abrir vista previa', icon: 'open_in_new', shortcut: 'Enter' },
    { id: 'rename', label: 'Renombrar', icon: 'edit', shortcut: 'F2' },
    {
      id: 'export',
      label: 'Exportar como',
      icon: 'download',
      children: [
        { id: 'export-pdf', label: 'Documento PDF', icon: 'description' },
        { id: 'export-csv', label: 'Hoja CSV', icon: 'download' },
      ],
    },
    {
      id: 'delete',
      label: 'Mover a la papelera',
      icon: 'delete',
      description: 'Recuperable durante 30 días',
      danger: true,
      dividerBefore: true,
      shortcut: 'Del',
      action: () => {
        console.log('Eliminado en', Temporal.Now.instant().toString());
      },
    },
  ];
}
```

### 2. Disparador personalizado y disparador sólido con `[color]`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoMenu, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-custom-menus',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenu],
  template: `
    <!-- Botón sólido integrado con [color] personalizado -->
    <co-menu
      triggerLabel="Crear"
      triggerIcon="add"
      triggerVariant="solid"
      size="sm"
      align="start"
      color="#7c3aed"
      [items]="createItems"
    />

    <!-- El disparador personalizado DEBE incluir tanto #coMenuTrigger como coMenuTrigger -->
    <co-menu [items]="createItems" position="above" align="end">
      <button #coMenuTrigger coMenuTrigger type="button" class="pill-trigger">
        Acciones rápidas
      </button>
    </co-menu>
  `,
})
export class CustomMenusComponent {
  readonly createItems: readonly CoMenuItem[] = [
    { id: 'note', groupLabel: 'Espacio de trabajo', label: 'Nueva nota', icon: 'description' },
    { id: 'upload', label: 'Subir archivo', icon: 'upload_file' },
  ];
}
```

### 3. `CoMenuPanel` independiente con `preserveFocus`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoMenuPanel, type CoMenuItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-inline-context-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoMenuPanel],
  template: `
    <co-menu-panel
      [items]="items"
      ariaLabel="Acciones de selección"
      [preserveFocus]="true"
      [submenuFlipLeft]="false"
      color="#0f766e"
      (itemSelect)="handleSelection($event)"
      (requestClose)="closeOverlay()"
    />
  `,
})
export class InlineContextPanelComponent {
  readonly items: readonly CoMenuItem[] = [
    { id: 'copy', label: 'Copiar selección', icon: 'content_copy', shortcut: 'Ctrl+C' },
    { id: 'disabled-item', label: 'Pegar (portapapeles vacío)', disabled: true },
  ];

  handleSelection(item: CoMenuItem): void {
    // Recuerda: CoMenuPanel independiente no invoca item.action() automáticamente.
    console.log('Seleccionado:', item.id, Temporal.Now.instant().toString());
  }

  closeOverlay(): void {
    // Ocultar el contenedor overlay host.
  }
}
```

### 4. Notas de SSR, movimiento reducido y limpieza

- **SSR:** Todas las llamadas a `document.addEventListener`, `window.innerWidth/innerHeight` y `getBoundingClientRect()` están protegidas por `isPlatformBrowser(this.platformId)` y `typeof window !== 'undefined'`.
- **Limpieza:** El listener de scroll en fase de captura, `closeTimer` (135 ms) y `focusTimer` (10 ms) se limpian en `DestroyRef.onDestroy`.
- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` desactiva las animaciones del disparador, flecha y panel.
