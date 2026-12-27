# `@co-company/angular/components/commands`

Sistema extensible de comandos y atajos de teclado para aplicaciones Angular 22+ con `MatDialog`, limpieza automática por `DestroyRef`, prioridad de contexto para modales, soporte SSR y formato de atajos adaptado al sistema operativo (`⌘K` en macOS, `Ctrl+K` en Windows/Linux).

```ts
import {
  CoCommandPaletteDialog,
  CoCommandService,
  CoCommandTrigger,
  provideCommands,
  type CoCommand,
  type CoCommandAction,
} from '@co-company/angular/components/commands';
```

---

## Registro global con `provideCommands()`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideCommands } from '@co-company/angular/components/commands';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideCommands(
      [
        {
          id: 'nav-reports',
          label: 'Ir a reportes',
          description: 'Abre el panel de métricas',
          group: 'Navegación',
          icon: 'bar_chart',
          shortcut: 'mod+shift+r',
          action: { type: 'navigate', commands: ['/reports'] },
        },
        {
          id: 'open-settings-modal',
          label: 'Configuración rápida',
          group: 'Aplicación',
          icon: 'tune',
          action: {
            type: 'modal',
            loadComponent: () =>
              import('./settings-dialog.component').then((m) => m.SettingsDialogComponent),
            data: () => ({ tab: 'general' }),
          },
        },
        {
          id: 'cancel-sync',
          label: 'Cancelar sincronización',
          group: 'Operaciones',
          icon: 'cancel',
          action: { type: 'cancel', targetCommandId: 'run-sync', reason: 'user-cancelled' },
        },
      ],
      {
        paletteShortcut: 'mod+k',
        palettePlaceholder: 'Escribe un comando o busca una acción…',
      },
    ),
  ],
};
```

---

## Registro desde un componente (con limpieza automática `DestroyRef`)

```ts
@Component({ /* ... */ })
export class EditorComponent {
  private readonly commands = inject(CoCommandService);
  private readonly canSave = signal(true);

  constructor() {
    // Al llamarse en contexto de inyección, se desregistra automáticamente al destruirse el componente.
    // Si este componente vive dentro de un MatDialog, su scope por defecto pasa a 'modal'
    // y tiene prioridad sobre atajos globales mientras el diálogo esté abierto.
    this.commands.register({
      id: 'editor-save',
      label: 'Guardar borrador',
      shortcut: 'mod+s',
      enabled: () => this.canSave(),
      action: {
        type: 'callback',
        run: async ({ signal }) => {
          await this.saveDraft(signal);
        },
      },
    });
  }
}
```

---

## Botón disparador (`co-command-trigger`)

Muestra automáticamente `⌘K` en macOS o `Ctrl+K` en Windows/Linux y abre la paleta en un `MatDialog`:

```html
<co-command-trigger label="Comandos" variant="outline" size="sm" />
```

---

## Reglas de teclado y seguridad

- **`mod+k`** se traduce a `Cmd+K` (`metaKey`) en macOS y `Ctrl+K` (`ctrlKey`) en Windows/Linux.
- **Inputs y composición**: ignora atajos cuando el foco está en `<input>`, `<textarea>`, `<select>` o `[contenteditable]` (salvo `allowInInputs: true`), ignora `event.repeat` y composición IME (`event.isComposing` / `keyCode === 229`).
- **Prioridad por contexto**: cuando hay un `MatDialog` abierto, los comandos con `scope: 'modal'` prevalecen sobre atajos globales.
- **Detección de conflictos**: `CoCommandService.conflicts()` expone colisiones en el mismo scope y registra advertencias en `CO_LOGGER`.
- **Atajos reservados del navegador**: combinaciones como `mod+w`, `mod+t`, `mod+n`, `mod+q`, `mod+r` y `mod+l` nunca se enlazan ni se prometen al usuario (se descarta el atajo y se registra advertencia).
