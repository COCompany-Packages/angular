> **Idioma:** [English](./media-card.md) | **Español** · [README del paquete](../../README.es.md)

# `CoMediaCard` (`co-media-card`)

```ts
import {
  CoMediaCard,
  CoMediaCardActions,
  CoMediaCardAvatar,
  CoMediaCardContent,
  CoMediaCardHeader,
  CoMediaCardMedia,
  type CoMediaCardAction,
  type CoMediaCardActionEvent,
  type CoMediaCardMediaPosition,
  type CoMediaCardOverlayPosition,
  type CoMediaCardVariant,
} from '@co-company/angular/components/media-card';
```

## Descripción general

`CoMediaCard` es una tarjeta multimedia especializada compuesta sobre `CoCard` (`mat-card` M3 con `[flush]="true"`), `CoImage`, `CoAvatar`, `CoButton` y `CoSkeleton`. Ofrece:

- **4 variantes de diseño responsivas**: `full`, `media`, `overlay` y `horizontal`.
- **Apilamiento automático en contenedores estrechos**: `horizontal` utiliza *container queries* CSS (`@container co-media-card (max-width: 480px)`) junto con un respaldo `@media (max-width: 640px)` para apilarse verticalmente con multimedia en proporción `16 / 9`.
- **Skeletons *zero-CLS*** cuando `[loading]="true"`, alineados con el avatar, encabezado, medio, cuerpo y acciones.
- **Secciones opcionales y proyección tipada de contenido** mediante cinco directivas marcadoras standalone (`CoMediaCardAvatar`, `CoMediaCardHeader`, `CoMediaCardMedia`, `CoMediaCardContent`, `CoMediaCardActions`) además del slot por defecto.
- **Controles delegados a `CoImage`**: respaldos progresivos, prioridad/tamaños de `NgOptimizedImage`, timeouts, disuasión opt-in (`imageProtected` / `imageProtection`) y descarga opcional (`imageDownloadable`).
- **Botones de acción tipados** con contraste tipo cristal (*glass*) automático en tarjetas `overlay` para acciones que no sean `solid` ni `danger`.

Úsala para artículos, elementos de catálogo, casos de estudio, perfiles destacados, banners o tarjetas de audio/video con imagen y acciones estructuradas.

> **Requisito importante para los slots:** Los slots nombrados se detectan mediante `contentChild(...)`. **Debes** importar la directiva correspondiente (`CoMediaCardAvatar`, `CoMediaCardHeader`, `CoMediaCardMedia`, `CoMediaCardContent`, `CoMediaCardActions`) en el arreglo `imports` del componente consumidor para que el slot se detecte y reemplace el renderizado por defecto.

> **Nota sobre detección de cambios, SSR y modo zoneless:** `CoMediaCard` es `standalone: true`, utiliza `ChangeDetectionStrategy.OnPush` y se basa únicamente en Signals (`input()`, `output()`, `contentChild()`, `computed()`). Es seguro para SSR, componentes padre `OnPush` y aplicaciones Angular *zoneless*.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Descripción |
| --- | --- | --- |
| `CoMediaCard` | Clase (`@Component`) | Componente compuesto de tarjeta multimedia (`co-media-card`). |
| `CoMediaCardAvatar` | Clase (`@Directive`) | Directiva marcadora (`[coMediaCardAvatar]`) que reemplaza el avatar por defecto. |
| `CoMediaCardHeader` | Clase (`@Directive`) | Directiva marcadora (`[coMediaCardHeader]`) que reemplaza el bloque título/subtítulo. |
| `CoMediaCardMedia` | Clase (`@Directive`) | Directiva marcadora (`[coMediaCardMedia]`) que reemplaza el `CoImage` por defecto. |
| `CoMediaCardContent` | Clase (`@Directive`) | Directiva marcadora (`[coMediaCardContent]`) para proyectar contenido en el cuerpo. |
| `CoMediaCardActions` | Clase (`@Directive`) | Directiva marcadora (`[coMediaCardActions]`) para proyectar acciones adicionales o personalizadas. |
| `CoMediaCardVariant` | Tipo | `'full' \| 'media' \| 'overlay' \| 'horizontal'`. |
| `CoMediaCardOverlayPosition` | Tipo | `'top' \| 'center' \| 'bottom'`. |
| `CoMediaCardMediaPosition` | Tipo | `'start' \| 'end'`. |
| `CoMediaCardAction<TPayload = unknown>` | Interfaz | Descriptor declarativo de botón de acción. |
| `CoMediaCardActionEvent<TPayload = unknown>` | Interfaz | Carga útil emitida por `actionClick`. |

### Variantes de diseño

| Variante | Orden visual / Comportamiento |
| --- | --- |
| `'full'` *(por defecto)* | Encabezado (avatar, título, subtítulo) → medio borde a borde → cuerpo → acciones. |
| `'media'` | Medio borde a borde → encabezado → cuerpo → acciones. |
| `'overlay'` | El medio ocupa toda la tarjeta detrás de un degradado (`scrim`: `top`, `center` o `bottom`), con encabezado, cuerpo y acciones encima. Por defecto los botones usan `'outline'` con efecto cristal. |
| `'horizontal'` | El medio se ubica junto a la columna de contenido (`mediaPosition`: `'start'` o `'end'`). Se apila verticalmente si el contenedor mide `<= 480px` o la ventana mide `<= 640px`. |

### Tipos e interfaces

#### `CoMediaCardVariant`, `CoMediaCardOverlayPosition`, `CoMediaCardMediaPosition`

```ts
export type CoMediaCardVariant = 'full' | 'media' | 'overlay' | 'horizontal';
export type CoMediaCardOverlayPosition = 'top' | 'center' | 'bottom';
export type CoMediaCardMediaPosition = 'start' | 'end';
```

#### `CoMediaCardAction<TPayload = unknown>`

```ts
export interface CoMediaCardAction<TPayload = unknown> {
  readonly id: string;
  readonly label: string;
  readonly icon?: MaterialIcon;
  readonly variant?: CoButtonVariant;
  readonly shape?: CoButtonShape;
  readonly size?: CoButtonSize;
  readonly disabled?: boolean;
  readonly loading?: boolean;
  readonly ariaLabel?: string;
  readonly payload?: TPayload;
}
```

| Propiedad | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | *(requerido)* | Clave única usada en `@for (item of actions(); track item.id)`. |
| `label` | `string` | *(requerido)* | Texto visible del botón. |
| `icon` | `MaterialIcon` | `null` | Nombre opcional de Material Icon para `CoButton`. |
| `variant` | `CoButtonVariant` | `'outline'` (en `'overlay'`) / `'ghost'` (otras) | Estilo visual del botón. |
| `shape` | `CoButtonShape` | `'default'` | Forma del botón enviada a `CoButton`. |
| `size` | `CoButtonSize` | `'sm'` | Tamaño del botón enviado a `CoButton`. |
| `disabled` | `boolean` | `false` | Deshabilita el botón. |
| `loading` | `boolean` | `false` | Muestra indicador de carga en el botón. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible opcional. |
| `payload` | `TPayload` | `undefined` | Datos de dominio tipados devueltos en `actionClick`. |

#### `CoMediaCardActionEvent<TPayload = unknown>`

```ts
export interface CoMediaCardActionEvent<TPayload = unknown> {
  readonly action: CoMediaCardAction<TPayload>;
  readonly event: MouseEvent;
}
```

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-media-card` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `CoCard`, `CoImage`, `CoAvatar`, `CoButton`, `CoSkeleton` |
| Display del host | `display: block; width: 100%; container-type: inline-size; container-name: co-media-card;` |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `variant` | `CoMediaCardVariant` | `'full'` | Variante de diseño (`'full' \| 'media' \| 'overlay' \| 'horizontal'`). |
| `elevated` | `boolean` | `false` | Reenviado a `[elevated]` de `CoCard` (apariencia `raised` y sombra). |
| `loading` | `boolean` | `false` | Añade `aria-busy="true"` y renderiza skeletons *zero-CLS* para medio, encabezado, cuerpo y acciones. |
| `overlayPosition` | `CoMediaCardOverlayPosition` | `'bottom'` | Alineación vertical y dirección del degradado en variante `'overlay'`. |
| `mediaPosition` | `CoMediaCardMediaPosition` | `'start'` | Ubica el medio al inicio o al final en variante `'horizontal'`. |
| `actionsAlign` | `'start' \| 'end'` | `'start'` | Alineación horizontal de la fila de botones (`justify-content: flex-end` para `'end'`). |
| `avatarSrc` | `string` | `''` | URL opcional para el `CoAvatar` del encabezado. |
| `avatarName` | `string` | `''` | Nombre para iniciales de `CoAvatar` (respalda con `title()` si hay `avatarSrc`). |
| `avatarSize` | `CoAvatarSize` | `'md'` | Tamaño enviado a `CoAvatar`. |
| `avatarPresence` | `CoAvatarPresence` | `null` | Indicador opcional de presencia para `CoAvatar`. |
| `title` | `string` | `''` | Título opcional (`<h3 class="co-mc-title">`). |
| `subtitle` | `string` | `''` | Subtítulo opcional (`<p class="co-mc-subtitle">`). |
| `description` | `string` | `''` | Descripción opcional (`<p class="co-mc-description">`). |
| `imageSrc` | `string \| null \| undefined` | `null` | URL principal delegada a `CoImage`. |
| `imageAlt` | `string` | `''` | Texto alternativo de la imagen. Si está vacío usa `title()` o `'Card media'`. |
| `imageFallbackSrc` | `string \| null \| undefined` | `undefined` | URL secundaria delegada a `CoImage` (hereda `CO_IMAGE_CONFIG.fallbackSrc` si se omite). |
| `imageFallbackText` | `string \| null \| undefined` | `undefined` | Texto de respaldo si ambas imágenes fallan (hereda `CO_IMAGE_CONFIG.fallbackText` si se omite). |
| `aspectRatio` | `ImageAspectRatio` | `'16 / 9'` | Preset estático de relación de aspecto (`'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'`) reservado en tarjeta (`'overlay'`), skeleton (no overlay) y `CoImage` (no overlay ni horizontal). |
| `objectFit` | `ImageObjectFit` | `'cover'` | Ajuste `object-fit` reenviado a `CoImage`. |
| `objectPosition` | `string` | `'center'` | Posición `object-position` reenviada a `CoImage`. |
| `imagePriority` | `boolean` | `false` | Reenvía `[priority]` LCP a `CoImage`. |
| `imageSizes` | `string \| undefined` | `undefined` | Reenvía `[sizes]` responsive a `CoImage`. |
| `imageOptimized` | `boolean` | `true` | Habilita/deshabilita `NgOptimizedImage` en `CoImage`. |
| `imageTimeoutMs` | `number \| null` | `null` | Timeout opcional de carga en milisegundos. |
| `imageProtected` | `boolean` | `false` | Activa el preset de disuasión completo en `CoImage` (prevalece sobre `imageDownloadable`). |
| `imageProtection` | `CoImageProtectionOptions \| null` | `null` | Banderas granulares `blockContextMenu`, `blockDrag`, `blockSelection` y `blockLongPress` para `CoImage`. |
| `imageDownloadable` | `boolean` | `false` | Muestra botón flotante de descarga en `CoImage` salvo si `imageProtected` es `true`. |
| `imageDownloadFilename` | `string` | `''` | Nombre explícito del archivo descargado. |
| `imageDownloadAriaLabel` | `string` | `'Download image'` | Etiqueta accesible del botón de descarga. |
| `actions` | `readonly CoMediaCardAction[]` | `[]` | Arreglo de botones de acción declarativos en el pie de la tarjeta. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados. |

### Outputs

| Output | Tipo de payload | Descripción |
| --- | --- | --- |
| `actionClick` | `CoMediaCardActionEvent` | Emite `{ action, event }` al pulsar un botón de acción. |
| `imageStageChange` | `ImageStage` | Reemite `CoImage.stageChange`. |
| `imageError` | `{ readonly failedSrc: string; readonly reason: string }` | Reemite `CoImage.loadFailed`. |
| `imageDownload` | `CoImageDownloadEvent` | Reemite `CoImage.downloadRequested`. |

### Métodos públicos

`CoMediaCard` no expone métodos públicos.

### Slots de contenido proyectado (`ng-content`)

| Selector | Directiva requerida | Ubicación y comportamiento |
| --- | --- | --- |
| `[coMediaCardAvatar]` | `CoMediaCardAvatar` | Reemplaza el `CoAvatar` por defecto dentro de `.co-mc-header`. |
| `[coMediaCardHeader]` | `CoMediaCardHeader` | Reemplaza el bloque `title` / `subtitle` dentro de `.co-mc-header`. |
| `[coMediaCardMedia]` | `CoMediaCardMedia` | Reemplaza el `CoImage` por defecto dentro de `.co-mc-media` (útil para `<video>`, reproductores, mapas o gráficas). |
| `[coMediaCardContent]` | `CoMediaCardContent` | Proyectado dentro de `.co-mc-body` justo después de `description`. |
| *(por defecto)* | Ninguna | Proyectado dentro de `.co-mc-body` justo después de `[coMediaCardContent]`. |
| `[coMediaCardActions]` | `CoMediaCardActions` | Proyectado dentro de `.co-mc-actions` después de los botones generados desde `actions`. |

### Propiedades CSS personalizadas (`--co-*`)

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-media-card-bg` | `var(--co-card-bg)` | `var(--co-surface-layer-1, #ffffff)` | Fondo de superficie (reenviado a `--co-card-bg`). |
| `--co-media-card-border` | `var(--co-card-border)` | `var(--co-border-subtle, #deded9)` | Color de borde (reenviado a `--co-card-border`). |
| `--co-media-card-radius` | `var(--co-radius-lg)` | `var(--co-radius-lg, 10px)` | Radio exterior (reenviado a `--co-card-radius`). |
| `--co-media-card-text` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Color de título y texto principal. |
| `--co-media-card-muted` | `var(--co-text-secondary)` | `var(--co-text-secondary, #4a4a46)` | Color de subtítulo y descripción. |
| `--co-media-card-font` | `var(--co-font-sans)` | `system-ui, sans-serif` | Familia tipográfica de la tarjeta. |
| `--co-media-card-media-width` | *(sin definir)* | `32%` | Ancho objetivo de la columna multimedia en variante `horizontal`, acotado entre `180px` y `280px`. |
| `--co-media-card-overlay-min-height` | *(sin definir)* | `260px` | Altura mínima de tarjetas `overlay`. |
| `--co-media-card-overlay-scrim` | `rgba(15, 15, 14, 0.78)` | `rgba(15, 15, 14, 0.84)` (`top`/`bottom`), `0.78` (`center`) | Color base del degradado `scrim` de contraste en variante `overlay`. |
| `--co-media-card-overlay-text` | `#f6f6f6` | `#f6f6f6` | Color de título y texto en tarjetas `overlay`. |
| `--co-media-card-overlay-muted` | `rgba(246, 246, 246, 0.84)` | `rgba(246, 246, 246, 0.86)` | Color de subtítulo y descripción en tarjetas `overlay`. |

Internamente, `CoMediaCard` también define `--co-img-border: transparent`, `--co-skeleton-radius: 0` y `--co-img-height: 100%` en modos `horizontal` y `overlay`. En tarjetas `overlay`, los botones que no son `solid` ni `danger` reciben sobrescrituras `--co-btn-*` con efecto cristal.

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Tarjeta editorial (`full`) con acciones tipadas

```ts
import { Component, signal } from '@angular/core';
import {
  CoMediaCard,
  type CoMediaCardAction,
  type CoMediaCardActionEvent,
} from '@co-company/angular/components/media-card';

interface ArticleActionPayload {
  readonly slug: string;
}

@Component({
  selector: 'app-article-card',
  standalone: true,
  imports: [CoMediaCard],
  template: `
    <co-media-card
      variant="full"
      [elevated]="true"
      avatarName="Clara Mendoza"
      title="Patrones multimedia zero-CLS"
      subtitle="Publicado el {{ publishedOn }}"
      imageSrc="https://cdn.example.com/articles/zero-cls.webp"
      imageAlt="Diagrama de arquitectura mostrando proporciones reservadas"
      description="Cómo las reservas de aspect-ratio y la decodificación progresiva eliminan saltos visuales."
      [actions]="actions"
      actionsAlign="end"
      (actionClick)="handleAction($event)"
    />
    @if (lastAction()) {
      <p>Última acción: {{ lastAction() }}</p>
    }
  `,
})
export class ArticleCardComponent {
  readonly publishedOn = Temporal.PlainDate.from('2026-12-18').toString();
  readonly lastAction = signal('');

  readonly actions: readonly CoMediaCardAction<ArticleActionPayload>[] = [
    { id: 'save', label: 'Guardar', icon: 'bookmark', payload: { slug: 'zero-cls' } },
    { id: 'read', label: 'Leer más', variant: 'solid', payload: { slug: 'zero-cls' } },
  ];

  handleAction(event: CoMediaCardActionEvent): void {
    const payload = event.action.payload as ArticleActionPayload | undefined;
    this.lastAction.set(`${event.action.id} (${payload?.slug ?? 'desconocido'})`);
  }
}
```

### 2. Tarjeta `overlay` con protección parcial y descarga controlada

```ts
import { Component } from '@angular/core';
import { CoMediaCard } from '@co-company/angular/components/media-card';

@Component({
  selector: 'app-featured-case-study',
  standalone: true,
  imports: [CoMediaCard],
  template: `
    <co-media-card
      variant="overlay"
      overlayPosition="bottom"
      aspectRatio="4 / 3"
      title="Despliegue del sistema de diseño v2"
      subtitle="Caso de estudio técnico"
      description="Tokens dinámicos unificados en modo claro y oscuro sin recompilar la librería."
      imageSrc="https://cdn.example.com/cases/design-system-v2.webp"
      imageAlt="Panel de tokens del sistema de diseño"
      [imagePriority]="true"
      [imageProtection]="{ blockContextMenu: true, blockDrag: true }"
      [imageDownloadable]="true"
      imageDownloadFilename="design-system-v2-portada.webp"
      [actions]="[
        { id: 'preview', label: 'Vista previa' },
        { id: 'open', label: 'Abrir caso', variant: 'solid', icon: 'arrow_forward' }
      ]"
      (imageError)="onImageError($event)"
    />
  `,
})
export class FeaturedCaseStudyComponent {
  onImageError(err: { readonly failedSrc: string; readonly reason: string }): void {
    console.warn('Error en portada del caso de estudio:', err.failedSrc, err.reason);
  }
}
```

### 3. Variante `horizontal` con proyección personalizada

Importa las directivas marcadoras para que `CoMediaCard` detecte cada slot:

```ts
import { Component, signal } from '@angular/core';
import { CoBadge, CoButton } from '@co-company/angular/components/ui';
import {
  CoMediaCard,
  CoMediaCardActions,
  CoMediaCardContent,
  CoMediaCardHeader,
  CoMediaCardMedia,
} from '@co-company/angular/components/media-card';

@Component({
  selector: 'app-podcast-episode-card',
  standalone: true,
  imports: [
    CoMediaCard,
    CoMediaCardHeader,
    CoMediaCardMedia,
    CoMediaCardContent,
    CoMediaCardActions,
    CoBadge,
    CoButton,
  ],
  template: `
    <co-media-card
      variant="horizontal"
      mediaPosition="end"
      color="#7c3aed"
      [loading]="isLoading()"
      style="--co-media-card-media-width: 36%;"
    >
      <div coMediaCardMedia style="width: 100%; height: 100%; display: grid; place-items: center; background: var(--co-accent-subtle);">
        <co-badge text="AUDIO · 28 MIN" variant="info" />
      </div>

      <div coMediaCardHeader>
        <h3 style="margin: 0;">Episodio 14: Signals en producción</h3>
        <span style="font-size: 0.78rem; color: var(--co-text-secondary);">
          Grabado el {{ recordedAt }}
        </span>
      </div>

      <div coMediaCardContent>
        <p style="margin: 0;">Análisis profundo de detección zoneless y seguridad en hidratación SSR.</p>
      </div>

      <div coMediaCardActions>
        <co-button variant="solid" size="sm" icon="play_arrow">Escuchar ahora</co-button>
      </div>
    </co-media-card>
  `,
})
export class PodcastEpisodeCardComponent {
  readonly isLoading = signal(false);
  readonly recordedAt = Temporal.PlainDate.from('2026-12-20').toString();
}
```
