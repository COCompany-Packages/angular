> **Idioma:** [English](./copy-button.md) | **Español** · [README del paquete](../../README.es.md)

# CoCopyButton (`co-copy-button`)

```ts
import { CoCopyButton, type CoCopyVariant } from '@co-company/angular/components/ui';
```

## Descripción general

`CoCopyButton` copia texto al portapapeles mediante `CoClipboardService` y muestra confirmación visual temporal (cambiando el icono `content_copy` por `check` y aplicando `--co-copy-success` al borde y texto). Puede renderizarse como un botón compacto (`variant="button"`) o como un campo en línea de solo lectura con tipografía monoespaciada (`variant="field"`), y soporta tematización `[color]` mediante `CoColorDirective`.

### Cuándo usarlo

- Copiar llaves de API, tokens, enlaces para compartir, comandos CLI, números de factura o códigos de referencia.
- Mostrar una cadena enmascarada o abreviada (`displayText`) mientras se copia el valor completo (`value`).

---

## Referencia de API

### Tipos exportados

| Tipo | Definición | Descripción |
| --- | --- | --- |
| `CoCopyVariant` | `'button' \| 'field'` | Renderiza un botón independiente o un campo `<code>` en línea con botón de copiado integrado. |

### Metadatos del componente (`CoCopyButton`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-copy-button` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (input expuesto: `color`) |
| Imports | `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |
| Enlace de formulario | No es un control de formulario — provee `[value]` y opcionalmente escucha `(copiedChange)` |

### Inputs

| Nombre | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `value` | `string` (**requerido**) | — | Texto exacto que se copia al portapapeles. |
| `displayText` | `string` | `''` | Texto opcional mostrado dentro de `<code>` en `variant="field"`. Si está vacío, muestra `value()`. |
| `variant` | `CoCopyVariant` | `'button'` | Variante visual: `'button'` o `'field'`. |
| `label` | `string` | `'Copy'` | Texto y `aria-label` del botón en reposo. |
| `copiedLabel` | `string` | `'Copied'` | Texto y `aria-label` temporal tras copiar con éxito. |
| `showLabel` | `boolean` | `true` | Controla si se muestra la etiqueta en `variant="button"` (solo icono cuando es `false`). En `variant="field"` siempre se muestra. |
| `feedbackDurationMs` | `number` | `1600` | Duración (en milisegundos) antes de volver del estado copiado al estado normal. |
| `notifyMessage` | `string \| undefined` | `undefined` | Mensaje de éxito personalizado enviado como `{ successMessage }` a `CoClipboardService.copy()`. Si se omite, usa `'Copied to clipboard'`. |
| `color` | `string \| null` | `null` | Sobrescritura de color mediante `CoColorDirective` (actualiza `--co-accent` en hover). |

### Outputs

| Nombre | Tipo de payload | Descripción |
| --- | --- | --- |
| `copiedChange` | `boolean` | Emite `true` cuando `CoClipboardService.copy()` finaliza con éxito. Nota: no emite `false` si falla el copiado ni cuando expira el temporizador de confirmación. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `copy` | `copy(): Promise<boolean>` | Invoca `CoClipboardService.copy(this.value(), msg ? { successMessage: msg } : undefined)`. Devuelve `false` si falla o en SSR. Al tener éxito activa el estado copiado, emite `true`, reinicia cualquier temporizador previo y vuelve a `false` tras `feedbackDurationMs()`. |

### Tokens DI y funciones proveedoras

| Servicio / Token / Proveedor | Origen | Descripción |
| --- | --- | --- |
| `CoClipboardService` | `@co-company/angular/services` (`providedIn: 'root'`) | Usa `navigator.clipboard.writeText`, recurre como alternativa a un `<textarea>` oculto con `document.execCommand('copy')`, devuelve `false` en SSR y notifica si existe `CO_CLIPBOARD_NOTIFIER`. Mensajes por defecto: `'Copied to clipboard'` / `'Failed to copy to clipboard'`. |
| `CO_CLIPBOARD_NOTIFIER` | `@co-company/angular` | `InjectionToken<CoClipboardNotifier>` opcional (`{ notify(message: string, variant: ToastVariant): void }`) consumido por `CoClipboardService`. |
| `provideCoAngular({ clipboardNotifier })` | `@co-company/angular` | Helper de arranque para registrar un notificador global (toast/snackbar) para `CoClipboardService`. |

### Errores lanzados

`CoCopyButton` no lanza errores personalizados. Los errores tanto de `navigator.clipboard.writeText` como de `execCommand` se capturan dentro de `CoClipboardService.copy()`, que notifica `'Failed to copy to clipboard'` (si `CO_CLIPBOARD_NOTIFIER` está registrado) y devuelve `false`.

### Propiedades personalizadas CSS

| Token | Fallback | Destino |
| --- | --- | --- |
| `--co-copy-radius` | `var(--co-radius-md, 6px)` | Radio de esquina del campo y del botón. |
| `--co-radius-md` | `6px` | Fallback de radio mediano. |
| `--co-copy-border` | `var(--co-border-subtle, #deded9)` | Color de borde del campo y del botón. |
| `--co-border-subtle` | `#deded9` | Fallback de borde sutil. |
| `--co-copy-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo del contenedor en `variant="field"`. |
| `--co-surface-layer-2` | `#ecece9` | Fallback de superficie capa 2. |
| `--co-copy-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto del `<code>` y de los botones. |
| `--co-text-primary` | `#1d1d1b` | Fallback de texto primario. |
| `--co-copy-font` | `var(--co-font-mono, monospace)` | Familia tipográfica del `<code>` en `variant="field"`. |
| `--co-font-mono` | `monospace` | Fallback monoespaciado. |
| `--co-surface-layer-1` | `#ffffff` | Fondo del botón / disparador del campo. |
| `--co-font-sans` | `system-ui, sans-serif` | Fuente de la etiqueta del botón. |
| `--co-accent` | `#1652cc` | Color de borde en hover. |
| `--co-copy-success` | `var(--co-status-success, #15803d)` | Color de borde y texto durante la confirmación de copiado. |
| `--co-status-success` | `#15803d` | Fallback semántico de éxito. |

---

## Ejemplos

### 1. Inicio rápido (botón compacto y versión solo icono)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCopyButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-share-actions',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-copy-button
      [value]="shareUrl()"
      label="Copiar enlace"
      copiedLabel="Enlace copiado"
      notifyMessage="URL copiada al portapapeles"
      (copiedChange)="onCopied()"
    />

    <!-- Disparador compacto solo icono -->
    <co-copy-button
      [value]="shareUrl()"
      [showLabel]="false"
      label="Copiar enlace para compartir"
      [feedbackDurationMs]="2200"
    />
  `,
})
export class ShareActionsComponent {
  readonly shareUrl = signal('https://app.example.com/reports/q4-2026');

  onCopied(): void {
    console.info('Enlace copiado correctamente.');
  }
}
```

### 2. Variante de campo en línea enmascarada (`displayText` frente a `value`)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCopyButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-api-key-row',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-copy-button
      variant="field"
      [value]="secretKey()"
      displayText="co_live_••••••••••••8f3a"
      label="Copiar llave"
      copiedLabel="Copiada"
      notifyMessage="Llave de API copiada — mantenla privada."
    />
  `,
})
export class ApiKeyRowComponent {
  readonly secretKey = signal('co_live_a91f02b4c8d1e7f38f3a');
}
```

### 3. Notificador global y tema oscuro / `[color]`

```ts
import { ChangeDetectionStrategy, Component, viewChild } from '@angular/core';
import { provideCoAngular, type ToastVariant } from '@co-company/angular';
import { CoCopyButton } from '@co-company/angular/components/ui';

// Registrar una vez en app.config.ts para recibir notificaciones de CoCopyButton / CoClipboardService:
export const clipboardProviders = [
  provideCoAngular({
    clipboardNotifier: {
      notify(message: string, variant: ToastVariant) {
        console.log(`[${variant}] ${message}`);
      },
    },
  }),
];

@Component({
  selector: 'app-cli-snippet',
  standalone: true,
  imports: [CoCopyButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-snippet">
      <co-copy-button
        #cmdCopy
        variant="field"
        color="#38BDF8"
        value="pnpm --filter @co-company/angular build"
        label="Copiar"
        copiedLabel="Copiado"
      />
      <button type="button" (click)="runCopy()">Copiar programáticamente</button>
    </div>
  `,
  styles: `
    .dark-snippet {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: 10px;
      background: #14161a;
      --co-copy-bg: #1e2228;
      --co-surface-layer-1: #272c35;
      --co-copy-border: #333a45;
      --co-copy-text: #f3f4f6;
      --co-copy-success: #4ade80;
    }
  `,
})
export class CliSnippetComponent {
  private readonly cmdCopy = viewChild<CoCopyButton>('cmdCopy');

  async runCopy(): Promise<void> {
    const ok = await this.cmdCopy()?.copy();
    if (!ok) {
      console.warn('No se pudo acceder al portapapeles.');
    }
  }
}
```

### 4. Notas de SSR y Zoneless

- Llamar a `copy()` en el servidor devuelve `Promise<false>` de forma segura sin acceder a `navigator` ni a `document.body`.
- El temporizador de reinicio de confirmación se cancela automáticamente en `DestroyRef.onDestroy`.
- Como `copied` es una señal, las aplicaciones `OnPush` y zoneless actualizan el estado visual automáticamente al copiar y al restablecerse.
