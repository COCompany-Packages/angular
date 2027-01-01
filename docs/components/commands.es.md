> **Idioma:** [English](./commands.md) | **Español** · [README del paquete](../../README.es.md)

# Comandos (`@co-company/angular/components/commands`)

```ts
import {
  BROWSER_RESERVED_SHORTCUTS,
  CO_COMMANDS_CONFIG,
  CO_COMMANDS_INITIAL,
  CoCommandPaletteDialog,
  CoCommandService,
  CoCommandTrigger,
  detectMacPlatform,
  formatShortcutForOs,
  isEditableEventTarget,
  isReservedBrowserShortcut,
  matchesKeyboardEvent,
  parseShortcut,
  provideCommands,
  type CoCommand,
  type CoCommandAction,
  type CoCommandCallbackAction,
  type CoCommandCancelAction,
  type CoCommandConflict,
  type CoCommandExecutionContext,
  type CoCommandExecutionResult,
  type CoCommandModalAction,
  type CoCommandNavigateAction,
  type CoCommandPaletteDialogContext,
  type CoCommandPaletteDialogData,
  type CoCommandRegisterOptions,
  type CoCommandScope,
  type CoCommandsConfig,
  type CoCommandTriggerSource,
  type NormalizedShortcut,
} from '@co-company/angular/components/commands';
```

## Descripción General y Cuándo Usarlo

`@co-company/angular/components/commands` ofrece un registro centralizado de comandos, un despachador de atajos de teclado multiplataforma, un botón activador sensible al sistema operativo y una paleta de comandos accesible respaldada por `MatDialog`.

Úsalo cuando tu aplicación necesite:
- Un registro único de acciones globales y de ámbito modal ejecutables mediante atajos, la paleta de comandos o llamadas programáticas.
- Atajos multiplataforma con el modificador `mod` (`⌘` en macOS/iOS, `Ctrl` en Windows/Linux) y rechazo integrado de combinaciones reservadas por el navegador (`mod+w`, `mod+t`, `mod+n`, etc.).
- Limpieza automática con `DestroyRef` para comandos registrados en componentes y detección automática del ámbito `'modal'` cuando se registran dentro de un `MatDialog`.
- Protección frente a la ejecución de atajos dentro de campos editables (salvo que `allowInInputs: true`), durante composición IME (`event.isComposing` / `keyCode === 229`) y en repeticiones de tecla (`event.repeat`).
- Acciones de unión discriminada para modales `MatDialog` síncronos/perezosos, navegación con Angular `Router`, cancelación mediante `AbortSignal` y callbacks asíncronos.

---

## Referencia de API

### Proveedores y Tokens de DI

| Símbolo | Tipo | Firma / Tipo | Descripción |
| --- | --- | --- | --- |
| `CO_COMMANDS_INITIAL` | `InjectionToken` | `InjectionToken<readonly CoCommand[]>` | Token multi-proveedor que almacena los comandos iniciales entregados mediante `provideCommands()`. Se lee internamente como `readonly (readonly CoCommand[])[]` y se registra con `{ autoCleanup: false }`. |
| `CO_COMMANDS_CONFIG` | `InjectionToken` | `InjectionToken<CoCommandsConfig>` | Token opcional de configuración para el atajo de la paleta, textos, ancho y sobrescritura de color. |
| `provideCommands` | `function` | `(commands: readonly CoCommand[], config?: CoCommandsConfig) => EnvironmentProviders` | Registra comandos iniciales (multi-proveedor, por lo que puede llamarse en raíz y en rutas de feature sin sobrescribir registros previos) y configuración opcional; además instancia `CoCommandService` con `provideEnvironmentInitializer()` para activar los listeners de teclado de inmediato. |

#### Valores por Defecto de `CoCommandsConfig`

| Opción | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `paletteShortcut` | `string \| null` | `'mod+k'` | Atajo global que alterna la paleta de comandos. Pasa `null` para deshabilitarlo. Los atajos reservados por el navegador se ignoran con una advertencia. |
| `palettePlaceholder` | `string` | `'Type a command or search…'` | Placeholder y `aria-label` del campo de búsqueda de la paleta. |
| `paletteEmptyMessage` | `string` | `'No matching commands found.'` | Texto de estado mostrado cuando ningún comando coincide con la búsqueda. |
| `paletteAriaLabel` | `string` | `'Command palette'` | Etiqueta accesible para la región del diálogo, el listbox y `MatDialogConfig.ariaLabel`. |
| `paletteWidth` | `string` | `'min(580px, 94vw)'` | Ancho enviado a `MatDialog.open()`. |
| `color` | `string \| null` | `null` | Sobrescritura opcional de color CSS enviada a `CoCommandPaletteDialog` y aplicada con `applyColorVarsToElement()`. |

---

### `CoCommandService`

Servicio singleton (`@Injectable({ providedIn: 'root' })`) que gestiona el registro de comandos, detección de conflictos, detección de plataforma, despacho de atajos, seguimiento de `AbortController` y el diálogo de la paleta de comandos.

**Dependencias inyectadas opcionales:** `Router`, `CO_LOGGER` (`@co-company/angular/services`).  
**Dependencias inyectadas requeridas:** `PLATFORM_ID`, `DOCUMENT`, `MatDialog`, `DestroyRef`.

#### Señales Reactivas y Propiedades

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `commands` | `Signal<readonly CoCommand[]>` | Lista reactiva computada con todos los comandos registrados actualmente. |
| `activeOperationIds` | `Signal<readonly string[]>` | Señal de solo lectura con los IDs de comandos en ejecución rastreados por un `AbortController`. |
| `conflicts` | `Signal<readonly CoCommandConflict[]>` | Lista computada de colisiones de atajos detectadas dentro del mismo `scope` (agrupadas por `scope::canonical`). |
| `paletteShortcut` | `string \| null` | Atajo canónico resuelto para alternar la paleta (p. ej. `'mod+k'`), o `null` si está deshabilitado o reservado por el navegador. |

#### Métodos Públicos

| Método | Parámetros | Tipo de retorno | Comportamiento |
| --- | --- | --- | --- |
| `isMac()` | — | `boolean` | Devuelve `true` en un navegador ejecutándose en macOS/iOS; `false` en SSR o Windows/Linux. |
| `formatShortcut(shortcut)` | `shortcut: string \| undefined \| null` | `string` | Formatea una cadena de atajo para el sistema operativo actual (p. ej. `⌘K` en macOS, `Ctrl+K` en Windows/Linux). Devuelve `''` si es vacía o inválida. |
| `register(command, options?)` | `command: CoCommand`, `options?: CoCommandRegisterOptions` | `() => void` | Registra un comando (reemplazando cualquier comando previo con el mismo `id`) y devuelve una función de limpieza idempotente. Dentro de un contexto de inyección (si `autoCleanup !== false`), busca `DestroyRef` para limpieza automática y `MatDialogRef` para establecer `scope` en `'modal'`. Registra advertencias en `CO_LOGGER` por atajos reservados, inválidos o colisiones en el mismo ámbito. |
| `registerMany(commands, options?)` | `commands: readonly CoCommand[]`, `options?: CoCommandRegisterOptions` | `() => void` | Registra varios comandos con las mismas opciones y devuelve una única función de limpieza que elimina todos. |
| `unregister(id)` | `id: string` | `void` | Elimina el comando cuyo `id` coincide del registro. |
| `isEnabled(command)` | `command: CoCommand` | `boolean` | Evalúa `command.enabled`: por defecto `true`; invoca el getter/señal si es una función. |
| `isRunning(id)` | `id: string` | `boolean` | Devuelve `true` si `id` tiene actualmente un `AbortController` activo. |
| `cancelOperation(id, reason?)` | `id: string`, `reason?: unknown` | `boolean` | Aborta la operación activa para `id` con un `reason` opcional. Devuelve `false` si no existe controlador activo. |
| `execute(id, triggeredBy?)` | `id: string`, `triggeredBy: CoCommandTriggerSource = 'api'` | `Promise<CoCommandExecutionResult>` | Ejecuta la acción del comando con un nuevo `AbortController` (reemplazando y abortando cualquier ejecución previa del mismo `id` con razón `'superseded'`). Devuelve `{ id, executed: false, reason }` para `'not-found'`, `'disabled'`, `'aborted'` o `'error'`. |
| `openPalette(options?)` | `options?: Partial<CoCommandsConfig>` | `MatDialogRef<CoCommandPaletteDialog>` | Abre el `MatDialog` de la paleta (o enfoca el campo de búsqueda si ya está abierto). Usa `width: options?.paletteWidth ?? config.paletteWidth`, `maxWidth: '94vw'`, `position: { top: 'min(12vh, 96px)' }`, `panelClass: 'co-cmd-dialog-panel'`, `backdropClass: 'co-cmd-dialog-backdrop'`, `autoFocus: 'first-tabbable'` y `restoreFocus: true`. |
| `togglePalette(options?)` | `options?: Partial<CoCommandsConfig>` | `void` | Cierra la paleta si está abierta; en caso contrario llama a `openPalette(options)`. |

#### Prioridad de Ámbito y Despacho

Cuando varios comandos coinciden con un evento de teclado (o al ordenarlos en la paleta):
1. **Rango de ámbito (`scope`):** `'modal'` (solo cuando hay un `MatDialog` abierto distinto de la paleta) = `1000` > ámbitos personalizados = `200` > `'global'` = `100`.
2. **Prioridad:** gana el mayor valor numérico de `command.priority` (por defecto `0`).
3. **Orden:**
   - Despacho de teclado: gana el registro más reciente (`b.order - a.order`).
   - Listado en la paleta: aparece primero el registro más antiguo (`a.order - b.order`).

Si hay un modal no-paleta abierto y el usuario presiona el atajo de la paleta (por defecto `mod+k`), un comando con ámbito `'modal'` vinculado a ese mismo atajo se ejecuta en lugar de alternar la paleta. Mientras la propia paleta está abierta, los comandos de fondo quedan suprimidos (aunque los atajos coincidentes no editables igualmente llaman a `event.preventDefault()` para bloquear el comportamiento nativo del navegador como `Ctrl+S`).

#### Errores Manejados por `execute()`

Los errores lanzados dentro de `execute()` se capturan, se registran mediante `CO_LOGGER?.error(...)` (salvo si fueron abortados) y se devuelven en `CoCommandExecutionResult` con `executed: false`, `reason: 'error'` y la propiedad `error`:

| Condición | Mensaje exacto del error |
| --- | --- |
| `action.type === 'modal'` sin `component` ni `loadComponent` | ``Command "${id}" modal action requires "component" or "loadComponent".`` |
| `action.type === 'navigate'` cuando Angular `Router` no está provisto | ``Command "${id}" navigate action requires Angular Router.`` |

Al destruirse el servicio (`serviceDestroyRef.onDestroy`), se elimina el listener global `keydown` en fase de captura y todas las operaciones activas se abortan con la razón `'service-destroyed'`.

---

### `CoCommandTrigger`

Botón consciente del sistema operativo que muestra la insignia del atajo formateado y abre la paleta de comandos.

- **Selector:** `co-command-trigger`
- **Standalone:** `true`
- **Detección de cambios:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoButton`
- **Directivas host:** `CoColorDirective` (expone el input `[color]`)
- **Slots `ng-content` proyectados:** Ninguno (la etiqueta se pasa por el input `label`)
- **Outputs / Models / Métodos públicos:** Ninguno

#### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | `'Commands'` | Texto del botón. |
| `icon` | `MaterialIcon` | `'search'` | Icono inicial reenviado a `co-button`. |
| `variant` | `CoButtonVariant` | `'outline'` | Variante visual reenviada a `co-button`. |
| `size` | `CoButtonSize` | `'sm'` | Tamaño del botón reenviado a `co-button`. |
| `shape` | `CoButtonShape` | `'default'` | Forma del botón reenviada a `co-button`. |
| `disabled` | `boolean` | `false` | Deshabilita el botón activador. |
| `shortcut` | `string \| null` | `null` | Atajo mostrado en la insignia. Si es `null`, usa `CoCommandService.paletteShortcut`. |
| `ariaLabel` | `string` | `''` | `aria-label` explícito. Si está vacío, calcula `${label} (${formattedShortcut})` o `${label}`. |
| `placeholder` | `string \| undefined` | `undefined` | Sobrescritura opcional de `palettePlaceholder` al abrir la paleta desde este botón. |
| `emptyMessage` | `string \| undefined` | `undefined` | Sobrescritura opcional de `paletteEmptyMessage` al abrir la paleta desde este botón. |
| `color` *(directiva host)* | `string` (vía `CoColorDirective`) | — | Color de acento propagado tanto al botón como al diálogo de la paleta (`data.color`). |

---

### `CoCommandPaletteDialog`

Componente de contenido accesible para `MatDialog` con filtrado instantáneo sobre `label`, `description`, `group` y `keywords`, agrupación por secciones, navegación por teclado, semántica ARIA combobox/listbox, insignias de ejecución y chips de atajos adaptados al sistema operativo.

- **Selector:** `co-command-palette-dialog`
- **Standalone:** `true`
- **Detección de cambios:** `ChangeDetectionStrategy.OnPush`
- **Imports:** `CoBadge`, `CoIcon`
- **Directivas host:** `CoColorDirective` (expone el input `[color]`)
- **Datos inyectados del diálogo:** `MAT_DIALOG_DATA` tipado como `CoCommandPaletteDialogContext`
- **Inputs / Outputs / Models / Slots `ng-content`:** Ninguno

#### Propiedades y Métodos Públicos

| Miembro | Tipo / Firma | Descripción |
| --- | --- | --- |
| `dialogRef` | `MatDialogRef<CoCommandPaletteDialog>` | Referencia al diálogo de Angular Material que lo aloja. |
| `data` | `CoCommandPaletteDialogContext` | Contexto inyectado mediante `MAT_DIALOG_DATA`. |
| `focusSearch()` | `() => void` | Enfoca el input interno `#queryInput` (invocado por `CoCommandService.openPalette()` si ya está abierto). |

#### Navegación por Teclado y ARIA

- El campo de texto usa `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded="true"`, `aria-controls="co-cmd-dlg-listbox"` y `aria-activedescendant="co-cmd-opt-{index}"`.
- El contenedor de resultados usa `role="listbox"`; el estado vacío usa `role="status"`; los encabezados de grupo usan `role="presentation"`; cada opción usa `role="option"` con `aria-selected` y `aria-disabled`.
- Teclas manejadas en el buscador: `ArrowDown` (siguiente, circular), `ArrowUp` (anterior, circular), `Home` (primero), `End` (último), `Enter` (cierra el diálogo con el ID y ejecuta el comando resaltado si está habilitado), `Escape` (cierra el diálogo).

#### Propiedades Personalizadas CSS y Clases de Overlay

| Token / Clase | Fallback / Valor por defecto | Propósito |
| --- | --- | --- |
| `--co-cmd-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del host de la paleta. |
| `--co-cmd-text` | `var(--co-text-primary, #1d1d1b)` | Color principal de texto e input. |
| `--co-cmd-bg` | `var(--co-surface-layer-1, #ffffff)` | Color de fondo del host. |
| `--co-cmd-border` | `var(--co-border-subtle, #deded9)` | Color del borde inferior del buscador. |
| `--co-cmd-muted` | `var(--co-text-secondary, #4a4a46)` | Color del icono de búsqueda, descripciones y mensaje vacío. |
| `--co-cmd-surface` | `var(--co-surface-layer-2, #ecece9)` | Fondo de la opción activa/resaltada. |
| `--co-cmd-accent` | `var(--co-accent, #1652cc)` | Color de iconos, contorno `focus-visible` y tinte del chip de atajo activo (`--co-badge-color`, `--co-badge-bg`, `--co-badge-border`). |
| `--co-text-helper` | `#61615c` | Color del placeholder y los encabezados de grupo. |
| `--co-radius-sm` | `4px` | Radio de borde de cada elemento de comando. |
| `.co-cmd-dialog-panel` | *(panelClass)* | Clase aplicada por `CoCommandService.openPalette()` al panel de `MatDialog`. |
| `.co-cmd-dialog-backdrop` | *(backdropClass)* | Clase aplicada por `CoCommandService.openPalette()` al backdrop de `MatDialog`. |

Cuando `data.color` está definido, el constructor llama a `applyColorVarsToElement(this.hostEl.nativeElement, this.data.color)`.

---

### Utilidades de Atajos

| Símbolo | Tipo | Firma | Descripción |
| --- | --- | --- | --- |
| `BROWSER_RESERVED_SHORTCUTS` | `const` | `ReadonlySet<string>` | Conjunto de 11 combinaciones reservadas por el navegador que no pueden interceptarse de forma fiable: `'mod+w'`, `'mod+t'`, `'mod+n'`, `'mod+q'`, `'mod+r'`, `'mod+l'`, `'mod+shift+t'`, `'mod+shift+n'`, `'mod+shift+w'`, `'mod+tab'`, `'mod+shift+tab'`. |
| `NormalizedShortcut` | `interface` | Ver tabla de Tipos | Descriptor de atajo normalizado devuelto por `parseShortcut()`. |
| `detectMacPlatform` | `function` | `(isBrowser: boolean) => boolean` | Devuelve `false` si `!isBrowser` o `navigator` no existe. Evalúa `navigator.userAgentData?.platform \|\| navigator.platform \|\| navigator.userAgent` contra `/mac\|iphone\|ipad\|ipod/i`. |
| `parseShortcut` | `function` | `(raw: string \| undefined \| null) => NormalizedShortcut \| null` | Analiza cadenas de modificadores + tecla (insensible a mayúsculas, `trim()`, separado por `+`). Alias de modificadores: `mod`/`cmdorctrl`/`primary` → `mod`, `ctrl`/`control` → `ctrl`, `meta`/`cmd`/`command`/`super` → `meta`, `alt`/`option`/`opt` → `alt`, `shift` → `shift`. Alias de teclas: `esc`/`escape` → `'escape'`, `return`/`enter` → `'enter'`, `space`/`spacebar` → `' '`, `up`/`down`/`left`/`right` → flechas, `del` → `'delete'`, `bs` → `'backspace'`, `plus` → `'+'`. Devuelve `null` si está vacío o falta una tecla no modificadora. |
| `isReservedBrowserShortcut` | `function` | `(raw: string \| undefined \| null) => boolean` | Devuelve `true` si el atajo canónico está en `BROWSER_RESERVED_SHORTCUTS`, incluyendo equivalentes explícitos `ctrl+<tecla>` o `meta+<tecla>` cuando no están presentes `mod` ni `alt`. |
| `matchesKeyboardEvent` | `function` | `(parsed: NormalizedShortcut, event: KeyboardEvent, isMac: boolean) => boolean` | Comprueba el estado exacto de modificadores (mapeando `mod` a `metaKey` en macOS o `ctrlKey` en otros sistemas), compara `event.key` normalizado y recurre al código físico `event.code` (`KeyA`–`KeyZ`, `Digit0`–`Digit9`) para `Option`+letra o distribuciones no latinas. |
| `formatShortcutForOs` | `function` | `(raw: string \| undefined \| null, isMac: boolean) => string` | Formatea un atajo con símbolos de macOS (`⌃`, `⌥`, `⇧`, `⌘`, concatenados) o `Ctrl+Meta+Alt+Shift+<Tecla>`. Etiquetas: `escape` → `Esc`, `enter` → `↵`, `' '` → `Space`, flechas → `↑`/`↓`/`←`/`→`, `backspace` → `⌫`, `delete` → `Del`, `tab` → `Tab`. Devuelve `''` si es inválido. |
| `isEditableEventTarget` | `function` | `(target: EventTarget \| null) => boolean` | Devuelve `true` si `target` es `INPUT`, `TEXTAREA`, `SELECT`, tiene `isContentEditable === true` o está dentro de `[contenteditable="true"], [contenteditable=""]`. |

---

### Tipos e Interfaces

| Símbolo | Tipo | Definición / Miembros |
| --- | --- | --- |
| `CoCommandTriggerSource` | `type` | `'shortcut' \| 'palette' \| 'api'` |
| `CoCommandScope` | `type` | `'global' \| 'modal' \| (string & {})` |
| `CoCommandExecutionContext` | `interface` | `{ readonly command: CoCommand; readonly signal: AbortSignal; readonly triggeredBy: CoCommandTriggerSource }` |
| `CoCommandModalAction<TData = unknown>` | `interface` | `{ readonly type: 'modal'; readonly component?: Type<unknown>; readonly loadComponent?: () => Promise<Type<unknown>>; readonly data?: TData \| (() => TData); readonly dialogConfig?: Omit<MatDialogConfig<TData>, 'data'> }` |
| `CoCommandNavigateAction` | `interface` | `{ readonly type: 'navigate'; readonly commands: readonly unknown[]; readonly extras?: NavigationExtras }` |
| `CoCommandCancelAction` | `interface` | `{ readonly type: 'cancel'; readonly controller?: AbortController \| (() => AbortController \| null \| undefined); readonly targetCommandId?: string; readonly reason?: unknown }` |
| `CoCommandCallbackAction` | `interface` | `{ readonly type: 'callback'; readonly run: (ctx: CoCommandExecutionContext) => void \| Promise<void> }` |
| `CoCommandAction` | `type` | `CoCommandModalAction \| CoCommandNavigateAction \| CoCommandCancelAction \| CoCommandCallbackAction` |
| `CoCommand` | `interface` | `{ readonly id: string; readonly label: string; readonly description?: string; readonly group?: string; readonly icon?: MaterialIcon; readonly keywords?: readonly string[]; readonly shortcut?: string; readonly enabled?: boolean \| (() => boolean); readonly allowInInputs?: boolean; readonly scope?: CoCommandScope; readonly priority?: number; readonly action: CoCommandAction }` |
| `CoCommandRegisterOptions` | `interface` | `{ readonly destroyRef?: DestroyRef; readonly autoCleanup?: boolean }` |
| `CoCommandConflict` | `interface` | `{ readonly shortcut: string; readonly scope: string; readonly commandIds: readonly string[] }` |
| `CoCommandExecutionResult` | `interface` | `{ readonly id: string; readonly executed: boolean; readonly reason?: 'not-found' \| 'disabled' \| 'aborted' \| 'error'; readonly error?: unknown }` |
| `CoCommandsConfig` | `interface` | `{ readonly paletteShortcut?: string \| null; readonly palettePlaceholder?: string; readonly paletteEmptyMessage?: string; readonly paletteAriaLabel?: string; readonly paletteWidth?: string; readonly color?: string \| null }` |
| `CoCommandPaletteDialogData` | `interface` | `{ readonly placeholder: string; readonly emptyMessage: string; readonly ariaLabel: string }` (subconjunto exportado; el diálogo inyecta `CoCommandPaletteDialogContext`) |
| `CoCommandPaletteDialogContext` | `interface` | `{ readonly placeholder: string; readonly emptyMessage: string; readonly ariaLabel: string; readonly getCommands: () => readonly CoCommand[]; readonly isEnabled: (command: CoCommand) => boolean; readonly isRunning: (id: string) => boolean; readonly formatShortcut: (shortcut?: string) => string; readonly execute: (id: string) => Promise<CoCommandExecutionResult>; readonly color?: string \| null }` |
| `NormalizedShortcut` | `interface` | `{ readonly mod: boolean; readonly ctrl: boolean; readonly meta: boolean; readonly alt: boolean; readonly shift: boolean; readonly key: string; readonly canonical: string }` |

---

## Ejemplos

### 1. Inicio Rápido — Registrar Comandos Globales y Mostrar el Botón Activador

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCommands, type CoCommand } from '@co-company/angular/components/commands';

const GLOBAL_COMMANDS: readonly CoCommand[] = [
  {
    id: 'nav.dashboard',
    label: 'Ir al Panel',
    description: 'Abre el resumen de métricas del espacio de trabajo',
    group: 'Navegación',
    icon: 'dashboard',
    keywords: ['inicio', 'resumen', 'kpi'],
    shortcut: 'mod+shift+d',
    action: {
      type: 'navigate',
      commands: ['/dashboard'],
    },
  },
  {
    id: 'workspace.new-report',
    label: 'Crear Informe Diario',
    group: 'Espacio de trabajo',
    icon: 'add',
    shortcut: 'alt+n',
    action: {
      type: 'modal',
      loadComponent: () =>
        import('./create-report-dialog.component').then((m) => m.CreateReportDialog),
      data: () => ({
        // Usar TC39 Temporal en lugar de Date heredado
        reportDate: Temporal.Now.plainDateISO().toString(),
        createdAt: Temporal.Now.instant().toString(),
      }),
      dialogConfig: { width: '520px' },
    },
  },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideCommands(GLOBAL_COMMANDS, {
      paletteShortcut: 'mod+k',
      palettePlaceholder: 'Buscar comandos o páginas…',
      paletteEmptyMessage: 'No se encontraron comandos coincidentes.',
      paletteAriaLabel: 'Paleta de comandos del espacio de trabajo',
    }),
  ],
};
```

```ts
// app-header.component.ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoCommandTrigger } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCommandTrigger],
  template: `
    <header class="toolbar">
      <co-command-trigger
        label="Buscar"
        variant="outline"
        size="sm"
        placeholder="Ir a una vista o acción…"
      />
    </header>
  `,
})
export class AppHeader {}
```

### 2. Comandos por Componente, `enabled` Reactivo y Cancelación con `AbortSignal`

Cuando `register()` o `registerMany()` se invoca dentro de un contexto de inyección, `CoCommandService` asocia automáticamente la limpieza a `DestroyRef` y asigna `scope: 'modal'` si existe un `MatDialogRef`.

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CoCommandService } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-invoice-sync',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="runSync()">
      {{ syncing() ? 'Sincronizando…' : 'Sincronizar facturas' }}
    </button>
    @if (lastSyncStamp()) {
      <p>Última sincronización: {{ lastSyncStamp() }}</p>
    }
    @if (errorText()) {
      <p role="alert">{{ errorText() }}</p>
    }
  `,
})
export class InvoiceSyncComponent {
  private readonly commands = inject(CoCommandService);
  protected readonly syncing = signal(false);
  protected readonly lastSyncStamp = signal<string | null>(null);
  protected readonly errorText = signal<string | null>(null);

  constructor() {
    this.commands.registerMany([
      {
        id: 'invoices.sync',
        label: 'Sincronizar facturas',
        group: 'Facturación',
        icon: 'sync',
        shortcut: 'mod+shift+s',
        enabled: () => !this.syncing(),
        action: {
          type: 'callback',
          run: async ({ signal }) => {
            this.errorText.set(null);
            this.syncing.set(true);
            try {
              const res = await fetch('/api/invoices/sync', { method: 'POST', signal });
              if (!res.ok) {
                throw new Error(`La sincronización falló con HTTP ${res.status}`);
              }
              this.lastSyncStamp.set(Temporal.Now.zonedDateTimeISO('UTC').toString());
            } finally {
              this.syncing.set(false);
            }
          },
        },
      },
      {
        id: 'invoices.cancel-sync',
        label: 'Cancelar sincronización',
        group: 'Facturación',
        icon: 'cancel',
        shortcut: 'escape',
        allowInInputs: true,
        enabled: () => this.commands.isRunning('invoices.sync'),
        action: {
          type: 'cancel',
          targetCommandId: 'invoices.sync',
          reason: 'user-cancelled',
        },
      },
    ]);
  }

  protected async runSync(): Promise<void> {
    const result = await this.commands.execute('invoices.sync', 'api');
    if (!result.executed && result.reason === 'error') {
      this.errorText.set(String(result.error));
    }
    if (!result.executed && result.reason === 'aborted') {
      this.errorText.set('La sincronización fue cancelada.');
    }
  }
}
```

### 3. Prioridad de Ámbito Modal y Diagnóstico de Conflictos

Dentro de un `MatDialog`, los comandos reciben automáticamente `scope: 'modal'` y prevalecen sobre comandos `'global'` vinculados al mismo atajo (incluido `mod+k`).

```ts
import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { CoCommandService } from '@co-company/angular/components/commands';

@Component({
  selector: 'app-editor-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Presiona Ctrl+S / Cmd+S para guardar el borrador.</p>`,
})
export class EditorDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<EditorDialogComponent>);
  private readonly commands = inject(CoCommandService);

  constructor() {
    // Recibe automáticamente scope: 'modal' y se elimina al destruir el diálogo
    this.commands.register({
      id: 'editor-dialog.save',
      label: 'Guardar borrador',
      shortcut: 'mod+s',
      allowInInputs: true,
      priority: 10,
      action: {
        type: 'callback',
        run: () => {
          this.dialogRef.close({
            savedAt: Temporal.Now.instant().toString(),
          });
        },
      },
    });

    effect(() => {
      const collisions = this.commands.conflicts();
      if (collisions.length > 0) {
        console.warn('Conflictos de atajos detectados:', collisions);
      }
    });
  }
}
```

### 4. Tema Personalizado con `[color]`, Utilidades de Atajos y Notas de SSR/Zoneless

```ts
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  BROWSER_RESERVED_SHORTCUTS,
  CoCommandService,
  CoCommandTrigger,
  isReservedBrowserShortcut,
  parseShortcut,
} from '@co-company/angular/components/commands';

@Component({
  selector: 'app-themed-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCommandTrigger],
  template: `
    <!-- Color de acento propagado tanto al botón como al diálogo de la paleta -->
    <co-command-trigger
      label="Acciones"
      color="#0f766e"
      [shortcut]="safeShortcut"
    />
  `,
})
export class ThemedToolbarComponent {
  private readonly commandService = inject(CoCommandService);
  protected readonly safeShortcut: string;

  constructor() {
    const candidate = 'mod+shift+p';
    if (isReservedBrowserShortcut(candidate)) {
      throw new Error(
        `El atajo "${candidate}" está reservado. Total reservados: ${BROWSER_RESERVED_SHORTCUTS.size}`,
      );
    }
    const parsed = parseShortcut(candidate);
    this.safeShortcut = parsed?.canonical ?? 'mod+k';
    // Devuelve 'Ctrl+Shift+P' en SSR (isMac() devuelve false en servidor)
    void this.commandService.formatShortcut(this.safeShortcut);
  }
}
```

> **Notas sobre SSR y Zoneless:** `CoCommandService` comprueba `isPlatformBrowser(PLATFORM_ID)` antes de registrar listeners `keydown` en `document`, y `detectMacPlatform(false)` devuelve `false` en el servidor. Todos los componentes emplean `ChangeDetectionStrategy.OnPush` y Angular Signals (`signal`, `computed`), por lo que son compatibles con detección de cambios sin Zone.js (zoneless).
