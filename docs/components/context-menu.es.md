> **Idioma:** [English](./context-menu.md) | **Español** · [README del paquete](../../README.es.md)

# Menú Contextual (`@co-company/angular/components/context-menu`)

```ts
import {
  CO_CONTEXT_MENU_CONFIG,
  CO_CONTEXT_MENU_PERSISTENT,
  CoContextMenuDirective,
  CoContextMenuOverlay,
  CoContextMenuService,
  DEFAULT_EDIT_LABELS,
  buildTextEditingItems,
  captureTextEditSnapshot,
  isTargetProtectedImage,
  provideContextMenu,
  type CoContextMenuConfig,
  type CoContextMenuContext,
  type CoContextMenuEditLabels,
  type CoContextMenuItem,
  type CoContextMenuItemsSource,
  type CoContextMenuMode,
  type CoContextMenuPersistentOptions,
  type CoContextMenuRegistration,
  type TextEditActionsHooks,
  type TextEditTargetSnapshot,
} from '@co-company/angular/components/context-menu';
```

## Descripción General y Cuándo Usarlo

`@co-company/angular/components/context-menu` proporciona un sistema de menús contextuales jerárquico y no intrusivo construido sobre `CoMenuPanel` e integrado con `@co-company/angular/components/commands`.

Úsalo cuando tu aplicación necesite:
- Menús contextuales de clic derecho adjuntos mediante `[coContextMenu]` que heredan o reemplazan registros ancestrales **sin filtrar elementos de hermanos**.
- Conservación del menú nativo del navegador cuando no aplican opciones personalizadas, de edición de texto ni persistentes (nunca llama a `preventDefault()` de forma global), además de omisión con `Shift` + clic derecho.
- Opciones integradas de Cortar / Copiar / Pegar / Seleccionar todo para inputs, textareas, `contenteditable` y texto seleccionado — respetando automáticamente `readonly`, `disabled`, `password`, `maxlength` e imágenes protegidas de `CoImage`.
- Activación por teclado (tecla `ContextMenu`, `Shift+F10`), cierre con `Escape`, clic exterior / scroll / redimensionado / navegación, y pulsación larga en móviles (por defecto `520` ms).
- Reutilización fluida de acciones mediante `handler`, IDs registrados en `CoCommandService` (`commandId`) u objetos `CoCommandAction` (`action`).

---

## Referencia de API

### Proveedores y Tokens de DI

| Símbolo | Tipo | Firma / Tipo | Descripción |
| --- | --- | --- | --- |
| `CO_CONTEXT_MENU_CONFIG` | `InjectionToken` | `InjectionToken<CoContextMenuConfig>` | Token opcional para configurar comportamiento global, etiquetas, ámbito y color de acento. |
| `CO_CONTEXT_MENU_PERSISTENT` | `InjectionToken` | `InjectionToken<readonly { readonly items: readonly CoContextMenuItem[]; readonly options?: CoContextMenuPersistentOptions }[]>` | Token multi-proveedor que contiene grupos persistentes globales registrados mediante `provideContextMenu()`. |
| `provideContextMenu` | `function` | `(config?: CoContextMenuConfig, persistentItems?: readonly CoContextMenuItem[]) => EnvironmentProviders` | Registra configuración opcional y elementos persistentes (limitados por `config?.persistentScope`), e instancia `CoContextMenuService` mediante `provideEnvironmentInitializer()` para activar los listeners de inmediato. |

#### Valores por Defecto de `CoContextMenuConfig`

| Opción | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `shiftBypassNative` | `boolean` | `true` | Si es `true`, `Shift` + clic derecho cierra cualquier menú personalizado y permite abrir el menú nativo del navegador. |
| `longPressMs` | `number` | `520` | Retardo de pulsación larga táctil en milisegundos. Usa `0` para deshabilitarlo. Se cancela si el dedo se mueve más de `10` px. |
| `enableTextEditing` | `boolean` | `true` | Añade automáticamente Cortar / Copiar / Pegar / Seleccionar todo para selecciones de texto y campos editables. |
| `persistentScope` | `string \| ((ctx: CoContextMenuContext) => boolean)` | `undefined` | Ámbito predeterminado para elementos persistentes registrados vía `provideContextMenu()` o `registerPersistent()`. Si se omite, aplican en toda la página. |
| `color` | `string \| null` | `null` | Color de acento alternativo cuando ningún ancestro ni atributo `data-co-color` define uno. |
| `ariaLabel` | `string` | `'Context menu'` | Etiqueta accesible enviada a `CoContextMenuOverlay` y `CoMenuPanel`. |
| `labels` | `Partial<CoContextMenuEditLabels>` | Combinado con `DEFAULT_EDIT_LABELS` | Etiquetas localizadas para acciones de edición de texto y avisos del portapapeles. |

---

### `CoContextMenuService`

Servicio singleton (`@Injectable({ providedIn: 'root' })`) que gestiona registros de elementos (`WeakMap<HTMLElement, CoContextMenuRegistration>`), elementos persistentes, resolución de ancestros, montaje dinámico del overlay y listeners globales.

**Dependencias inyectadas opcionales:** `Router`, `MatDialog`, `CoCommandService`, `CO_CLIPBOARD_NOTIFIER`, `CO_LOGGER`.  
**Dependencias inyectadas requeridas:** `PLATFORM_ID`, `DOCUMENT`, `ApplicationRef`, `EnvironmentInjector`, `DestroyRef`.

#### Señales Reactivas

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `isOpen` | `Signal<boolean>` | Señal de solo lectura que indica si hay un menú contextual personalizado abierto. |
| `clipboardNotice` | `Signal<string \| null>` | Señal de solo lectura con el último aviso de permisos del portapapeles o contexto inseguro, si existe. |

#### Métodos Públicos

| Método | Parámetros | Tipo de retorno | Comportamiento |
| --- | --- | --- | --- |
| `registerElement<TData = unknown>(element, registration, destroyRef?)` | `element: HTMLElement`, `registration: CoContextMenuRegistration<TData>`, `destroyRef?: DestroyRef` | `() => void` | Asocia un registro a `element` en un `WeakMap` interno y devuelve una función de limpieza idempotente. Se vincula automáticamente a `destroyRef` (o lo busca en el contexto de inyección actual). |
| `registerPersistent(items, options?)` | `items: readonly CoContextMenuItem[]`, `options?: CoContextMenuPersistentOptions` | `() => void` | Añade o reemplaza un grupo persistente (ID automático `co-ctx-persistent-{n}`). Respeta `options?.scope` (o `config.persistentScope`) y `options?.order`. Se limpia automáticamente con `DestroyRef` dentro de un contexto de inyección. |
| `resolveForTarget(target, clientX?, clientY?)` | `target: HTMLElement`, `clientX = 0`, `clientY = 0` | `{ readonly items: readonly CoMenuItem[]; readonly context: CoContextMenuContext; readonly color: string \| null }` | Resuelve las opciones contextuales (recorriendo `target` hacia arriba por `parentElement`, deteniéndose en `mode: 'replace'`), opciones de edición de texto (si `enableTextEditing` es `true`) y opciones persistentes aplicables, sin abrir el overlay. |
| `openAt(x, y, target, options?)` | `x: number`, `y: number`, `target: HTMLElement`, `options?: { readonly focusFirst?: boolean }` | `boolean` | Resuelve los elementos y monta dinámicamente `CoContextMenuOverlay` en `document.body` (garantizando una sola instancia abierta). Devuelve `true` si se abrió, o `false` en SSR o cuando no hay elementos aplicables. |
| `close()` | — | `void` | Desconecta y destruye el overlay abierto (si existe) y establece `isOpen` en `false`. |

#### Orden de Resolución, Precedencia de Acciones y Herencia de Color

1. **Cadena contextual:** Sube desde `target` por `parentElement`. Omite registros deshabilitados. Se detiene inmediatamente tras incluir un registro con `mode: 'replace'`. Nunca recoge registros hermanos. Inserta separadores automáticamente entre niveles de ancestros.
2. **Sección de edición de texto:** Se añade tras los elementos contextuales (con `dividerBefore` si había elementos previos) cuando `config.enableTextEditing` es `true`.
3. **Sección persistente:** Se añade al final, ordenada ascendentemente por `entry.order`, filtrada por selector CSS (`target.closest(scope)`) o predicado (`scope(ctx)`).
4. **Ordenación de elementos:** Dentro de cada registro/grupo, los elementos se ordenan ascendentemente por `(a.order ?? 0) - (b.order ?? 0)`.
5. **Poda de submenús:** Si un elemento declara `children` y todos sus hijos se ocultan (`visible: false`), el elemento padre también se omite.
6. **Precedencia de acciones:** Al hacer clic en un elemento, `CoContextMenuService` ejecuta en orden estricto: `item.handler(ctx)` → `commandService.execute(item.commandId, 'api')` → `executeCommandAction(item.action)` (para `modal`, `navigate`, `cancel`, `callback`).
   - Nota: para `action.type === 'callback'`, se pasa una señal de un nuevo `AbortController` y el comando sintético `{ id: 'co-context-action', label: 'Context action', action }` con `triggeredBy: 'api'`.
   - Nota: para `action.type === 'cancel'`, se aborta `action.controller` o `action.targetCommandId` (mediante `commandService.cancelOperation`).
7. **Herencia de color:** Toma el primer atributo `data-co-color` o propiedad `color` de un registro habilitado al subir desde `target` hasta la raíz, y finalmente recurre a `config.color`.

#### Disparadores Globales y Cierre (Solo Navegador)

- `contextmenu`: llama a `event.preventDefault()` **únicamente** cuando `openAt()` devuelve `true`. Se omite cuando `shiftBypassNative && event.shiftKey`.
- `keydown` (captura): `Escape` cierra el menú abierto; `ContextMenu` o `Shift+F10` abre el menú en el centro del elemento activo (limitado a `left + 48`) con `focusFirst: true`.
- `pointerdown` (captura): cierra al hacer clic fuera de `overlay.containsNode(target)`.
- `scroll` (captura): cierra al desplazarse fuera del overlay.
- `resize` y `NavigationStart` de `Router`: cierra inmediatamente.
- `touchstart` / `touchmove` / `touchend` / `touchcancel`: dispara `openAt()` tras `longPressMs` salvo que se cancele por un desplazamiento `> 10` px o fin/cancelación del toque.

---

### `CoContextMenuDirective`

Directiva que adjunta registros de menú contextual a cualquier elemento host con limpieza automática vía `DestroyRef`.

- **Selector:** `[coContextMenu]`
- **Standalone:** `true`
- **Outputs / Models / Métodos públicos:** Ninguno

#### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `coContextMenu` *(requerido)* | `CoContextMenuItemsSource<TData>` | — | Arreglo estático de elementos o fábrica dinámica `(ctx: CoContextMenuContext<TData>) => readonly CoContextMenuItem<TData>[]`. |
| `coContextMenuData` | `TData \| undefined` | `undefined` | Datos arbitrarios asociados a este elemento, expuestos en `ctx.data` y en `ctx.allData`. |
| `coContextMenuMode` | `CoContextMenuMode` | `'inherit'` | `'inherit'` combina con registros ancestrales; `'replace'` detiene el recorrido tras este registro. |
| `coContextMenuDisabled` | `boolean` | `false` | Cuando es `true`, omite este registro durante la resolución (dejando aplicar a los ancestros). |
| `coContextMenuColor` | `string \| null` | `null` | Color de acento opcional heredado por el overlay del menú. |

---

### `CoContextMenuOverlay`

Componente flotante limitado al viewport que renderiza `CoMenuItem[]` mediante `CoMenuPanel` con `preserveFocus: true`.

- **Selector:** `co-context-menu-overlay`
- **Standalone:** `true`
- **Detección de cambios:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoMenuPanel`
- **Directivas host:** `CoColorDirective` (expone el input `[color]`)
- **Slots `ng-content` proyectados:** Ninguno

#### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `items` *(requerido)* | `readonly CoMenuItem[]` | — | Elementos resueltos entregados a `co-menu-panel`. |
| `x` | `number` | `0` | Coordenada X solicitada en píxeles respecto al viewport. |
| `y` | `number` | `0` | Coordenada Y solicitada en píxeles respecto al viewport. |
| `ariaLabel` | `string` | `'Context menu'` | Etiqueta accesible reenviada a `co-menu-panel`. |
| `color` *(directiva host)* | `string` (vía `CoColorDirective`) | — | Tema de color personalizado aplicado al host del overlay. |

#### Outputs

| Output | Tipo de payload | Descripción |
| --- | --- | --- |
| `itemSelect` | `CoMenuItem` | Se emite al seleccionar un elemento en `co-menu-panel`. |
| `requestClose` | `void` | Se emite cuando `co-menu-panel` solicita cerrarse. |

#### Métodos Públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `reposition()` | `() => void` | Ajusta la superficie dentro de un margen de `8` px del viewport (con dimensiones de respaldo `220×200` y viewport `1024×768`). Activa `submenuFlipLeft` si `finalX + width + 200 > vw - 8`. Se ejecuta automáticamente dentro de `afterNextRender()`. |
| `focusFirstItem()` | `() => void` | Delega en `panel()?.focusFirst()`. |
| `containsNode(node)` | `(node: Node \| null) => boolean` | Devuelve `true` si `node` está dentro de la superficie del overlay. |

#### Propiedades Personalizadas CSS

| Token | Fallback / Valor por defecto | Propósito |
| --- | --- | --- |
| `--co-z-context-menu` | `1500` | `z-index` del host fijo que cubre el viewport. |
| `--co-menu-radius` | `var(--co-radius-lg, 10px)` | Radio de borde de `.co-ctx-surface`. |
| `--co-menu-bg` | `var(--co-surface-layer-1, #ffffff)` | Color de fondo de `.co-ctx-surface`. |
| `--co-menu-border` | `var(--co-border-subtle, #deded9)` | Color de borde de `.co-ctx-surface`. |
| `--co-menu-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.26))` | Sombra de elevación de `.co-ctx-surface`. |

La animación de entrada (`co-ctx-in`, `150ms cubic-bezier(0.22, 1, 0.36, 1)`) se desactiva automáticamente bajo `@media (prefers-reduced-motion: reduce)`.

---

### Utilidades de Edición de Texto

| Símbolo | Tipo | Firma / Valor | Descripción |
| --- | --- | --- | --- |
| `DEFAULT_EDIT_LABELS` | `const` | `CoContextMenuEditLabels` | Etiquetas predeterminadas en inglés: `{ cut: 'Cut', copy: 'Copy', paste: 'Paste', selectAll: 'Select all', clipboardUnavailable: (shortcut) => \`Clipboard access is blocked in this browser context. Use ${shortcut} instead.\` }`. |
| `isTargetProtectedImage` | `function` | `(target: HTMLElement \| null) => boolean` | Devuelve `true` si `target` está dentro de `[data-protected="true"], .co-img-frame--no-select, .co-img-frame--no-long-press`, o es un `img[draggable="false"]` dentro de `.co-img-frame`. |
| `captureTextEditSnapshot` | `function` | `(target: HTMLElement, doc: Document) => TextEditTargetSnapshot` | Inspecciona `target` y `doc.defaultView?.getSelection()`, capturando el tipo editable (ignorando inputs no textuales: `button`, `checkbox`, `color`, `file`, `hidden`, `image`, `radio`, `range`, `reset`, `submit`), `password`, `readonly`, `disabled`, índices de selección y `Range` clonado para `contenteditable`. |
| `buildTextEditingItems` | `function` | `(snapshot: TextEditTargetSnapshot, isProtectedImage: boolean, hooks: TextEditActionsHooks) => readonly CoContextMenuItem[]` | Devuelve los elementos adecuados: `[]` para imágenes protegidas o campos deshabilitados; Copiar + Seleccionar todo para `readonly` (omitiendo Copiar en `password`); Cortar/Copiar/Pegar/Seleccionar todo para campos editables (omitiendo Cortar/Copiar en `password`); solo Copiar para texto seleccionado no editable. Respeta `maxLength` / `maxlength` / `data-maxlength` y dispara un evento `input` con burbujeo tras Cortar/Pegar. Llama a `hooks.notifyClipboardError(...)` cuando la API de portapapeles no está disponible, `window.isSecureContext === false` o se deniega el permiso. |

---

### Tipos e Interfaces

| Símbolo | Tipo | Definición / Miembros |
| --- | --- | --- |
| `CoContextMenuMode` | `type` | `'inherit' \| 'replace'` |
| `CoContextMenuContext<TData = unknown>` | `interface` | `{ readonly target: HTMLElement; readonly clientX: number; readonly clientY: number; readonly data: TData \| undefined; readonly allData: readonly unknown[]; readonly selectedText: string; readonly editableElement: HTMLInputElement \| HTMLTextAreaElement \| HTMLElement \| null; readonly isProtectedImage: boolean }` |
| `CoContextMenuItem<TData = unknown>` | `interface` | `{ readonly id: string; readonly label: string; readonly icon?: MaterialIcon; readonly shortcut?: string; readonly description?: string; readonly group?: string; readonly order?: number; readonly dividerBefore?: boolean; readonly danger?: boolean; readonly children?: readonly CoContextMenuItem<TData>[]; readonly visible?: boolean \| ((ctx: CoContextMenuContext<TData>) => boolean); readonly enabled?: boolean \| ((ctx: CoContextMenuContext<TData>) => boolean); readonly handler?: (ctx: CoContextMenuContext<TData>) => void \| Promise<void>; readonly action?: CoCommandAction; readonly commandId?: string }` |
| `CoContextMenuItemsSource<TData = unknown>` | `type` | `readonly CoContextMenuItem<TData>[] \| ((ctx: CoContextMenuContext<TData>) => readonly CoContextMenuItem<TData>[])` |
| `CoContextMenuRegistration<TData = unknown>` | `interface` | `{ readonly items: CoContextMenuItemsSource<TData>; readonly data?: TData \| (() => TData); readonly mode?: CoContextMenuMode \| (() => CoContextMenuMode); readonly disabled?: boolean \| (() => boolean); readonly color?: string \| null \| (() => string \| null) }` |
| `CoContextMenuPersistentOptions` | `interface` | `{ readonly id?: string; readonly scope?: string \| ((ctx: CoContextMenuContext) => boolean); readonly order?: number }` |
| `CoContextMenuEditLabels` | `interface` | `{ readonly cut: string; readonly copy: string; readonly paste: string; readonly selectAll: string; readonly clipboardUnavailable: (pasteShortcut: string) => string }` |
| `CoContextMenuConfig` | `interface` | `{ readonly shiftBypassNative?: boolean; readonly longPressMs?: number; readonly enableTextEditing?: boolean; readonly persistentScope?: string \| ((ctx: CoContextMenuContext) => boolean); readonly color?: string \| null; readonly ariaLabel?: string; readonly labels?: Partial<CoContextMenuEditLabels> }` |
| `TextEditTargetSnapshot` | `interface` | `{ readonly editableElement: HTMLInputElement \| HTMLTextAreaElement \| HTMLElement \| null; readonly selectedText: string; readonly isInputOrTextarea: boolean; readonly isContentEditable: boolean; readonly isPassword: boolean; readonly isReadonly: boolean; readonly isDisabled: boolean; readonly hasContent: boolean; readonly selectionStart: number \| null; readonly selectionEnd: number \| null; readonly savedRange: Range \| null }` |
| `TextEditActionsHooks` | `interface` | `{ readonly isMac: boolean; readonly labels: CoContextMenuEditLabels; readonly notifyClipboardError: (message: string) => void; readonly doc: Document }` |

---

## Ejemplos

### 1. Inicio Rápido — Proveedor y Directiva en una Lista de Datos

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideContextMenu } from '@co-company/angular/components/context-menu';

export const appConfig: ApplicationConfig = {
  providers: [
    provideContextMenu(
      {
        shiftBypassNative: true,
        longPressMs: 520,
        enableTextEditing: true,
        persistentScope: '[data-workspace]',
        ariaLabel: 'Menú contextual del espacio de trabajo',
      },
      [
        {
          id: 'app.copy-timestamp',
          label: 'Copiar marca UTC',
          icon: 'schedule',
          order: 100,
          handler: async () => {
            await navigator.clipboard.writeText(Temporal.Now.instant().toString());
          },
        },
      ],
    ),
  ],
};
```

```ts
// file-list.component.ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CoContextMenuDirective,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';

interface DocumentRow {
  readonly id: string;
  readonly name: string;
  readonly locked: boolean;
}

@Component({
  selector: 'app-file-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoContextMenuDirective],
  template: `
    <section data-workspace>
      @for (row of rows(); track row.id) {
        <div
          class="doc-row"
          [coContextMenu]="rowMenu"
          [coContextMenuData]="row"
        >
          {{ row.name }}
        </div>
      }
    </section>
  `,
})
export class FileListComponent {
  protected readonly rows = signal<readonly DocumentRow[]>([
    { id: 'doc-1', name: 'Resumen Q4.pdf', locked: false },
    { id: 'doc-2', name: 'Contrato Firmado.pdf', locked: true },
  ]);

  protected readonly rowMenu: readonly CoContextMenuItem<DocumentRow>[] = [
    {
      id: 'doc.open',
      label: 'Abrir',
      icon: 'open_in_new',
      order: 1,
      handler: (ctx) => {
        if (ctx.data) console.log('Abriendo', ctx.data.id);
      },
    },
    {
      id: 'doc.delete',
      label: 'Eliminar',
      icon: 'delete',
      danger: true,
      dividerBefore: true,
      order: 2,
      enabled: (ctx) => Boolean(ctx.data && !ctx.data.locked),
      handler: (ctx) => {
        if (ctx.data) {
          this.rows.update((list) => list.filter((r) => r.id !== ctx.data!.id));
        }
      },
    },
  ];
}
```

### 2. Jerarquía `inherit` vs `replace`, Submenús e Integración con Comandos

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  CoContextMenuDirective,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';

@Component({
  selector: 'app-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoContextMenuDirective],
  template: `
    <!-- Registro padre heredado por las tarjetas internas -->
    <div
      class="board"
      [coContextMenu]="boardMenu"
      [coContextMenuData]="{ boardId: 'eng-roadmap' }"
    >
      <!-- Hereda las acciones del tablero bajo un separador -->
      <article
        class="card"
        [coContextMenu]="cardMenu"
        [coContextMenuData]="{ cardId: 'task-42' }"
      >
        Menú de tarjeta heredado
      </article>

      <!-- Detiene el recorrido hacia ancestros: solo muestra isolatedMenu (+ edición / persistentes) -->
      <article
        class="card card--isolated"
        [coContextMenu]="isolatedMenu"
        coContextMenuMode="replace"
        coContextMenuColor="#b45309"
      >
        Menú reemplazado con color propio
      </article>
    </div>
  `,
})
export class BoardComponent {
  protected readonly boardMenu: readonly CoContextMenuItem[] = [
    {
      id: 'board.open-palette',
      label: 'Ejecutar comando…',
      icon: 'terminal',
      shortcut: 'mod+k',
      commandId: 'workspace.new-report',
    },
  ];

  protected readonly cardMenu: readonly CoContextMenuItem[] = [
    {
      id: 'card.share',
      label: 'Compartir',
      icon: 'share',
      children: [
        {
          id: 'card.share.audit',
          label: 'Registrar marca de compartido',
          action: {
            type: 'callback',
            run: async () => {
              console.log('Compartido en', Temporal.Now.instant().toString());
            },
          },
        },
      ],
    },
  ];

  protected readonly isolatedMenu: readonly CoContextMenuItem[] = [
    {
      id: 'card.inspect',
      label: 'Inspeccionar detalles',
      icon: 'info',
      handler: (ctx) => console.log('Texto seleccionado:', ctx.selectedText),
    },
  ];
}
```

### 3. Avisos de Portapapeles y Uso Programático de `openAt()` / `resolveForTarget()`

```ts
import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import {
  CoContextMenuService,
  buildTextEditingItems,
  captureTextEditSnapshot,
  isTargetProtectedImage,
} from '@co-company/angular/components/context-menu';

@Component({
  selector: 'app-editor-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <textarea #notes placeholder="Haz clic derecho o usa el botón"></textarea>
    <button type="button" (click)="openProgrammatically()">Abrir menú</button>

    @if (contextMenu.clipboardNotice(); as notice) {
      <p role="alert" class="notice">{{ notice }}</p>
    }
  `,
})
export class EditorPanelComponent {
  protected readonly contextMenu = inject(CoContextMenuService);
  private readonly notes = viewChild.required<ElementRef<HTMLTextAreaElement>>('notes');

  protected openProgrammatically(): void {
    const el = this.notes().nativeElement;
    const rect = el.getBoundingClientRect();

    // Inspección previa opcional antes de abrir
    const resolved = this.contextMenu.resolveForTarget(el, rect.left + 12, rect.top + 12);
    if (resolved.items.length > 0) {
      this.contextMenu.openAt(rect.left + 12, rect.top + 12, el, { focusFirst: true });
    }
  }

  protected inspectEditability(el: HTMLElement): number {
    const snapshot = captureTextEditSnapshot(el, document);
    const items = buildTextEditingItems(snapshot, isTargetProtectedImage(el), {
      isMac: false,
      labels: {
        cut: 'Cortar',
        copy: 'Copiar',
        paste: 'Pegar',
        selectAll: 'Seleccionar todo',
        clipboardUnavailable: (shortcut) => `Portapapeles bloqueado. Pulsa ${shortcut}.`,
      },
      notifyClipboardError: (msg) => console.warn(msg),
      doc: document,
    });
    return items.length;
  }
}
```

### 4. Tema `[color]` y Etiquetas de Edición Localizadas

```ts
import { type ApplicationConfig } from '@angular/core';
import { provideContextMenu } from '@co-company/angular/components/context-menu';

export const localizedConfig: ApplicationConfig = {
  providers: [
    provideContextMenu({
      color: '#4338ca',
      ariaLabel: 'Menú contextual',
      labels: {
        cut: 'Cortar',
        copy: 'Copiar',
        paste: 'Pegar',
        selectAll: 'Seleccionar todo',
        clipboardUnavailable: (shortcut) =>
          `El portapapeles está bloqueado en este contexto. Usa ${shortcut}.`,
      },
    }),
  ],
};
```

> **Notas sobre SSR y Zoneless:** `CoContextMenuService` registra listeners del DOM solo cuando `isPlatformBrowser(PLATFORM_ID)` es `true`, y `openAt()` devuelve `false` de inmediato en SSR. `CoContextMenuOverlay` utiliza `ChangeDetectionStrategy.OnPush`, Signals y `afterNextRender()` para ajustar la posición dentro del viewport, por lo que es totalmente compatible con aplicaciones Angular zoneless.
