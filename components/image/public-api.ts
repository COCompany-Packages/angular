import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { CO_LOGGER } from '@co-company/angular/services';

export type FallbackImageStage = 'loading' | 'primary' | 'secondary' | 'text';
export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';

/**
 * Accessible, zero-CLS fallback image component (`co-fallback-image`).
 *
 * Detects load failures via the `error` event, optional `timeoutMs`, and `img.decode()`,
 * falls back to `fallbackSrc` if provided, and finally displays centered configurable text
 * while strictly preserving `aspectRatio` and supporting `loading="lazy"`.
 */
@Component({
  selector: 'co-fallback-image',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
          <div class="co-img-skeleton" aria-hidden="true"></div>
        }
        <img
          class="co-img-el"
          [class.co-img-el--ready]="stage() === 'primary' || stage() === 'secondary'"
          [src]="activeSrc()"
          [alt]="alt()"
          [attr.loading]="loading()"
          [attr.decoding]="decoding()"
          [style.object-fit]="objectFit()"
          (load)="handleLoad($event)"
          (error)="handleError('error-event')"
        />
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .co-img-frame {
        position: relative;
        overflow: hidden;
        background: var(--co-surface-layer-2, #f1f5f9);
        color: var(--co-text-secondary, #475569);
        border: 1px solid var(--co-border-subtle, #e2e8f0);
      }
      .co-img-skeleton {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          var(--co-surface-layer-2, #f1f5f9) 25%,
          var(--co-surface-layer-3, #e2e8f0) 50%,
          var(--co-surface-layer-2, #f1f5f9) 75%
        );
        background-size: 200% 100%;
        animation: co-img-shimmer 1.4s ease-in-out infinite;
      }
      @keyframes co-img-shimmer {
        from { background-position: 200% 0; }
        to { background-position: -200% 0; }
      }
      .co-img-el {
        display: block;
        width: 100%;
        height: 100%;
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
        background: var(--co-surface-layer-2, #f1f5f9);
      }
    `,
  ],
})
export class CoFallbackImage implements OnDestroy {
  private readonly logger = inject(CO_LOGGER, { optional: true });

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

  readonly stageChange = output<FallbackImageStage>();
  readonly loadFailed = output<{ readonly failedSrc: string; readonly reason: string }>();

  private readonly usingSecondary = signal(false);
  readonly stage = signal<FallbackImageStage>('loading');
  private timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  private attemptNonce = 0;

  readonly activeSrc = computed<string>(() => {
    const primary = this.src()?.trim() ?? '';
    const secondary = this.fallbackSrc()?.trim() ?? '';
    return this.usingSecondary() ? secondary : primary;
  });

  readonly resolvedFallbackText = computed<string>(() => {
    const custom = this.fallbackText().trim();
    if (custom) return custom;
    const altText = this.alt().trim();
    return altText || 'Image unavailable';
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
  }

  ngOnDestroy(): void {
    this.clearTimer();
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
      this.logger?.warn('Fallback image load failed', { failedSrc, reason });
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

  private clearTimer(): void {
    if (this.timeoutHandle !== null) {
      clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
  }

  private updateStage(next: FallbackImageStage): void {
    this.stage.set(next);
    this.stageChange.emit(next);
  }
}
