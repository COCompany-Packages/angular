# `@co-company/angular/components/context-menu`

Sistema de menú contextual (clic derecho) reutilizando `CoMenuPanel` y las acciones de `CoCommandService` (`@co-company/angular/components/commands`), con resolución jerárquica por ancestros, opciones persistentes por ámbito, edición completa de texto/inputs vía Clipboard API y respeto a imágenes protegidas.

```ts
import {
  CoContextMenuDirective,
  CoContextMenuService,
  provideContextMenu,
  type CoContextMenuContext,
  type CoContextMenuItem,
} from '@co-company/angular/components/context-menu';
```

---

## Configuración global con `provideContextMenu()`

```ts
import { provideContextMenu } from '@co-company/angular/components/context-menu';

export const appConfig = {
  providers: [
    provideContextMenu(
      {
        shiftBypassNative: true,
        longPressMs: 520,
        enableTextEditing: true,
        persistentScope: '[data-app-surface]',
      },
      [
        {
          id: 'ctx-open-palette',
          label: 'Abrir paleta de comandos',
          icon: 'search',
          shortcut: 'mod+k',
          commandId: 'global-lazy-modal',
        },
      ],
    ),
  ],
};
```

---

## Registro contextual en cualquier elemento con `[coContextMenu]`

```html
<div [coContextMenu]="parentItems" [coContextMenuData]="sectionData">
  <!-- Botón con opciones propias (hereda las del padre) -->
  <co-button
    [coContextMenu]="buttonItems"
    [coContextMenuData]="row"
    coContextMenuMode="inherit"
  >
    Botón con menú contextual
  </co-button>

  <!-- Hermano sin registro: recibe solo heredadas + persistentes, nunca las del hermano -->
  <co-button variant="outline">Botón sin opciones propias</co-button>
</div>
```

---

## Reglas clave

- **No bloquea el menú nativo globalmente**: solo llama a `preventDefault()` cuando existen opciones aplicables (contextuales, persistentes dentro de su ámbito o edición de texto).
- **`Shift + clic derecho`**: abre el menú nativo del navegador (`shiftBypassNative: true`).
- **Herencia y reemplazo**: `coContextMenuMode="inherit"` suma las opciones del padre; `coContextMenuMode="replace"` detiene la cadena en ese nodo.
- **Texto e inputs**:
  - Texto seleccionado → **Copiar**.
  - `input`, `textarea` y `contenteditable` → **Cortar, Copiar, Pegar y Seleccionar todo** (actualizan formularios Angular disparando `input` y respetan `maxlength`).
  - `readonly` → solo Copiar y Seleccionar todo. `disabled` → sin edición. `password` → nunca Copiar ni Cortar.
  - Si el navegador bloquea la Clipboard API o el contexto no es seguro, avisa sugiriendo `Ctrl+V` / `⌘V`.
- **Imágenes protegidas (`CoImage [protected]="true"`)**: nunca se ofrecen opciones de copiar ni descargar.
- **Accesibilidad y móvil**: soporte de tecla `ContextMenu`, `Shift+F10`, pulsación larga en móvil/iOS, navegación por flechas, submenús anidados y cierre automático al pulsar `Escape`, clic fuera, scroll, redimensionar o navegar.
