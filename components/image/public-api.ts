import { isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CoSkeleton } from '@co-company/angular/components/ui';
import { CO_LOGGER } from '@co-company/angular/services';
import { toTitleCase } from '@co-company/utils';

export type ImageStage = 'loading' | 'primary' | 'secondary' | 'text';
export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';

/**
 * Accessible, zero-CLS image component (`co-image`) with progressive fallback.
 *
 * Detects load failures via the `error` event, optional `timeoutMs`, and `img.decode()`,
 * falls back to `fallbackSrc` if provided, and finally displays centered configurable text
 * while strictly preserving `aspectRatio` and supporting `loading="lazy"`.
 */
@Component({
  selector: 'co-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoSkeleton],
  template: `
    <div
      class="co-img-frame"
      [style.aspect-ratio]="aspectRatio()"
      [style.width]="width() ?? '100%'"
      [style.border-radius]="borderRadius()"
      [attr.role]="stage() === 'text' ? 'img' : null"
      [attr.aria-label]="stage() === 'text' ? (alt() || resolvedFallbackText()) : null"
      [attr.data-stage]="stage()"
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
          <img
            #imgEl
            class="co-img-el"
            [class.co-img-el--ready]="stage() === 'primary'"
            [src]="activeSrc()"
            [alt]="alt()"
            [attr.loading]="loading()"
            [attr.decoding]="decoding()"
            [style.object-fit]="objectFit()"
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
            [attr.loading]="loading()"
            [attr.decoding]="decoding()"
            [style.object-fit]="objectFit()"
            (load)="handleLoad($event)"
            (error)="handleError('error-event')"
          />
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
        overflow: hidden;
        background: var(--co-surface-layer-2, #f1f5f9);
        color: var(--co-text-secondary, #475569);
        border: 1px solid var(--co-border-subtle, #e2e8f0);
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
        opacity: 0;
        transition: opacity 180ms ease;
      }
      .co-img-el--ready {
        opacity: 1;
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
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly imgEl = viewChild<ElementRef<HTMLImageElement>>('imgEl');

  readonly src = input<string | null | undefined>(null);
  readonly fallbackSrc = input<string | null | undefined>(null);
  readonly fallbackText = input<string>('');
  readonly alt = input<string>('');
  readonly aspectRatio = input<string>('16 / 9');
  readonly width = input<string | null>(null);
  readonly borderRadius = input<string>('var(--co-radius-md, 8px)');
  readonly objectFit = input<ImageObjectFit>('cover');
  readonly loading = input<'lazy' | 'eager'>('lazy');
  readonly decoding = input<'async' | 'sync' | 'auto'>('async');
  /** Optional load timeout in milliseconds; triggers fallback if exceeded. */
  readonly timeoutMs = input<number | null>(null);

  readonly stageChange = output<ImageStage>();
  readonly loadFailed = output<{ readonly failedSrc: string; readonly reason: string }>();

  protected readonly usingSecondary = signal(false);
  readonly stage = signal<ImageStage>('loading');
  private timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  private rafHandle: number | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private attemptNonce = 0;

  readonly activeSrc = computed<string>(() => {
    const primary = this.src()?.trim() ?? '';
    const secondary = this.fallbackSrc()?.trim() ?? '';
    return this.usingSecondary() ? secondary : primary;
  });

  readonly resolvedFallbackText = computed<string>(() => {
    const custom = this.fallbackText().trim();
    const raw = custom || this.alt().trim() || 'Image unavailable';
    return toTitleCase(raw);
  });

  constructor() {
    effect(() => {
      const primary = this.src()?.trim() ?? '';
      const secondary = this.fallbackSrc()?.trim() ?? '';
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

      // Eager images or data: URIs can be verified directly via decode() on the next frame.
      if (this.loading() === 'eager' || src.startsWith('data:')) {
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

      // For lazy network images below the fold, verify once entering the viewport without breaking lazy loading.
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

    const secondary = this.fallbackSrc()?.trim() ?? '';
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
    const ms = this.timeoutMs();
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
