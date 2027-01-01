> **Language:** **English** | [Español](./media-card.es.md) · [Package README](../../README.md)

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

## Overview

`CoMediaCard` is a specialized multimedia card component composed on top of `CoCard` (Material 3 `mat-card` with `[flush]="true"`), `CoImage`, `CoAvatar`, `CoButton`, and `CoSkeleton`. It supports:

- **4 responsive layout variants**: `full`, `media`, `overlay`, and `horizontal`.
- **Automatic narrow-container stacking**: `horizontal` uses CSS container queries (`@container co-media-card (max-width: 480px)`) plus a `@media (max-width: 640px)` fallback to stack into a vertical layout with a `16 / 9` media header.
- **Zero-CLS loading skeletons** when `[loading]="true"`, matching the avatar, header text, media frame, body lines, and action buttons.
- **Optional sections & typed content projection** via five standalone marker directives (`CoMediaCardAvatar`, `CoMediaCardHeader`, `CoMediaCardMedia`, `CoMediaCardContent`, `CoMediaCardActions`) plus a default content slot.
- **Delegated `CoImage` controls**: progressive fallbacks, `NgOptimizedImage` priority/sizing, load timeouts, opt-in deterrence (`imageProtected` / `imageProtection`), and optional downloads (`imageDownloadable`).
- **Typed action buttons** with automatic glass-style contrast inside `overlay` cards for non-solid, non-danger actions.

Use `CoMediaCard` for articles, catalog items, case studies, team spotlights, featured banners, or video/audio cards with rich imagery and structured actions.

> **Important slot requirement:** Named projection slots are detected via `contentChild(...)`. You **must** import the corresponding directive (`CoMediaCardAvatar`, `CoMediaCardHeader`, `CoMediaCardMedia`, `CoMediaCardContent`, `CoMediaCardActions`) in your consuming component's `imports` array for the slot to be detected and replace the default section rendering.

> **Change detection, SSR & zoneless note:** `CoMediaCard` is `standalone: true` with `ChangeDetectionStrategy.OnPush` and pure Signal APIs (`input()`, `output()`, `contentChild()`, `computed()`). It is safe for SSR, `OnPush` parents, and zoneless Angular applications.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Description |
| --- | --- | --- |
| `CoMediaCard` | Class (`@Component`) | Composed multimedia card component (`co-media-card`). |
| `CoMediaCardAvatar` | Class (`@Directive`) | Marker directive (`[coMediaCardAvatar]`) replacing the default avatar. |
| `CoMediaCardHeader` | Class (`@Directive`) | Marker directive (`[coMediaCardHeader]`) replacing the default title/subtitle block. |
| `CoMediaCardMedia` | Class (`@Directive`) | Marker directive (`[coMediaCardMedia]`) replacing the default `CoImage`. |
| `CoMediaCardContent` | Class (`@Directive`) | Marker directive (`[coMediaCardContent]`) adding projected body content. |
| `CoMediaCardActions` | Class (`@Directive`) | Marker directive (`[coMediaCardActions]`) adding projected actions alongside or instead of `actions`. |
| `CoMediaCardVariant` | Type | `'full' \| 'media' \| 'overlay' \| 'horizontal'`. |
| `CoMediaCardOverlayPosition` | Type | `'top' \| 'center' \| 'bottom'`. |
| `CoMediaCardMediaPosition` | Type | `'start' \| 'end'`. |
| `CoMediaCardAction<TPayload = unknown>` | Interface | Declarative action button descriptor. |
| `CoMediaCardActionEvent<TPayload = unknown>` | Interface | Event payload emitted by `actionClick`. |

### Layout Variants

| Variant | Visual Order / Behavior |
| --- | --- |
| `'full'` *(default)* | Header (avatar, title, subtitle) → edge-to-edge media → body → actions. |
| `'media'` | Edge-to-edge media → header → body → actions. |
| `'overlay'` | Media fills the entire card behind a gradient scrim (`top`, `center`, or `bottom`), with header, body, and actions positioned on top. Default action buttons use `'outline'` with a frosted glass treatment. |
| `'horizontal'` | Media sits beside the header/body/actions column (`mediaPosition`: `'start'` or `'end'`). Stacks vertically when the card container is `<= 480px` wide or the viewport is `<= 640px`. |

### Types & Interfaces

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

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | *(required)* | Unique tracking key used in `@for (item of actions(); track item.id)`. |
| `label` | `string` | *(required)* | Visible button label. |
| `icon` | `MaterialIcon` | `null` | Optional Material icon name passed to `CoButton`. |
| `variant` | `CoButtonVariant` | `'outline'` (in `'overlay'`) / `'ghost'` (others) | Button visual style. |
| `shape` | `CoButtonShape` | `'default'` | Button shape passed to `CoButton`. |
| `size` | `CoButtonSize` | `'sm'` | Button size passed to `CoButton`. |
| `disabled` | `boolean` | `false` | Disables the button. |
| `loading` | `boolean` | `false` | Shows a loading spinner on the button. |
| `ariaLabel` | `string` | `''` | Optional accessible label override. |
| `payload` | `TPayload` | `undefined` | Arbitrary strongly-typed domain data returned inside `actionClick`. |

#### `CoMediaCardActionEvent<TPayload = unknown>`

```ts
export interface CoMediaCardActionEvent<TPayload = unknown> {
  readonly action: CoMediaCardAction<TPayload>;
  readonly event: MouseEvent;
}
```

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-media-card` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (`inputs: ['color']`) |
| Template Imports | `CoCard`, `CoImage`, `CoAvatar`, `CoButton`, `CoSkeleton` |
| Host Display | `display: block; width: 100%; container-type: inline-size; container-name: co-media-card;` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `CoMediaCardVariant` | `'full'` | Card layout variant (`'full' \| 'media' \| 'overlay' \| 'horizontal'`). |
| `elevated` | `boolean` | `false` | Passed to `CoCard`'s `[elevated]` input (`raised` appearance and shadow). |
| `loading` | `boolean` | `false` | Sets `aria-busy="true"` and renders zero-CLS skeleton placeholders for media, header, body, and actions. |
| `overlayPosition` | `CoMediaCardOverlayPosition` | `'bottom'` | Vertical alignment and scrim gradient direction for `'overlay'` variant. |
| `mediaPosition` | `CoMediaCardMediaPosition` | `'start'` | Places media at start (left in LTR) or end (right in LTR) for `'horizontal'` variant. |
| `actionsAlign` | `'start' \| 'end'` | `'start'` | Aligns the footer actions row to start or end (`justify-content: flex-end`). |
| `avatarSrc` | `string` | `''` | Optional image URL for the header `CoAvatar`. |
| `avatarName` | `string` | `''` | Optional display name for `CoAvatar` initials (falls back to `title()` when `avatarSrc` is set). |
| `avatarSize` | `CoAvatarSize` | `'md'` | Size passed to `CoAvatar`. |
| `avatarPresence` | `CoAvatarPresence` | `null` | Optional presence badge passed to `CoAvatar`. |
| `title` | `string` | `''` | Optional card title (`<h3 class="co-mc-title">`). |
| `subtitle` | `string` | `''` | Optional secondary header line (`<p class="co-mc-subtitle">`). |
| `description` | `string` | `''` | Optional body paragraph (`<p class="co-mc-description">`). |
| `imageSrc` | `string \| null \| undefined` | `null` | Primary image URL delegated to `CoImage`. |
| `imageAlt` | `string` | `''` | Image alt text. Falls back to `title()`, then `'Card media'`. |
| `imageFallbackSrc` | `string \| null \| undefined` | `undefined` | Secondary fallback image URL delegated to `CoImage` (inherits `CO_IMAGE_CONFIG.fallbackSrc` when omitted). |
| `imageFallbackText` | `string \| null \| undefined` | `undefined` | Fallback text displayed if both images fail (inherits `CO_IMAGE_CONFIG.fallbackText` when omitted). |
| `aspectRatio` | `ImageAspectRatio` | `'16 / 9'` | Static aspect ratio preset (`'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'`) reserved on the card (`'overlay'`), media skeleton (non-overlay), and `CoImage` (non-overlay, non-horizontal). |
| `objectFit` | `ImageObjectFit` | `'cover'` | Image `object-fit` forwarded to `CoImage`. |
| `objectPosition` | `string` | `'center'` | Image `object-position` forwarded to `CoImage`. |
| `imagePriority` | `boolean` | `false` | Forwards LCP `[priority]` to `CoImage`. |
| `imageSizes` | `string \| undefined` | `undefined` | Forwards responsive `[sizes]` to `CoImage`. |
| `imageOptimized` | `boolean` | `true` | Enables/disables `NgOptimizedImage` in the internal `CoImage`. |
| `imageTimeoutMs` | `number \| null` | `null` | Optional image load timeout in milliseconds. |
| `imageProtected` | `boolean` | `false` | Enables `CoImage`'s full deterrence preset (takes precedence over `imageDownloadable`). |
| `imageProtection` | `CoImageProtectionOptions \| null` | `null` | Granular `blockContextMenu`, `blockDrag`, `blockSelection`, and `blockLongPress` flags forwarded to `CoImage`. |
| `imageDownloadable` | `boolean` | `false` | Shows the floating download button on `CoImage` unless `imageProtected` is `true`. |
| `imageDownloadFilename` | `string` | `''` | Explicit filename passed to `CoImage`. |
| `imageDownloadAriaLabel` | `string` | `'Download image'` | Accessible label for the image download button. |
| `actions` | `readonly CoMediaCardAction[]` | `[]` | Array of declarative action buttons rendered in the card footer. |
| `color` *(via `CoColorDirective`)* | `string \| null` | `null` | Valid CSS color (`hex`, `rgb`, `hsl`, `oklch`) applied as local `--co-accent` and derived tokens. |

### Outputs

| Output | Payload Type | Description |
| --- | --- | --- |
| `actionClick` | `CoMediaCardActionEvent` | Emits `{ action, event }` when a configured action button is clicked. |
| `imageStageChange` | `ImageStage` | Relays `CoImage.stageChange`. |
| `imageError` | `{ readonly failedSrc: string; readonly reason: string }` | Relays `CoImage.loadFailed`. |
| `imageDownload` | `CoImageDownloadEvent` | Relays `CoImage.downloadRequested`. |

### Public Methods

`CoMediaCard` exposes no public methods.

### Projected Content Slots (`ng-content`)

| Selector | Required Directive Import | Placement & Behavior |
| --- | --- | --- |
| `[coMediaCardAvatar]` | `CoMediaCardAvatar` | Replaces the default `CoAvatar` inside `.co-mc-header`. |
| `[coMediaCardHeader]` | `CoMediaCardHeader` | Replaces the default `title` / `subtitle` block inside `.co-mc-header`. |
| `[coMediaCardMedia]` | `CoMediaCardMedia` | Replaces the default `CoImage` inside `.co-mc-media` (useful for `<video>`, audio players, maps, or charts). |
| `[coMediaCardContent]` | `CoMediaCardContent` | Projected inside `.co-mc-body` directly after `description`. |
| *(default)* | None | Projected inside `.co-mc-body` directly after `[coMediaCardContent]`. |
| `[coMediaCardActions]` | `CoMediaCardActions` | Projected inside `.co-mc-actions` after buttons generated from `actions`. |

### CSS Custom Properties (`--co-*`)

| Token | Default (`tokens.css`) | Fallback (Component CSS) | Description |
| --- | --- | --- | --- |
| `--co-media-card-bg` | `var(--co-card-bg)` | `var(--co-surface-layer-1, #ffffff)` | Card surface background (forwarded to `--co-card-bg`). |
| `--co-media-card-border` | `var(--co-card-border)` | `var(--co-border-subtle, #deded9)` | Card border color (forwarded to `--co-card-border`). |
| `--co-media-card-radius` | `var(--co-radius-lg)` | `var(--co-radius-lg, 10px)` | Outer corner radius (forwarded to `--co-card-radius`). |
| `--co-media-card-text` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Primary title and card foreground color. |
| `--co-media-card-muted` | `var(--co-text-secondary)` | `var(--co-text-secondary, #4a4a46)` | Subtitle and description color. |
| `--co-media-card-font` | `var(--co-font-sans)` | `system-ui, sans-serif` | Card font family. |
| `--co-media-card-media-width` | *(unset)* | `32%` | Target media column width in `horizontal` variant, clamped between `180px` and `280px`. |
| `--co-media-card-overlay-min-height` | *(unset)* | `260px` | Minimum height for `overlay` cards. |
| `--co-media-card-overlay-scrim` | `rgba(15, 15, 14, 0.78)` | `rgba(15, 15, 14, 0.84)` (`top`/`bottom`), `0.78` (`center`) | Primary stop color for the `overlay` contrast gradient scrim. |
| `--co-media-card-overlay-text` | `#f6f6f6` | `#f6f6f6` | Title and text color on `overlay` cards. |
| `--co-media-card-overlay-muted` | `rgba(246, 246, 246, 0.84)` | `rgba(246, 246, 246, 0.86)` | Subtitle and description color on `overlay` cards. |

Internally, `CoMediaCard` also resets `--co-img-border: transparent`, `--co-skeleton-radius: 0`, and sets `--co-img-height: 100%` for `horizontal` and `overlay` layouts. On `overlay` cards, non-`solid`/non-`danger` action buttons receive glassmorphic `--co-btn-*` overrides.

### Thrown Errors

None.

---

## Examples

### 1. Quick Start — Editorial Card (`full` Variant) with Typed Actions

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
      title="Zero-CLS Media Patterns"
      subtitle="Published {{ publishedOn }}"
      imageSrc="https://cdn.example.com/articles/zero-cls.webp"
      imageAlt="Architecture diagram showing reserved aspect ratios"
      description="How aspect-ratio reservations and progressive decoding eliminate visual jumps."
      [actions]="actions"
      actionsAlign="end"
      (actionClick)="handleAction($event)"
    />
    @if (lastAction()) {
      <p>Last action: {{ lastAction() }}</p>
    }
  `,
})
export class ArticleCardComponent {
  readonly publishedOn = Temporal.PlainDate.from('2026-12-18').toString();
  readonly lastAction = signal('');

  readonly actions: readonly CoMediaCardAction<ArticleActionPayload>[] = [
    { id: 'save', label: 'Save', icon: 'bookmark', payload: { slug: 'zero-cls' } },
    { id: 'read', label: 'Read more', variant: 'solid', payload: { slug: 'zero-cls' } },
  ];

  handleAction(event: CoMediaCardActionEvent): void {
    const payload = event.action.payload as ArticleActionPayload | undefined;
    this.lastAction.set(`${event.action.id} (${payload?.slug ?? 'unknown'})`);
  }
}
```

### 2. Overlay Card with Partial Protection & Controlled Download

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
      title="Design System v2 Rollout"
      subtitle="Engineering Case Study"
      description="Unified runtime tokens across light and dark modes with zero rebuilds."
      imageSrc="https://cdn.example.com/cases/design-system-v2.webp"
      imageAlt="Design system tokens dashboard"
      [imagePriority]="true"
      [imageProtection]="{ blockContextMenu: true, blockDrag: true }"
      [imageDownloadable]="true"
      imageDownloadFilename="design-system-v2-cover.webp"
      [actions]="[
        { id: 'preview', label: 'Preview' },
        { id: 'open', label: 'Open study', variant: 'solid', icon: 'arrow_forward' }
      ]"
      (imageError)="onImageError($event)"
    />
  `,
})
export class FeaturedCaseStudyComponent {
  onImageError(err: { readonly failedSrc: string; readonly reason: string }): void {
    console.warn('Case study cover failed:', err.failedSrc, err.reason);
  }
}
```

### 3. Horizontal Variant with Custom Projected Media, Content & Actions

Import the marker directives so `CoMediaCard` detects each slot:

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
        <h3 style="margin: 0;">Episode 14: Signals in Production</h3>
        <span style="font-size: 0.78rem; color: var(--co-text-secondary);">
          Recorded {{ recordedAt }}
        </span>
      </div>

      <div coMediaCardContent>
        <p style="margin: 0;">Deep dive into zoneless change detection and SSR hydration safety.</p>
      </div>

      <div coMediaCardActions>
        <co-button variant="solid" size="sm" icon="play_arrow">Listen now</co-button>
      </div>
    </co-media-card>
  `,
})
export class PodcastEpisodeCardComponent {
  readonly isLoading = signal(false);
  readonly recordedAt = Temporal.PlainDate.from('2026-12-20').toString();
}
```
