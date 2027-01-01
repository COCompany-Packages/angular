import { CoColorDirective } from '@co-company/angular/directives';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { CO_LABELS_CONFIG } from '@co-company/angular';
import { CoIcon } from './icon.component';

export type CoDrawerPosition = 'right' | 'left';

const DRAWER_EXIT_MS = 230;

/**
 * Accessible slide-over Drawer panel (`co-drawer`) with blurred backdrop, smooth enter and exit
 * slide transitions, Escape dismissal, header/footer slots, and CSS token parameterization.
 */
@Component({
  selector: 'co-drawer',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  template: `
    @if (rendered()) {
      <div class="co-drawer-root" [class.co-drawer-root--closing]="closing()">
        <div
          class="co-drawer-backdrop"
          aria-hidden="true"
          (click)="onBackdropClick()"
        ></div>
        <aside
          class="co-drawer-panel"
          [class.co-drawer-panel--left]="position() === 'left'"
          [class.co-drawer-panel--closing]="closing()"
          [style.width]="width()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || 'Side panel'"
        >
          <header class="co-drawer-header">
            <div class="co-drawer-headings">
              @if (title()) {
                <h2 class="co-drawer-title">{{ title() }}</h2>
              }
              @if (subtitle()) {
                <p class="co-drawer-subtitle">{{ subtitle() }}</p>
              }
              <ng-content select="[coDrawerHeader]" />
            </div>
            <button
              type="button"
              class="co-drawer-close"
              [attr.aria-label]="resolvedCloseAriaLabel()"
              (click)="close()"
            >
              <co-icon icon="close" size="1.2rem" />
            </button>
          </header>

          <div class="co-drawer-body">
            <ng-content />
          </div>

          <footer class="co-drawer-footer">
            <ng-content select="[coDrawerFooter]" />
          </footer>
        </aside>
      </div>
    }
  `,
  styles: [
    `
      .co-drawer-root {
        position: fixed;
        inset: 0;
        z-index: var(--co-z-drawer, 1300);
        display: flex;
      }
      .co-drawer-root--closing {
        pointer-events: none;
      }
      .co-drawer-backdrop {
        position: fixed;
        inset: 0;
        background: var(--co-drawer-backdrop, var(--co-backdrop, rgba(15, 15, 14, 0.52)));
        backdrop-filter: blur(4px);
        -webkit-backdrop-filter: blur(4px);
        animation: co-drawer-fade-in 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .co-drawer-root--closing .co-drawer-backdrop {
        animation: co-drawer-fade-out 220ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      .co-drawer-panel {
        position: fixed;
        top: 0;
        bottom: 0;
        right: 0;
        max-width: 94vw;
        display: flex;
        flex-direction: column;
        background: var(--co-drawer-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-drawer-text, var(--co-text-primary, #1d1d1b));
        border-left: 1px solid var(--co-drawer-border, var(--co-border-subtle, #deded9));
        box-shadow: var(--co-drawer-shadow, var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28)));
        font-family: var(--co-drawer-font, var(--co-font-sans, system-ui, sans-serif));
        will-change: transform, opacity;
        animation: co-drawer-slide-in-right 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .co-drawer-panel--closing {
        animation: co-drawer-slide-out-right 220ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      .co-drawer-panel--left {
        right: auto;
        left: 0;
        border-left: 0;
        border-right: 1px solid var(--co-drawer-border, var(--co-border-subtle, #deded9));
        animation: co-drawer-slide-in-left 280ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .co-drawer-panel--left.co-drawer-panel--closing {
        animation: co-drawer-slide-out-left 220ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      .co-drawer-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
        padding: var(--co-space-4, 1rem) var(--co-space-5, 1.5rem);
        border-bottom: 1px solid var(--co-drawer-border, var(--co-border-subtle, #deded9));
      }
      .co-drawer-headings {
        min-width: 0;
        flex: 1;
      }
      .co-drawer-title {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 500;
        line-height: 1.3;
      }
      .co-drawer-subtitle {
        margin: 0.2rem 0 0;
        font-size: 0.82rem;
        color: var(--co-drawer-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-drawer-close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 0;
        background: transparent;
        color: var(--co-drawer-muted, var(--co-text-secondary, #4a4a46));
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
      }
      .co-drawer-close:hover {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-drawer-text, var(--co-text-primary, #1d1d1b));
      }
      .co-drawer-close:active {
        transform: scale(0.92);
      }
      .co-drawer-body {
        flex: 1;
        overflow-y: auto;
        padding: var(--co-space-5, 1.5rem);
      }
      .co-drawer-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
        padding: var(--co-space-3, 0.75rem) var(--co-space-5, 1.5rem);
        border-top: 1px solid var(--co-drawer-border, var(--co-border-subtle, #deded9));
      }
      .co-drawer-footer:empty {
        display: none;
      }
      @keyframes co-drawer-fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes co-drawer-fade-out {
        from {
          opacity: 1;
        }
        to {
          opacity: 0;
        }
      }
      @keyframes co-drawer-slide-in-right {
        from {
          opacity: 0.6;
          transform: translate3d(100%, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes co-drawer-slide-out-right {
        from {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
        to {
          opacity: 0.6;
          transform: translate3d(100%, 0, 0);
        }
      }
      @keyframes co-drawer-slide-in-left {
        from {
          opacity: 0.6;
          transform: translate3d(-100%, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes co-drawer-slide-out-left {
        from {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
        to {
          opacity: 0.6;
          transform: translate3d(-100%, 0, 0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-drawer-backdrop,
        .co-drawer-panel {
          animation: none !important;
        }
      }
    `,
  ],
})
export class CoDrawer {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly destroyRef = inject(DestroyRef);

  readonly open = model<boolean>(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly position = input<CoDrawerPosition>('right');
  readonly width = input<string>('440px');
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closeOnEscape = input<boolean>(true);
  readonly closeAriaLabel = input<string | undefined>(undefined);

  protected readonly resolvedCloseAriaLabel = computed(
    () =>
      this.closeAriaLabel() ??
      this.labels?.drawer?.closeAriaLabel ??
      this.labels?.common?.close ??
      'Close panel',
  );

  readonly closed = output<void>();

  protected readonly rendered = signal<boolean>(false);
  protected readonly closing = signal<boolean>(false);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (this.isBrowser) {
      const onKeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape' && this.open() && this.closeOnEscape()) {
          ev.preventDefault();
          this.close();
        }
      };
      this.document.addEventListener('keydown', onKeydown);
      this.destroyRef.onDestroy(() => this.document.removeEventListener('keydown', onKeydown));
    }

    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        this.clearCloseTimer();
        if (isOpen) {
          this.closing.set(false);
          this.rendered.set(true);
        } else if (this.rendered()) {
          if (!this.isBrowser || this.prefersReducedMotion()) {
            this.closing.set(false);
            this.rendered.set(false);
          } else {
            this.closing.set(true);
            this.closeTimer = setTimeout(() => {
              this.closeTimer = null;
              this.closing.set(false);
              this.rendered.set(false);
            }, DRAWER_EXIT_MS);
          }
        }
        if (this.isBrowser) {
          this.document.body.style.overflow = isOpen ? 'hidden' : '';
        }
      });
    });

    this.destroyRef.onDestroy(() => {
      this.clearCloseTimer();
      if (this.isBrowser) this.document.body.style.overflow = '';
    });
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  protected onBackdropClick(): void {
    if (this.closeOnBackdrop()) this.close();
  }

  private clearCloseTimer(): void {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
  }

  private prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
