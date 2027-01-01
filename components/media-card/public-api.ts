import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  input,
  output,
} from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import {
  CoImage,
  type CoImageDownloadEvent,
  type CoImageProtectionOptions,
  type ImageAspectRatio,
  type ImageObjectFit,
  type ImageStage,
} from '@co-company/angular/components/image';
import {
  CoAvatar,
  CoButton,
  CoCard,
  CoSkeleton,
  type CoAvatarPresence,
  type CoAvatarSize,
  type CoButtonShape,
  type CoButtonSize,
  type CoButtonVariant,
} from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';

export type CoMediaCardVariant = 'full' | 'media' | 'overlay' | 'horizontal';
export type CoMediaCardOverlayPosition = 'top' | 'center' | 'bottom';
export type CoMediaCardMediaPosition = 'start' | 'end';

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

export interface CoMediaCardActionEvent<TPayload = unknown> {
  readonly action: CoMediaCardAction<TPayload>;
  readonly event: MouseEvent;
}

/** Optional projected avatar slot inside `co-media-card`. */
@Directive({
  selector: '[coMediaCardAvatar]',
  standalone: true,
})
export class CoMediaCardAvatar {}

/** Optional projected header slot inside `co-media-card`. */
@Directive({
  selector: '[coMediaCardHeader]',
  standalone: true,
})
export class CoMediaCardHeader {}

/** Optional projected custom media slot replacing the default `CoImage`. */
@Directive({
  selector: '[coMediaCardMedia]',
  standalone: true,
})
export class CoMediaCardMedia {}

/** Optional projected body content slot inside `co-media-card`. */
@Directive({
  selector: '[coMediaCardContent]',
  standalone: true,
})
export class CoMediaCardContent {}

/** Optional projected actions slot inside `co-media-card`. */
@Directive({
  selector: '[coMediaCardActions]',
  standalone: true,
})
export class CoMediaCardActions {}

/**
 * Specialized multimedia card (`co-media-card`) composing `CoCard`, `CoImage`,
 * `CoAvatar`, and `CoButton` with 4 responsive variants (`full`, `media`, `overlay`,
 * `horizontal`), optional sections, content projection, typed actions, zero-CLS
 * aspect ratio control, and loading/error states.
 */
@Component({
  selector: 'co-media-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCard, CoImage, CoAvatar, CoButton, CoSkeleton],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <co-card class="co-mc-card-host" [elevated]="elevated()" [flush]="true">
      <article
        class="co-mc"
        [class.co-mc--full]="variant() === 'full'"
        [class.co-mc--media]="variant() === 'media'"
        [class.co-mc--overlay]="variant() === 'overlay'"
        [class.co-mc--horizontal]="variant() === 'horizontal'"
        [class.co-mc--media-end]="variant() === 'horizontal' && mediaPosition() === 'end'"
        [class.co-mc--overlay-top]="variant() === 'overlay' && overlayPosition() === 'top'"
        [class.co-mc--overlay-center]="variant() === 'overlay' && overlayPosition() === 'center'"
        [class.co-mc--overlay-bottom]="variant() === 'overlay' && overlayPosition() === 'bottom'"
        [style.aspect-ratio]="variant() === 'overlay' ? aspectRatio() : null"
        [attr.aria-busy]="loading() ? 'true' : null"
      >
        @if (hasMedia() || loading()) {
          <div class="co-mc-media">
            @if (loading()) {
              <div class="co-mc-media-skeleton" [style.aspect-ratio]="variant() === 'overlay' ? null : aspectRatio()">
                <co-skeleton variant="rect" width="100%" height="100%" />
              </div>
            } @else if (mediaSlot()) {
              <ng-content select="[coMediaCardMedia]" />
            } @else {
              <co-image
                class="co-mc-image"
                [src]="imageSrc()"
                [alt]="resolvedImageAlt()"
                [fallbackSrc]="imageFallbackSrc()"
                [fallbackText]="imageFallbackText()"
                [aspectRatio]="variant() === 'overlay' || variant() === 'horizontal' ? 'auto' : aspectRatio()"
                [objectFit]="objectFit()"
                [objectPosition]="objectPosition()"
                [borderRadius]="'0'"
                [priority]="imagePriority()"
                [sizes]="imageSizes()"
                [optimized]="imageOptimized()"
                [timeoutMs]="imageTimeoutMs()"
                [protected]="imageProtected()"
                [blockContextMenu]="imageProtection()?.blockContextMenu ?? false"
                [blockDrag]="imageProtection()?.blockDrag ?? false"
                [blockSelection]="imageProtection()?.blockSelection ?? false"
                [blockLongPress]="imageProtection()?.blockLongPress ?? false"
                [downloadable]="imageDownloadable()"
                [downloadFilename]="imageDownloadFilename()"
                [downloadAriaLabel]="imageDownloadAriaLabel()"
                (stageChange)="imageStageChange.emit($event)"
                (loadFailed)="imageError.emit($event)"
                (downloadRequested)="imageDownload.emit($event)"
              />
            }
          </div>
        }

        @if (variant() === 'overlay') {
          <div
            class="co-mc-scrim"
            [class.co-mc-scrim--top]="overlayPosition() === 'top'"
            [class.co-mc-scrim--center]="overlayPosition() === 'center'"
            [class.co-mc-scrim--bottom]="overlayPosition() === 'bottom'"
            aria-hidden="true"
          ></div>
        }

        @if (hasHeader() || loading()) {
          <header class="co-mc-header">
            @if (loading()) {
              <co-skeleton variant="circle" width="38px" height="38px" />
              <div class="co-mc-header-text">
                <co-skeleton variant="text" width="55%" height="14px" />
                <co-skeleton variant="text" width="35%" height="11px" />
              </div>
            } @else {
              @if (avatarSlot()) {
                <div class="co-mc-avatar">
                  <ng-content select="[coMediaCardAvatar]" />
                </div>
              } @else if (avatarSrc() || avatarName()) {
                <co-avatar
                  class="co-mc-avatar"
                  [src]="avatarSrc()"
                  [name]="avatarName() || title()"
                  [size]="avatarSize()"
                  [presence]="avatarPresence()"
                />
              }

              @if (headerSlot()) {
                <div class="co-mc-header-custom">
                  <ng-content select="[coMediaCardHeader]" />
                </div>
              } @else if (title() || subtitle()) {
                <div class="co-mc-header-text">
                  @if (title()) {
                    <h3 class="co-mc-title">{{ title() }}</h3>
                  }
                  @if (subtitle()) {
                    <p class="co-mc-subtitle">{{ subtitle() }}</p>
                  }
                </div>
              }
            }
          </header>
        }

        <div class="co-mc-body" [class.co-mc-body--hidden]="!loading() && !description() && !contentSlot() && !hasDefaultContent()">
          @if (loading()) {
            <co-skeleton variant="text" [lines]="2" />
          } @else {
            @if (description()) {
              <p class="co-mc-description">{{ description() }}</p>
            }
            <ng-content select="[coMediaCardContent]" />
            <ng-content />
          }
        </div>

        @if (hasActions() || loading()) {
          <footer class="co-mc-actions" [class.co-mc-actions--end]="actionsAlign() === 'end'">
            @if (loading()) {
              <co-skeleton variant="rect" width="84px" height="32px" />
              <co-skeleton variant="rect" width="84px" height="32px" />
            } @else {
              @for (item of actions(); track item.id) {
                <co-button
                  class="co-mc-action-btn"
                  [class.co-mc-action-btn--overlay-glass]="variant() === 'overlay' && resolveActionVariant(item) !== 'solid' && resolveActionVariant(item) !== 'danger'"
                  [variant]="resolveActionVariant(item)"
                  [size]="item.size ?? 'sm'"
                  [shape]="item.shape ?? 'default'"
                  [icon]="item.icon ?? null"
                  [disabled]="item.disabled ?? false"
                  [loading]="item.loading ?? false"
                  [ariaLabel]="item.ariaLabel ?? ''"
                  (clicked)="onActionClick(item, $event)"
                >
                  {{ item.label }}
                </co-button>
              }
              <ng-content select="[coMediaCardActions]" />
            }
          </footer>
        }
      </article>
    </co-card>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-media-card;
        font-family: var(--co-media-card-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-mc-card-host {
        height: 100%;
        --co-card-bg: var(--co-media-card-bg, var(--co-surface-layer-1, #ffffff));
        --co-card-border: var(--co-media-card-border, var(--co-border-subtle, #deded9));
        --co-card-radius: var(--co-media-card-radius, var(--co-radius-lg, 10px));
        --co-card-text: var(--co-media-card-text, var(--co-text-primary, #1d1d1b));
      }
      .co-mc {
        position: relative;
        height: 100%;
        min-width: 0;
        color: var(--co-media-card-text, var(--co-text-primary, #1d1d1b));
      }

      /* ─── Variant: full ──────────────────────────────────────────── */
      .co-mc--full {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto 1fr auto;
        grid-template-areas:
          'header'
          'media'
          'body'
          'actions';
      }

      /* ─── Variant: media ─────────────────────────────────────────── */
      .co-mc--media {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto auto 1fr auto;
        grid-template-areas:
          'media'
          'header'
          'body'
          'actions';
      }

      /* ─── Variant: horizontal ────────────────────────────────────── */
      .co-mc--horizontal {
        display: grid;
        grid-template-columns: minmax(180px, min(var(--co-media-card-media-width, 32%), 280px)) minmax(0, 1fr);
        grid-template-rows: auto 1fr auto;
        grid-template-areas:
          'media header'
          'media body'
          'media actions';
      }
      .co-mc--horizontal.co-mc--media-end {
        grid-template-columns: minmax(0, 1fr) minmax(180px, min(var(--co-media-card-media-width, 32%), 280px));
        grid-template-areas:
          'header media'
          'body media'
          'actions media';
      }
      .co-mc--horizontal .co-mc-media {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        min-height: 200px;
      }
      .co-mc--horizontal .co-mc-image {
        width: 100%;
        height: 100%;
        --co-img-height: 100%;
      }
      @container co-media-card (max-width: 480px) {
        .co-mc--horizontal,
        .co-mc--horizontal.co-mc--media-end {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto auto 1fr auto;
          grid-template-areas:
            'media'
            'header'
            'body'
            'actions';
        }
        .co-mc--horizontal .co-mc-media {
          height: auto;
          min-height: 0;
          aspect-ratio: 16 / 9;
        }
      }
      @media (max-width: 640px) {
        .co-mc--horizontal,
        .co-mc--horizontal.co-mc--media-end {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto auto 1fr auto;
          grid-template-areas:
            'media'
            'header'
            'body'
            'actions';
        }
        .co-mc--horizontal .co-mc-media {
          height: auto;
          min-height: 0;
          aspect-ratio: 16 / 9;
        }
      }

      /* ─── Variant: overlay ───────────────────────────────────────── */
      .co-mc--overlay {
        display: flex;
        flex-direction: column;
        min-height: var(--co-media-card-overlay-min-height, 260px);
        overflow: hidden;
        color: var(--co-media-card-overlay-text, #f6f6f6);
      }
      .co-mc--overlay-top {
        justify-content: flex-start;
      }
      .co-mc--overlay-center {
        justify-content: center;
      }
      .co-mc--overlay-bottom {
        justify-content: flex-end;
      }
      .co-mc--overlay .co-mc-media {
        position: absolute;
        inset: 0;
        z-index: 0;
      }
      .co-mc--overlay .co-mc-image,
      .co-mc--overlay .co-mc-media-skeleton {
        width: 100%;
        height: 100%;
        --co-img-height: 100%;
      }
      .co-mc-scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        pointer-events: none;
      }
      .co-mc-scrim--bottom {
        background: linear-gradient(
          to top,
          var(--co-media-card-overlay-scrim, rgba(15, 15, 14, 0.84)) 0%,
          rgba(15, 15, 14, 0.45) 52%,
          rgba(15, 15, 14, 0.08) 100%
        );
      }
      .co-mc-scrim--top {
        background: linear-gradient(
          to bottom,
          var(--co-media-card-overlay-scrim, rgba(15, 15, 14, 0.84)) 0%,
          rgba(15, 15, 14, 0.45) 52%,
          rgba(15, 15, 14, 0.08) 100%
        );
      }
      .co-mc-scrim--center {
        background: radial-gradient(
          ellipse at center,
          var(--co-media-card-overlay-scrim, rgba(15, 15, 14, 0.78)) 0%,
          rgba(15, 15, 14, 0.52) 65%,
          rgba(15, 15, 14, 0.34) 100%
        );
      }
      .co-mc--overlay .co-mc-header,
      .co-mc--overlay .co-mc-body,
      .co-mc--overlay .co-mc-actions {
        position: relative;
        z-index: 2;
      }
      .co-mc--overlay .co-mc-title {
        color: var(--co-media-card-overlay-text, #f6f6f6);
      }
      .co-mc--overlay .co-mc-subtitle,
      .co-mc--overlay .co-mc-description {
        color: var(--co-media-card-overlay-muted, rgba(246, 246, 246, 0.86));
      }
      .co-mc--overlay .co-mc-action-btn--overlay-glass {
        --co-btn-text: #f6f6f6;
        --co-btn-bg: rgba(255, 255, 255, 0.14);
        --co-btn-border: rgba(255, 255, 255, 0.34);
        --co-btn-hover-bg: rgba(255, 255, 255, 0.24);
      }

      /* ─── Shared Regions ─────────────────────────────────────────── */
      .co-mc-media {
        grid-area: media;
        position: relative;
        overflow: hidden;
        --co-img-border: transparent;
      }
      .co-mc-media-skeleton {
        width: 100%;
        height: 100%;
        --co-skeleton-radius: 0;
      }
      .co-mc-header {
        grid-area: header;
        display: flex;
        align-items: center;
        gap: var(--co-space-3, 0.75rem);
        padding: var(--co-space-4, 1rem) var(--co-space-4, 1rem) var(--co-space-3, 0.75rem);
        min-width: 0;
      }
      .co-mc-avatar {
        flex-shrink: 0;
      }
      .co-mc-header-text,
      .co-mc-header-custom {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        min-width: 0;
        flex: 1;
      }
      .co-mc-title {
        margin: 0;
        font-size: var(--co-font-size-md, 1rem);
        font-weight: var(--co-font-weight-medium, 500);
        line-height: 1.3;
        color: var(--co-media-card-text, var(--co-text-primary, #1d1d1b));
      }
      .co-mc-subtitle {
        margin: 0;
        font-size: var(--co-font-size-xs, 0.78rem);
        line-height: 1.35;
        color: var(--co-media-card-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-mc-body {
        grid-area: body;
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        display: flex;
        flex-direction: column;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
      }
      .co-mc-body:empty,
      .co-mc-body--hidden:empty {
        display: none;
        padding: 0;
      }
      .co-mc-description {
        margin: 0;
        font-size: var(--co-font-size-sm, 0.875rem);
        font-weight: var(--co-font-weight-regular, 400);
        line-height: 1.5;
        color: var(--co-media-card-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-mc-actions {
        grid-area: actions;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        padding: var(--co-space-2, 0.5rem) var(--co-space-4, 1rem) var(--co-space-4, 1rem);
      }
      .co-mc-actions--end {
        justify-content: flex-end;
      }
    `,
  ],
})
export class CoMediaCard {
  readonly variant = input<CoMediaCardVariant>('full');
  readonly elevated = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly overlayPosition = input<CoMediaCardOverlayPosition>('bottom');
  readonly mediaPosition = input<CoMediaCardMediaPosition>('start');
  readonly actionsAlign = input<'start' | 'end'>('start');

  // Optional header & body inputs
  readonly avatarSrc = input<string>('');
  readonly avatarName = input<string>('');
  readonly avatarSize = input<CoAvatarSize>('md');
  readonly avatarPresence = input<CoAvatarPresence>(null);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly description = input<string>('');

  // Optional image inputs (delegated to CoImage)
  readonly imageSrc = input<string | null | undefined>(null);
  readonly imageAlt = input<string>('');
  readonly imageFallbackSrc = input<string | null | undefined>(undefined);
  readonly imageFallbackText = input<string | null | undefined>(undefined);
  readonly aspectRatio = input<ImageAspectRatio>('16 / 9');
  readonly objectFit = input<ImageObjectFit>('cover');
  readonly objectPosition = input<string>('center');
  readonly imagePriority = input<boolean>(false);
  readonly imageSizes = input<string | undefined>(undefined);
  readonly imageOptimized = input<boolean>(true);
  readonly imageTimeoutMs = input<number | null>(null);
  readonly imageProtected = input<boolean>(false);
  readonly imageProtection = input<CoImageProtectionOptions | null>(null);
  readonly imageDownloadable = input<boolean>(false);
  readonly imageDownloadFilename = input<string>('');
  readonly imageDownloadAriaLabel = input<string>('Download image');

  // Configurable typed actions
  readonly actions = input<readonly CoMediaCardAction[]>([]);

  readonly actionClick = output<CoMediaCardActionEvent>();
  readonly imageStageChange = output<ImageStage>();
  readonly imageError = output<{ readonly failedSrc: string; readonly reason: string }>();
  readonly imageDownload = output<CoImageDownloadEvent>();

  protected readonly avatarSlot = contentChild(CoMediaCardAvatar);
  protected readonly headerSlot = contentChild(CoMediaCardHeader);
  protected readonly mediaSlot = contentChild(CoMediaCardMedia);
  protected readonly contentSlot = contentChild(CoMediaCardContent);
  protected readonly actionsSlot = contentChild(CoMediaCardActions);

  protected readonly hasHeader = computed<boolean>(
    () =>
      Boolean(this.avatarSlot()) ||
      Boolean(this.headerSlot()) ||
      Boolean(this.avatarSrc().trim()) ||
      Boolean(this.avatarName().trim()) ||
      Boolean(this.title().trim()) ||
      Boolean(this.subtitle().trim()),
  );

  protected readonly hasMedia = computed<boolean>(
    () =>
      Boolean(this.mediaSlot()) ||
      Boolean(this.imageSrc()?.trim()) ||
      Boolean(this.imageFallbackSrc()?.trim()) ||
      Boolean(this.imageFallbackText()?.trim()),
  );

  protected readonly hasActions = computed<boolean>(
    () => Boolean(this.actionsSlot()) || this.actions().length > 0,
  );

  protected readonly hasDefaultContent = computed<boolean>(() => false);

  protected readonly resolvedImageAlt = computed<string>(
    () => this.imageAlt().trim() || this.title().trim() || 'Card media',
  );

  protected resolveActionVariant(item: CoMediaCardAction): CoButtonVariant {
    if (item.variant) return item.variant;
    return this.variant() === 'overlay' ? 'outline' : 'ghost';
  }

  protected onActionClick(action: CoMediaCardAction, event: MouseEvent): void {
    this.actionClick.emit({ action, event });
  }
}
