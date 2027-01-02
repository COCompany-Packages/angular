import { DOCUMENT, isPlatformBrowser, NgOptimizedImage } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  type EnvironmentProviders,
  inject,
  input,
  makeEnvironmentProviders,
  OnDestroy,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CO_IMAGE_CONFIG, CO_LABELS_CONFIG, type CoImageConfig } from '@co-company/angular';
import { CoButton, CoSkeleton } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';
import { CO_LOGGER } from '@co-company/angular/services';
import { toTitleCase } from '@co-company/utils';

export { CO_IMAGE_CONFIG, type CoImageConfig };

export type ImageStage = 'loading' | 'primary' | 'secondary' | 'text';
export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';

export const IMAGE_ASPECT_RATIOS = [
  '1 / 1',
  '4 / 3',
  '3 / 2',
  '16 / 9',
  '21 / 9',
  '3 / 4',
  '2 / 3',
  '9 / 16',
  'auto',
] as const;

export type ImageAspectRatio = (typeof IMAGE_ASPECT_RATIOS)[number];

/**
 * Standalone provider helper to configure global `CoImage` fallback defaults (`CO_IMAGE_CONFIG`).
 * Component-level `[fallbackSrc]` and `[fallbackText]` inputs take precedence over these values.
 */
export function provideCoImage(config: CoImageConfig): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: CO_IMAGE_CONFIG, useValue: config }]);
}

export interface CoImageProtectionOptions {
  readonly blockContextMenu?: boolean;
  readonly blockDrag?: boolean;
  readonly blockSelection?: boolean;
  readonly blockLongPress?: boolean;
}

export interface CoImageDownloadEvent {
  readonly src: string;
  readonly filename: string;
}

function isNgOptimizedEligible(url: string): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return !lower.startsWith('data:') && !lower.startsWith('blob:');
}

function deriveDownloadFilename(src: string, explicit: string, alt: string): string {
  const trimmed = explicit.trim();
  if (trimmed) return trimmed;
  if (!src.startsWith('data:') && !src.startsWith('blob:')) {
    try {
      const cleanPath = src.split('?')[0]?.split('#')[0] ?? '';
      const segment = cleanPath.split('/').filter(Boolean).pop();
      if (segment && /\.[a-z0-9]{2,5}$/i.test(segment)) {
        return decodeURIComponent(segment);
      }
    } catch {
      // Fallback below
    }
  }
  const safeBase = alt
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${safeBase || 'image'}.png`;
}

/**
 * Accessible, zero-CLS image component (`co-image`) with progressive fallback,
 * automatic `NgOptimizedImage` integration when viable, optional download button,
 * and dynamic opt-in browser deterrence controls.
 *
 * **Security note:** Client-side protection options (`protected`, `blockContextMenu`,
 * `blockDrag`, `blockSelection`, `blockLongPress`) act purely as UI deterrence in the
 * browser. They do **not** prevent a user from obtaining the image via DevTools,
 * network inspection, browser cache, or screenshots.
 *
 * **Precedence (`protected` + `downloadable`):** When `protected` is `true`, it takes
 * precedence over `downloadable` — the download button is hidden/disabled and a warning
 * is logged via `CO_LOGGER`. To combine partial deterrence with controlled downloads,
 * enable individual flags (e.g. `blockContextMenu` + `blockDrag`) alongside `downloadable`.
 */
@Component({
  selector: 'co-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, CoSkeleton, CoButton],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <div
      class="co-img-frame"
      [class.co-img-frame--auto]="resolvedAspectRatio() === 'auto'"
      [class.co-img-frame--no-select]="effectiveBlockSelection()"
      [class.co-img-frame--no-drag]="effectiveBlockDrag()"
      [class.co-img-frame--no-long-press]="effectiveBlockLongPress()"
      [style.aspect-ratio]="resolvedAspectRatio()"
      [style.width]="width() ?? '100%'"
      [style.border-radius]="borderRadius()"
      [attr.role]="stage() === 'text' ? 'img' : null"
      [attr.aria-label]="stage() === 'text' ? (alt() || resolvedFallbackText()) : null"
      [attr.data-stage]="stage()"
      [attr.data-protected]="resolvedProtected() ? 'true' : null"
      (contextmenu)="onContextMenu($event)"
      (dragstart)="onDragStart($event)"
      (selectstart)="onSelectStart($event)"
    >
      @if (stage() === 'text') {
        <div class="co-img-fallback-text">
          <span>{{ resolvedFallbackText() }}</span>
        </div>
      } @else {
        @if (stage() === 'loading') {
          <co-skeleton
            class="co-img-skeleton"
            variant="rect"
            width="100%"
            height="100%"
          />
        }

        @if (!usingSecondary()) {
          @if (useOptimizedImage()) {
            <img
              #imgEl
              class="co-img-el"
              [class.co-img-el--ready]="stage() === 'primary'"
              [ngSrc]="activeSrc()"
              [fill]="true"
              [priority]="priority()"
              [loading]="ngOptimizedLoading()"
              [decoding]="decoding()"
              [sizes]="sizes()"
              [ngSrcset]="ngSrcset()!"
              [disableOptimizedSrcset]="disableOptimizedSrcset()"
              [placeholder]="placeholder() ?? false"
              [alt]="alt()"
              [attr.draggable]="effectiveBlockDrag() ? 'false' : null"
              [style.object-fit]="resolvedObjectFit()"
              [style.object-position]="objectPosition()"
              (load)="handleLoad($event)"
              (error)="handleError('error-event')"
            />
          } @else {
            <img
              #imgEl
              class="co-img-el"
              [class.co-img-el--ready]="stage() === 'primary'"
              [src]="activeSrc()"
              [alt]="alt()"
              [attr.loading]="priority() ? 'eager' : resolvedLoading()"
              [attr.fetchpriority]="priority() ? 'high' : null"
              [attr.decoding]="decoding()"
              [attr.draggable]="effectiveBlockDrag() ? 'false' : null"
              [style.object-fit]="resolvedObjectFit()"
              [style.object-position]="objectPosition()"
              (load)="handleLoad($event)"
              (error)="handleError('error-event')"
            />
          }
        } @else {
          @if (useOptimizedImage()) {
            <img
              #imgEl
              class="co-img-el"
              [class.co-img-el--ready]="stage() === 'secondary'"
              [ngSrc]="activeSrc()"
              [fill]="true"
              [priority]="priority()"
              [loading]="ngOptimizedLoading()"
              [decoding]="decoding()"
              [sizes]="sizes()"
              [ngSrcset]="ngSrcset()!"
              [disableOptimizedSrcset]="disableOptimizedSrcset()"
              [placeholder]="placeholder() ?? false"
              [alt]="alt()"
              [attr.draggable]="effectiveBlockDrag() ? 'false' : null"
              [style.object-fit]="resolvedObjectFit()"
              [style.object-position]="objectPosition()"
              (load)="handleLoad($event)"
              (error)="handleError('error-event')"
            />
          } @else {
            <img
              #imgEl
              class="co-img-el"
              [class.co-img-el--ready]="stage() === 'secondary'"
              [src]="activeSrc()"
              [alt]="alt()"
              [attr.loading]="priority() ? 'eager' : resolvedLoading()"
              [attr.fetchpriority]="priority() ? 'high' : null"
              [attr.decoding]="decoding()"
              [attr.draggable]="effectiveBlockDrag() ? 'false' : null"
              [style.object-fit]="resolvedObjectFit()"
              [style.object-position]="objectPosition()"
              (load)="handleLoad($event)"
              (error)="handleError('error-event')"
            />
          }
        }

        @if (effectiveBlockLongPress()) {
          <span
            class="co-img-shield"
            aria-hidden="true"
            (contextmenu)="onContextMenu($event)"
            (dragstart)="onDragStart($event)"
          ></span>
        }

        @if (canDownload()) {
          <div class="co-img-download-wrap">
            <co-button
              class="co-img-download-btn"
              variant="ghost"
              size="sm"
              shape="circle"
              icon="download"
              [iconOnly]="true"
              [loading]="downloading()"
              [ariaLabel]="resolvedDownloadAriaLabel()"
              (clicked)="triggerDownload($event)"
            />
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .co-img-frame {
        box-sizing: border-box;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        height: var(--co-img-height, auto);
        overflow: hidden;
        background: var(--co-surface-layer-2, #f1f5f9);
        color: var(--co-text-secondary, #475569);
        border: 1px solid var(--co-img-border, var(--co-border-subtle, #e2e8f0));
      }
      .co-img-frame--no-select {
        user-select: none;
        -webkit-user-select: none;
      }
      .co-img-frame--no-drag,
      .co-img-frame--no-drag .co-img-el {
        -webkit-user-drag: none;
      }
      .co-img-frame--no-long-press,
      .co-img-frame--no-long-press .co-img-el {
        -webkit-touch-callout: none;
        touch-action: manipulation;
      }
      .co-img-skeleton {
        position: absolute;
        inset: 0;
        display: block;
        height: 100%;
        --co-skeleton-radius: 0;
      }
      .co-img-el {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        max-width: none;
        margin: 0;
        object-position: center;
        opacity: 0;
        transition: opacity 180ms ease;
      }
      .co-img-frame--auto[data-stage='loading'],
      .co-img-frame--auto[data-stage='text'] {
        min-height: var(--co-img-min-height, 140px);
      }
      .co-img-frame--auto .co-img-el {
        position: relative;
        inset: auto;
        width: 100%;
        height: var(--co-img-height, auto);
      }
      .co-img-el--ready {
        opacity: 1;
      }
      .co-img-shield {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: transparent;
        -webkit-touch-callout: none;
        user-select: none;
        -webkit-user-select: none;
        -webkit-user-drag: none;
      }
      .co-img-download-wrap {
        position: absolute;
        top: var(--co-space-2, 0.5rem);
        right: var(--co-space-2, 0.5rem);
        z-index: 2;
      }
      .co-img-download-btn {
        --co-btn-bg: var(--co-img-download-bg, rgba(29, 29, 27, 0.72));
        --co-btn-hover-bg: var(--co-img-download-hover-bg, rgba(29, 29, 27, 0.9));
        --co-btn-text: var(--co-img-download-color, #f6f6f6);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      .co-img-fallback-text {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: var(--co-space-3, 0.75rem);
        font-weight: 600;
        font-size: var(--co-font-size-sm, 0.875rem);
        line-height: 1.3;
        color: var(--co-text-primary, #0f172a);
        background: linear-gradient(
          135deg,
          var(--co-surface-layer-1, #ffffff) 0%,
          var(--co-surface-layer-2, #f1f5f9) 55%,
          var(--co-surface-layer-3, #e2e8f0) 100%
        );
      }
    `,
  ],
})
export class CoImage implements OnDestroy {
  private readonly logger = inject(CO_LOGGER, { optional: true });
  private readonly imageConfig = inject(CO_IMAGE_CONFIG, { optional: true });
  private readonly labelsConfig = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly imgEl = viewChild<ElementRef<HTMLImageElement>>('imgEl');

  readonly src = input<string | null | undefined>(null);
  /** Mandatory accessible alternative text describing the image. */
  readonly alt = input.required<string>();
  /** Local secondary fallback URL. When explicitly provided (even `""` or `null`), ignores `CO_IMAGE_CONFIG.fallbackSrc`. */
  readonly fallbackSrc = input<string | null | undefined>(undefined);
  /** Local fallback text. When explicitly provided (even `""` or `null`), ignores `CO_IMAGE_CONFIG.fallbackText`. */
  readonly fallbackText = input<string | null | undefined>(undefined);
  /** Static aspect ratio preset applied to the reserved image frame (defaults to `CO_IMAGE_CONFIG.aspectRatio` or `'auto'`). */
  readonly aspectRatio = input<ImageAspectRatio | undefined>(undefined);
  readonly width = input<string | null>(null);
  readonly borderRadius = input<string>('var(--co-radius-md, 8px)');
  readonly objectFit = input<ImageObjectFit | undefined>(undefined);
  readonly objectPosition = input<string>('center');
  readonly loading = input<'lazy' | 'eager' | 'auto' | undefined>(undefined);
  readonly decoding = input<'async' | 'sync' | 'auto'>('async');
  /** Optional load timeout in milliseconds; triggers fallback if exceeded. */
  readonly timeoutMs = input<number | null | undefined>(undefined);

  /** Enables `NgOptimizedImage` automatically for compatible URLs (HTTP/HTTPS/relative). */
  readonly optimized = input<boolean | undefined>(undefined);
  /** Marks the image as LCP priority (`fetchpriority="high"`, eager loading). */
  readonly priority = input<boolean>(false);
  /** Responsive `sizes` attribute forwarded to `NgOptimizedImage`. */
  readonly sizes = input<string | undefined>(undefined);
  /** Responsive `ngSrcset` descriptor forwarded to `NgOptimizedImage` (requires a configured `IMAGE_LOADER`). */
  readonly ngSrcset = input<string | undefined>(undefined);
  /** Disables automatic `srcset` generation on `NgOptimizedImage`. */
  readonly disableOptimizedSrcset = input<boolean>(false);
  /** Optional `NgOptimizedImage` placeholder (`true` or low-res URL). */
  readonly placeholder = input<string | boolean | undefined>(undefined);

  /**
   * Opt-in preset activating all browser-side deterrence options (`blockContextMenu`,
   * `blockDrag`, `blockSelection`, `blockLongPress`). Takes precedence over `downloadable`.
   */
  readonly protected = input<boolean | undefined>(undefined);
  /** Blocks right-click context menu on the image (opt-in deterrence). */
  readonly blockContextMenu = input<boolean>(false);
  /** Blocks drag-and-drop saving of the image (opt-in deterrence). */
  readonly blockDrag = input<boolean>(false);
  /** Disables text/image selection on the container (opt-in deterrence). */
  readonly blockSelection = input<boolean>(false);
  /** Blocks mobile long-press save callout with touch-callout rules and a transparent shield (opt-in deterrence). */
  readonly blockLongPress = input<boolean>(false);

  /** Shows a floating download button when the image is loaded (suppressed if `protected` is `true`). */
  readonly downloadable = input<boolean>(false);
  /** Optional filename used when downloading the image. */
  readonly downloadFilename = input<string>('');
  /** Accessible label for the floating download button. */
  readonly downloadAriaLabel = input<string | undefined>(undefined);

  readonly stageChange = output<ImageStage>();
  readonly loadFailed = output<{ readonly failedSrc: string; readonly reason: string }>();
  readonly downloadRequested = output<CoImageDownloadEvent>();

  protected readonly usingSecondary = signal(false);
  protected readonly downloading = signal(false);
  readonly stage = signal<ImageStage>('loading');
  private timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  private rafHandle: number | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private attemptNonce = 0;

  readonly resolvedAspectRatio = computed<ImageAspectRatio>(
    () => this.aspectRatio() ?? this.imageConfig?.aspectRatio ?? 'auto',
  );
  readonly resolvedObjectFit = computed<ImageObjectFit>(
    () => this.objectFit() ?? this.imageConfig?.objectFit ?? 'cover',
  );
  readonly resolvedLoading = computed<'lazy' | 'eager' | 'auto'>(
    () => this.loading() ?? this.imageConfig?.loading ?? 'lazy',
  );
  readonly resolvedTimeoutMs = computed<number | null>(() => {
    const local = this.timeoutMs();
    return local !== undefined ? local : (this.imageConfig?.timeoutMs ?? null);
  });
  readonly resolvedOptimized = computed<boolean>(
    () => this.optimized() ?? this.imageConfig?.optimized ?? true,
  );
  readonly resolvedProtected = computed<boolean>(
    () => this.protected() ?? this.imageConfig?.protected ?? false,
  );
  readonly resolvedDownloadAriaLabel = computed<string>(
    () =>
      this.downloadAriaLabel() ??
      this.imageConfig?.downloadAriaLabel ??
      this.labelsConfig?.image?.downloadAriaLabel ??
      'Download image',
  );

  readonly resolvedFallbackSrc = computed<string>(() => {
    const local = this.fallbackSrc();
    if (local !== undefined) {
      return local?.trim() ?? '';
    }
    return this.imageConfig?.fallbackSrc?.trim() ?? '';
  });

  readonly activeSrc = computed<string>(() => {
    const primary = this.src()?.trim() ?? '';
    const secondary = this.resolvedFallbackSrc();
    return this.usingSecondary() ? secondary : primary;
  });

  readonly useOptimizedImage = computed<boolean>(
    () =>
      this.resolvedOptimized() &&
      this.resolvedAspectRatio() !== 'auto' &&
      isNgOptimizedEligible(this.activeSrc()),
  );

  protected readonly ngOptimizedLoading = computed<'lazy' | 'eager' | 'auto' | undefined>(() =>
    this.priority() ? undefined : this.resolvedLoading(),
  );

  readonly effectiveBlockContextMenu = computed<boolean>(
    () => this.resolvedProtected() || this.blockContextMenu(),
  );
  readonly effectiveBlockDrag = computed<boolean>(
    () => this.resolvedProtected() || this.blockDrag(),
  );
  readonly effectiveBlockSelection = computed<boolean>(
    () => this.resolvedProtected() || this.blockSelection(),
  );
  readonly effectiveBlockLongPress = computed<boolean>(
    () => this.resolvedProtected() || this.blockLongPress(),
  );

  /** `protected` takes strict precedence over `downloadable` to prevent contradictory UI states. */
  readonly canDownload = computed<boolean>(
    () =>
      this.downloadable() &&
      !this.resolvedProtected() &&
      (this.stage() === 'primary' || this.stage() === 'secondary') &&
      Boolean(this.activeSrc()),
  );

  readonly resolvedFallbackText = computed<string>(() => {
    const local = this.fallbackText();
    const custom =
      local !== undefined
        ? (local?.trim() ?? '')
        : (this.imageConfig?.fallbackText?.trim() ?? '');
    const raw = custom || this.alt().trim() || 'Image unavailable';
    return toTitleCase(raw);
  });

  constructor() {
    effect(() => {
      if (this.resolvedProtected() && this.downloadable()) {
        this.logger?.warn(
          'CoImage: `protected` takes precedence over `downloadable`; the download button is hidden. Use individual block* inputs if you want partial deterrence with downloads enabled.',
        );
      }
    });

    effect(() => {
      const primary = this.src()?.trim() ?? '';
      const secondary = this.resolvedFallbackSrc();
      this.clearTimer();
      this.attemptNonce += 1;

      if (primary) {
        this.usingSecondary.set(false);
        this.updateStage('loading');
        this.armTimeout(this.attemptNonce);
      } else if (secondary) {
        this.usingSecondary.set(true);
        this.updateStage('loading');
        this.armTimeout(this.attemptNonce);
      } else {
        this.usingSecondary.set(false);
        this.updateStage('text');
      }
    });

    // Recover from loads/errors that already completed during SSR hydration or lazy-scroll.
    afterRenderEffect(() => {
      if (!this.isBrowser) return;
      if (this.stage() !== 'loading') return;
      const src = this.activeSrc();
      if (!src) return;
      const img = this.imgEl()?.nativeElement;
      if (!img || typeof img.decode !== 'function') return;

      const nonce = this.attemptNonce;
      this.checkImageElementState(img, nonce);

      if (this.stage() !== 'loading') return;

      if (this.priority() || this.resolvedLoading() === 'eager' || src.startsWith('data:')) {
        if (typeof requestAnimationFrame === 'function') {
          this.clearRaf();
          this.rafHandle = requestAnimationFrame(() => {
            this.rafHandle = null;
            this.verifyImageViaDecode(img, nonce);
          });
        } else {
          this.verifyImageViaDecode(img, nonce);
        }
        return;
      }

      if (typeof IntersectionObserver === 'function') {
        this.clearObserver();
        this.intersectionObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              this.clearObserver();
              this.verifyImageViaDecode(img, nonce);
            }
          },
          { rootMargin: '120px' },
        );
        this.intersectionObserver.observe(this.hostEl.nativeElement);
      }
    });
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.clearRaf();
    this.clearObserver();
  }

  protected onContextMenu(event: Event): void {
    if (this.effectiveBlockContextMenu() || this.effectiveBlockLongPress()) {
      event.preventDefault();
    }
  }

  protected onDragStart(event: Event): void {
    if (this.effectiveBlockDrag()) {
      event.preventDefault();
    }
  }

  protected onSelectStart(event: Event): void {
    if (this.effectiveBlockSelection()) {
      event.preventDefault();
    }
  }

  async triggerDownload(event?: MouseEvent): Promise<void> {
    event?.stopPropagation();
    if (!this.canDownload() || this.downloading()) return;
    const src = this.activeSrc();
    if (!src) return;
    const filename = deriveDownloadFilename(src, this.downloadFilename(), this.alt());
    this.downloadRequested.emit({ src, filename });

    if (!this.isBrowser) return;

    this.downloading.set(true);
    try {
      let href = src;
      let objectUrl: string | null = null;
      if (!src.startsWith('data:') && !src.startsWith('blob:') && typeof fetch === 'function') {
        try {
          const response = await fetch(src, { mode: 'cors' });
          if (response.ok) {
            const blob = await response.blob();
            objectUrl = URL.createObjectURL(blob);
            href = objectUrl;
          }
        } catch {
          // Cross-origin without CORS: fall back to direct anchor download
        }
      }

      const anchor = this.document.createElement('a');
      anchor.href = href;
      anchor.download = filename;
      anchor.rel = 'noopener noreferrer';
      anchor.style.display = 'none';
      this.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      if (objectUrl) {
        setTimeout(() => URL.revokeObjectURL(objectUrl!), 1000);
      }
    } finally {
      this.downloading.set(false);
    }
  }

  async handleLoad(event: Event): Promise<void> {
    const nonce = this.attemptNonce;
    const img = event.target as HTMLImageElement | null;
    if (img && typeof img.decode === 'function') {
      try {
        await img.decode();
      } catch {
        if (nonce === this.attemptNonce) {
          this.handleError('decode-failed');
        }
        return;
      }
    }
    if (nonce !== this.attemptNonce) return;
    this.clearTimer();
    this.updateStage(this.usingSecondary() ? 'secondary' : 'primary');
  }

  handleError(reason: string): void {
    this.clearTimer();
    const failedSrc = this.activeSrc();
    if (failedSrc) {
      this.loadFailed.emit({ failedSrc, reason });
      this.logger?.warn('Image load failed', { failedSrc, reason });
    }

    const secondary = this.resolvedFallbackSrc();
    if (!this.usingSecondary() && secondary && secondary !== failedSrc) {
      this.attemptNonce += 1;
      this.usingSecondary.set(true);
      this.updateStage('loading');
      this.armTimeout(this.attemptNonce);
      return;
    }

    this.updateStage('text');
  }

  private armTimeout(nonce: number): void {
    const ms = this.resolvedTimeoutMs();
    if (!ms || ms <= 0) return;
    this.timeoutHandle = setTimeout(() => {
      if (nonce === this.attemptNonce && this.stage() === 'loading') {
        this.handleError('timeout');
      }
    }, ms);
  }

  private checkImageElementState(img: HTMLImageElement, nonce: number): void {
    if (nonce !== this.attemptNonce || this.stage() !== 'loading') return;
    if (!img.complete) return;
    if (img.naturalWidth > 0) {
      untracked(() => {
        void this.handleLoad({ target: img } as unknown as Event);
      });
    } else {
      untracked(() => {
        this.handleError('already-failed');
      });
    }
  }

  private verifyImageViaDecode(img: HTMLImageElement, nonce: number): void {
    if (nonce !== this.attemptNonce || this.stage() !== 'loading') return;
    if (img.complete) {
      this.checkImageElementState(img, nonce);
      return;
    }
    if (typeof img.decode !== 'function') return;
    void img.decode().then(
      () => {
        if (nonce === this.attemptNonce && this.stage() === 'loading') {
          this.clearTimer();
          this.updateStage(this.usingSecondary() ? 'secondary' : 'primary');
        }
      },
      () => {
        if (nonce === this.attemptNonce && this.stage() === 'loading') {
          this.handleError('decode-failed');
        }
      },
    );
  }

  private clearRaf(): void {
    if (this.rafHandle !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafHandle);
      this.rafHandle = null;
    }
  }

  private clearObserver(): void {
    if (this.intersectionObserver !== null) {
      this.intersectionObserver.disconnect();
      this.intersectionObserver = null;
    }
  }

  private clearTimer(): void {
    if (this.timeoutHandle !== null) {
      clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }

  private updateStage(next: ImageStage): void {
    this.stage.set(next);
    this.stageChange.emit(next);
  }
}
