# `@co-company/angular/components/media-card`

Card especializada en contenido multimedia (`co-media-card`) construida por **composición** sobre `CoCard` (`mat-card` M3), `CoImage`, `CoAvatar` y `CoButton`.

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

---

## Variantes

| Variante | Diseño |
| --- | --- |
| `full` | Encabezado (avatar, título, subtítulo), imagen edge-to-edge, descripción y barra de acciones. |
| `media` | Imagen superior, texto/descripción y botón (o acciones) debajo. |
| `overlay` | Texto y acciones sobre la imagen con degradado de contraste (`scrim`) y posición configurable (`top`, `center`, `bottom`). |
| `horizontal` | Imagen a un lado (`start` o `end`) y contenido al otro; se apila automáticamente en móvil/contenedores estrechos. |

---

## Inputs y Outputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `variant` | `'full' \| 'media' \| 'overlay' \| 'horizontal'` | `'full'` | Disposición visual de la card. |
| `elevated` | `boolean` | `false` | Activa elevación `raised` de `CoCard`. |
| `loading` | `boolean` | `false` | Renderiza skeletons zero-CLS mientras cargan los datos. |
| `overlayPosition` | `'top' \| 'center' \| 'bottom'` | `'bottom'` | Alineación del texto y degradado en variante `overlay`. |
| `mediaPosition` | `'start' \| 'end'` | `'start'` | Ubicación de la imagen en variante `horizontal`. |
| `actionsAlign` | `'start' \| 'end'` | `'start'` | Alineación de los botones de acción. |
| `avatarSrc` / `avatarName` | `string` | `''` | Avatar en el encabezado (opcional). |
| `title` / `subtitle` / `description` | `string` | `''` | Textos opcionales. |
| `imageSrc` / `imageAlt` / `imageFallbackSrc` / `imageFallbackText` | `string` | `''` | Fuente multimedia delegada a `CoImage`. |
| `aspectRatio` | `string` | `'16 / 9'` | Relación de aspecto reservada sin saltos de layout. |
| `objectFit` | `ImageObjectFit` | `'cover'` | Ajuste de la imagen. |
| `imageProtected` / `imageProtection` | `boolean` / `CoImageProtectionOptions` | `false` / `null` | Controles de disuasión opt-in de `CoImage`. |
| `imageDownloadable` / `imageDownloadFilename` | `boolean` / `string` | `false` / `''` | Habilita botón de descarga en la imagen (suprimido si `imageProtected` es `true`). |
| `actions` | `readonly CoMediaCardAction[]` | `[]` | Acciones configurables con eventos tipados. |

| Output | Tipo | Descripción |
| --- | --- | --- |
| `actionClick` | `CoMediaCardActionEvent` | Emite `{ action, event }` al pulsar un botón de acción. |
| `imageStageChange` | `ImageStage` | Estado de carga/error de la imagen interna. |
| `imageError` | `{ failedSrc: string; reason: string }` | Error de carga de imagen. |
| `imageDownload` | `CoImageDownloadEvent` | Descarga iniciada desde la imagen. |

### Proyección de contenido opcional

Cada sección puede reemplazarse o enriquecerse mediante directivas:
`[coMediaCardAvatar]`, `[coMediaCardHeader]`, `[coMediaCardMedia]`, `[coMediaCardContent]`, `[coMediaCardActions]` y contenido por defecto.

---

## Ejemplos

```html
<!-- Variante full -->
<co-media-card
  variant="full"
  [elevated]="true"
  avatarName="Shiba Inu"
  title="Shiba Inu"
  subtitle="Dog Breed"
  imageSrc="https://cdn.example.com/shiba.webp"
  imageAlt="Photo of a Shiba Inu"
  description="The Shiba Inu is the smallest of the six original spitz breeds of dog from Japan."
  [actions]="[
    { id: 'like', label: 'LIKE' },
    { id: 'share', label: 'SHARE' }
  ]"
  (actionClick)="onCardAction($event)"
/>

<!-- Variante overlay -->
<co-media-card
  variant="overlay"
  overlayPosition="bottom"
  title="Arquitectura Angular 22"
  description="Signals, SSR y componentes standalone con Material 3."
  imageSrc="https://cdn.example.com/architecture.webp"
  imageAlt="Banner técnico"
  [imageProtected]="true"
  [actions]="[{ id: 'read', label: 'Leer artículo', variant: 'solid' }]"
/>
```
