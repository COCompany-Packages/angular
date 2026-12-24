# `@co-company/angular/components/image`

Componente de imagen accesible y libre de saltos de diseño (**zero-CLS**) con manejo progresivo de fallos en cascada: imagen principal → imagen secundaria de respaldo (`fallbackSrc`) → texto centrado configurable (`fallbackText`), manteniendo estrictamente la relación de aspecto y animando un esqueleto shimmer durante la carga.

```ts
import {
  CoFallbackImage,
  type FallbackImageStage,
  type ImageObjectFit,
} from '@co-company/angular/components/image';
```

---

## `CoFallbackImage`

- **Selector:** `co-fallback-image`
- **Importación:** `@co-company/angular/components/image`
- **Standalone:** Sí (`ChangeDetectionStrategy.OnPush`)
- **Logging:** Inyecta opcionalmente `CO_LOGGER` (`@co-company/angular/services`) para registrar advertencias cuando falla una carga o se agota `timeoutMs`.

Detecta fallos por evento `error`, tiempo máximo excedido (`timeoutMs`) o rechazo de `img.decode()`. Si falla `src`, intenta automáticamente cargar `fallbackSrc`; si este tampoco carga o no se proporcionó, renderiza un bloque accesible con `role="img"` mostrando `fallbackText` (o `alt` / `'Image unavailable'`).

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `src` | `string \| null \| undefined` | `null` | URL principal de la imagen a mostrar. |
| `fallbackSrc` | `string \| null \| undefined` | `null` | URL secundaria a intentar si falla la imagen principal. |
| `fallbackText` | `string` | `''` | Texto centrado mostrado cuando ninguna imagen puede cargarse. Si está vacío, usa `alt` y finalmente `'Image unavailable'`. |
| `alt` | `string` | `''` | Texto alternativo accesible de la imagen (`alt` en `<img>` y `aria-label` en el estado de texto). |
| `aspectRatio` | `string` | `'16 / 9'` | Relación de aspecto CSS reservada desde el primer render para evitar CLS (por ejemplo `'1 / 1'`, `'4 / 3'`, `'21 / 9'`). |
| `width` | `string \| null` | `null` | Ancho CSS explícito del contenedor; si es `null`, ocupa `'100%'`. |
| `borderRadius` | `string` | `'var(--co-radius-md, 8px)'` | Radio de borde aplicado al marco de la imagen. |
| `objectFit` | `ImageObjectFit` (`'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'`) | `'cover'` | Modo de ajuste `object-fit` de la imagen dentro del marco. |
| `loading` | `'lazy' \| 'eager'` | `'lazy'` | Estrategia de carga nativa del navegador (`loading` en `<img>`). |
| `decoding` | `'async' \| 'sync' \| 'auto'` | `'async'` | Estrategia de decodificación del navegador (`decoding` en `<img>`). |
| `timeoutMs` | `number \| null` | `null` | Tiempo máximo opcional en milisegundos; si la imagen sigue cargando al vencerse, dispara el respaldo con razón `'timeout'`. |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `stageChange` | `FallbackImageStage` (`'loading' \| 'primary' \| 'secondary' \| 'text'`) | — | Se emite cada vez que cambia la etapa visual del componente. |
| `loadFailed` | `{ readonly failedSrc: string; readonly reason: string }` | — | Se emite cuando falla una URL, indicando la fuente fallida y la causa (`'error-event'`, `'decode-failed'` o `'timeout'`). |

### Señales y propiedades públicas

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `stage` | `WritableSignal<FallbackImageStage>` | `'loading'` | Etapa actual de renderizado (`'loading'`, `'primary'`, `'secondary'` o `'text'`). |
| `activeSrc` | `Signal<string>` | `''` | URL actualmente asignada al elemento `<img>`. |
| `resolvedFallbackText` | `Signal<string>` | `'Image unavailable'` | Texto final calculado para el estado `'text'`. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-surface-layer-2` | Color CSS | `#f1f5f9` | Fondo del marco, del shimmer base y del contenedor de texto de respaldo. |
| `--co-surface-layer-3` | Color CSS | `#e2e8f0` | Brillo intermedio de la animación shimmer durante la carga. |
| `--co-border-subtle` | Color CSS | `#e2e8f0` | Borde del contenedor de imagen. |
| `--co-text-primary` | Color CSS | `#0f172a` | Color del texto de respaldo centrado. |
| `--co-radius-md` | Longitud CSS | `8px` | Radio de borde por defecto del marco. |

---

## Tipos exportados

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `FallbackImageStage` | `'loading' \| 'primary' \| 'secondary' \| 'text'` | — | Etapas del ciclo de vida visual de `CoFallbackImage`. |
| `ImageObjectFit` | `'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'` | — | Valores permitidos para `objectFit`. |

---

## Ejemplo práctico completo

```ts
import { Component, signal } from '@angular/core';
import {
  CoFallbackImage,
  type FallbackImageStage,
} from '@co-company/angular/components/image';

@Component({
  selector: 'app-product-banner',
  standalone: true,
  imports: [CoFallbackImage],
  template: `
    <co-fallback-image
      [src]="primaryUrl()"
      fallbackSrc="/assets/placeholders/product-default.webp"
      fallbackText="Vista previa no disponible"
      alt="Fotografía del dispositivo"
      aspectRatio="16 / 9"
      width="420px"
      borderRadius="var(--co-radius-lg)"
      objectFit="cover"
      loading="lazy"
      decoding="async"
      [timeoutMs]="4000"
      (stageChange)="stage.set($event)"
      (loadFailed)="onImageFailed($event)"
    />
    <p>Etapa actual: {{ stage() }}</p>
  `,
})
export class ProductBannerComponent {
  readonly primaryUrl = signal('https://cdn.example.com/media/banner-hero.webp');
  readonly stage = signal<FallbackImageStage>('loading');

  onImageFailed(info: { failedSrc: string; reason: string }): void {
    console.warn(`Imagen fallida (${info.reason}):`, info.failedSrc);
  }
}
```
