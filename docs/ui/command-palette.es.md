> **Idioma:** [English](./command-palette.md) | **Español** · [README del paquete](../../README.es.md)

# CoCommandPalette (`co-command-palette`)

```ts
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';
```

## Descripción general

`CoCommandPalette` es un lanzador modal global de comandos (`role="dialog"`, `aria-modal="true"`) activado por `Ctrl+K` / `Cmd+K` o mediante enlace bidireccional `[(open)]`. Ofrece filtrado instantáneo sin distinción de mayúsculas sobre etiquetas, descripciones, grupos y palabras clave, navegación completa por teclado (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), fondo difuminado con animaciones fluidas de entrada/salida (`190ms` al cerrar), insignias de grupo y atajo con `CoBadge`, soporte para `prefers-reduced-motion` y tematización por componente mediante `CoColorDirective` (`[color]`) y propiedades personalizadas CSS `--co-cmd-*`.

### Cuándo usarlo

- Navegación rápida, acciones y búsqueda global en paneles de control, consolas administrativas o apps de productividad.
- Flujos de usuario avanzado activados con `Ctrl+K` / `Cmd+K` junto a un botón de búsqueda en la barra superior.

---

## Referencia de API

### Metadatos del componente (`CoCommandPalette`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-command-palette` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (input expuesto: `color`) |
| Imports | `CoBadge`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |
| Enlace de formulario | No es un control de formulario — controla la visibilidad con `[(open)]` y escucha `(commandSelect)` |

### `CoCommandItem` (interfaz)

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | Sí | Identificador único del comando, usado como clave `track` en `@for`. |
| `label` | `string` | Sí | Etiqueta principal visible del comando. Incluida en el filtrado. |
| `group` | `string` | No | Categoría opcional mostrada como un `CoBadge` neutral. Incluida en el filtrado. |
| `description` | `string` | No | Línea descriptiva opcional debajo de la etiqueta. Incluida en el filtrado. |
| `icon` | `MaterialIcon` | No | Icono Material inicial opcional tintado con `--co-cmd-accent`. |
| `shortcut` | `string` | No | Insignia de atajo de teclado opcional (por ejemplo, `'G D'`, `'⌘⇧P'`). Se resalta con `--co-cmd-accent` cuando está activa. No participa en el filtrado. |
| `keywords` | `readonly string[]` | No | Alias adicionales de búsqueda evaluados sin distinción de mayúsculas. |
| `disabled` | `boolean` | No | Deshabilita la opción e impide que `execute()` emita `commandSelect` o cierre la paleta. Por defecto `false`. |

### Inputs y Model

| Nombre | Tipo de señal | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `open` | `model()` | `boolean` | `false` | Controla la visibilidad del diálogo (`[(open)]`). Al abrirse limpia `query`, reinicia `highlightedIndex` a `0` y enfoca el campo de búsqueda. |
| `commands` | `input()` | `readonly CoCommandItem[]` | `[]` | Lista de comandos disponibles para filtrar y mostrar. |
| `placeholder` | `input()` | `string` | `'Type a command or search…'` | Placeholder y `aria-label` del `<input>` de búsqueda. |
| `emptyMessage` | `input()` | `string` | `'No matching commands found.'` | Mensaje mostrado cuando el filtrado no arroja coincidencias. |
| `ariaLabel` | `input()` | `string` | `'Command palette'` | Atributo accesible `aria-label` del `<section>` del diálogo. |
| `enableGlobalShortcut` | `input()` | `boolean` | `true` | Habilita el atajo global `Ctrl+K` / `Cmd+K` en `document`. Nota: el cierre con `Escape` a nivel global de `document` también depende de esta bandera; presionar `Escape` dentro del `<input>` siempre cierra. |
| `color` | Input de `CoColorDirective` | `string \| null` | `null` | Sobrescritura de color CSS por componente que actualiza `--co-cmd-accent` y `--co-accent`. |

### Outputs

| Nombre | Tipo de payload | Descripción |
| --- | --- | --- |
| `commandSelect` | `CoCommandItem` | Se emite cuando el usuario hace clic en un comando habilitado o pulsa `Enter` sobre el comando resaltado habilitado. La paleta se cierra inmediatamente después. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `close` | `close(): void` | Establece `open` en `false`, iniciando la animación de salida (o desmontando de inmediato en SSR / movimiento reducido). |

### Interacciones de teclado

| Tecla | Ámbito | Comportamiento |
| --- | --- | --- |
| `Ctrl+K` / `Cmd+K` | Global (`document`) | Alterna `open` cuando `enableGlobalShortcut()` es `true`. Ejecuta `preventDefault()`. |
| `Escape` | Global (`document`, cuando `enableGlobalShortcut()` es `true` y está abierta) o input de búsqueda | Cierra la paleta. Ejecuta `preventDefault()`. |
| `ArrowDown` | Input de búsqueda | Mueve el resaltado al siguiente elemento filtrado, regresando al índice `0` al final. |
| `ArrowUp` | Input de búsqueda | Mueve el resaltado al elemento filtrado anterior, saltando al último índice desde `0`. |
| `Enter` | Input de búsqueda | Ejecuta el elemento resaltado actual (si existe y no está deshabilitado). |

### Tokens DI y funciones proveedoras

Ninguno específico para `CoCommandPalette`. Inyecta `PLATFORM_ID`, `DOCUMENT` y `DestroyRef`.

### Errores lanzados

`CoCommandPalette` no lanza errores personalizados.

### Propiedades personalizadas CSS

| Token | Fallback | Destino |
| --- | --- | --- |
| `--co-z-command` | `1400` | `z-index` de la capa raíz. |
| `--co-cmd-backdrop` | `var(--co-backdrop, rgba(15, 15, 14, 0.52))` | Color de fondo del overlay difuminado. |
| `--co-backdrop` | `rgba(15, 15, 14, 0.52)` | Fallback base de backdrop. |
| `--co-cmd-radius` | `var(--co-radius-lg, 10px)` | Radio de esquina del diálogo. |
| `--co-radius-lg` | `10px` | Fallback de radio grande. |
| `--co-cmd-border` | `var(--co-border-subtle, #deded9)` | Borde exterior del diálogo y divisor inferior de la búsqueda. |
| `--co-border-subtle` | `#deded9` | Fallback de borde sutil. |
| `--co-cmd-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo del diálogo. |
| `--co-surface-layer-1` | `#ffffff` | Fallback de superficie capa 1. |
| `--co-cmd-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto del diálogo y del input. |
| `--co-text-primary` | `#1d1d1b` | Fallback de texto primario. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.3)` | Sombra del diálogo. |
| `--co-cmd-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del diálogo. |
| `--co-font-sans` | `system-ui, sans-serif` | Fallback de fuente sans-serif. |
| `--co-cmd-muted` | `var(--co-text-secondary, #4a4a46)` | Color del icono de búsqueda, mensaje vacío y descripciones. |
| `--co-text-secondary` | `#4a4a46` | Fallback de texto secundario. |
| `--co-radius-sm` | `4px` | Radio de esquina de cada fila de comando. |
| `--co-cmd-surface` | `var(--co-surface-layer-2, #ecece9)` | Fondo de la fila resaltada / en hover. |
| `--co-surface-layer-2` | `#ecece9` | Fallback de superficie capa 2. |
| `--co-cmd-accent` | `var(--co-accent, #1652cc)` | Color de icono de comando y tintado del atajo activo. |
| `--co-accent` | `#1652cc` | Fallback de acento base. |

> **Sobrescritura del badge de atajo activo:** En `.co-cmd-item--active .co-cmd-shortcut`, el componente define `--co-badge-color`, `--co-badge-bg` y `--co-badge-border` derivados de `--co-cmd-accent`.

---

## Ejemplos

### 1. Inicio rápido (lanzador global `Ctrl+K` / `Cmd+K`)

```ts
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-shell-commands',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="paletteOpen.set(true)">Buscar (Ctrl+K)</button>

    <co-command-palette
      [(open)]="paletteOpen"
      placeholder="Escribe un comando o busca…"
      emptyMessage="No se encontraron comandos."
      [commands]="commands"
      (commandSelect)="runCommand($event)"
    />
  `,
})
export class ShellCommandsComponent {
  private readonly router = inject(Router);
  readonly paletteOpen = signal(false);

  readonly commands: readonly CoCommandItem[] = [
    {
      id: 'nav-dashboard',
      label: 'Ir al Panel',
      group: 'Navegación',
      description: 'Métricas generales y actividad reciente',
      icon: 'dashboard',
      shortcut: 'G D',
      keywords: ['inicio', 'resumen', 'kpi'],
    },
    {
      id: 'nav-invoices',
      label: 'Abrir Facturas',
      group: 'Navegación',
      icon: 'receipt_long',
      shortcut: 'G I',
      keywords: ['cobros', 'pagos'],
    },
    {
      id: 'act-export',
      label: 'Exportar reporte CSV',
      group: 'Acciones',
      icon: 'download',
      disabled: true,
    },
  ];

  runCommand(item: CoCommandItem): void {
    switch (item.id) {
      case 'nav-dashboard':
        void this.router.navigateByUrl('/dashboard');
        break;
      case 'nav-invoices':
        void this.router.navigateByUrl('/invoices');
        break;
    }
  }
}
```

### 2. Múltiples paletas (desactivar atajo global en instancia secundaria)

Cuando la aplicación ya monta una paleta global, configura `[enableGlobalShortcut]="false"` en la paleta contextual para evitar que `Ctrl+K` / `Cmd+K` abra ambas al mismo tiempo.

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-editor-actions',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="actionsOpen.set(true)">Acciones del documento</button>

    <co-command-palette
      #docPalette
      [(open)]="actionsOpen"
      [enableGlobalShortcut]="false"
      ariaLabel="Acciones del documento"
      placeholder="Filtrar acciones del documento…"
      emptyMessage="Ninguna acción coincide con tu búsqueda."
      [commands]="docCommands"
      (commandSelect)="handleDocAction($event)"
    />
  `,
})
export class EditorActionsComponent {
  readonly actionsOpen = signal(false);

  readonly docCommands: readonly CoCommandItem[] = [
    { id: 'duplicate', label: 'Duplicar documento', icon: 'content_copy', shortcut: '⌘D' },
    { id: 'archive', label: 'Archivar documento', icon: 'archive', keywords: ['ocultar', 'cerrar'] },
  ];

  handleDocAction(item: CoCommandItem): void {
    console.info('Acción de documento ejecutada:', item.id);
  }
}
```

### 3. Modo oscuro y tematización con `[color]`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCommandPalette, type CoCommandItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-dark-palette',
  standalone: true,
  imports: [CoCommandPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-theme">
      <co-command-palette
        color="#0891B2"
        [(open)]="open"
        [commands]="commands"
        (commandSelect)="selectedId.set($event.id)"
      />
    </div>
  `,
  styles: `
    .dark-theme {
      --co-cmd-bg: #161a20;
      --co-cmd-surface: #222832;
      --co-cmd-border: #2f3744;
      --co-cmd-text: #f3f4f6;
      --co-cmd-muted: #9ca3af;
      --co-cmd-backdrop: rgba(4, 6, 10, 0.72);
      --co-cmd-radius: 14px;
    }
  `,
})
export class DarkPaletteComponent {
  readonly open = signal(false);
  readonly selectedId = signal<string | null>(null);
  readonly commands: readonly CoCommandItem[] = [
    { id: 'sync', label: 'Sincronizar espacio', icon: 'sync', group: 'Sistema' },
    { id: 'theme', label: 'Cambiar tema', icon: 'contrast', group: 'Apariencia' },
  ];
}
```

### 4. Notas de SSR y Zoneless

- El listener global `keydown`, el enfoque automático del input (`setTimeout(..., 0)`) y la consulta `matchMedia('(prefers-reduced-motion: reduce)')` están protegidos con `isPlatformBrowser`, evitando efectos secundarios en SSR.
- La transición de salida (`190ms`) se omite automáticamente durante SSR y cuando el usuario prefiere movimiento reducido.
- Todos los temporizadores y listeners DOM se limpian automáticamente mediante `DestroyRef.onDestroy`.
