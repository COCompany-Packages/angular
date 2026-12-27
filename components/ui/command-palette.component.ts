import { CoColorDirective } from '@co-company/angular/directives';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import { CoBadge } from './badge.component';
import { CoIcon } from './icon.component';

export interface CoCommandItem {
  readonly id: string;
  readonly label: string;
  readonly group?: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly shortcut?: string;
  readonly keywords?: readonly string[];
  readonly disabled?: boolean;
}

const CMD_EXIT_MS = 190;

/**
 * Global Command Palette (`co-command-palette`) triggered by `Ctrl+K` / `Cmd+K` or `[(open)]`,
 * with smooth spring enter/exit transitions, instant filtering, keyboard navigation, and CSS tokens.
 */
@Component({
  selector: 'co-command-palette',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoBadge, CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (rendered()) {
      <div class="co-cmd-root" [class.co-cmd-root--closing]="closing()">
        <div class="co-cmd-backdrop" aria-hidden="true" (click)="close()"></div>
        <section
          class="co-cmd-dialog"
          [class.co-cmd-dialog--closing]="closing()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="ariaLabel()"
        >
          <div class="co-cmd-search">
            <co-icon icon="search" size="1.2rem" />
            <input
              #queryInput
              type="text"
              class="co-cmd-input"
              [value]="query()"
              [placeholder]="placeholder()"
              [attr.aria-label]="placeholder()"
              (input)="onQueryInput($event)"
              (keydown)="onInputKeydown($event)"
            />
            <co-badge
              class="co-cmd-esc"
              text="ESC"
              variant="neutral"
              shape="rounded"
              size="sm"
              [bordered]="true"
              [monospace]="true"
            />
          </div>

          <div class="co-cmd-results" role="listbox">
            @if (filteredCommands().length === 0) {
              <p class="co-cmd-empty">{{ emptyMessage() }}</p>
            } @else {
              @for (item of filteredCommands(); track item.id; let idx = $index) {
                <button
                  type="button"
                  role="option"
                  class="co-cmd-item"
                  [class.co-cmd-item--active]="highlightedIndex() === idx"
                  [disabled]="item.disabled ?? false"
                  [attr.aria-selected]="highlightedIndex() === idx"
                  (mouseenter)="highlightedIndex.set(idx)"
                  (click)="execute(item)"
                >
                  @if (item.icon) {
                    <co-icon class="co-cmd-item-icon" [icon]="item.icon" size="1.15rem" />
                  }
                  <span class="co-cmd-item-text">
                    <span class="co-cmd-item-label">{{ item.label }}</span>
                    @if (item.description) {
                      <small class="co-cmd-item-desc">{{ item.description }}</small>
                    }
                  </span>
                  @if (item.group) {
                    <co-badge class="co-cmd-group" [text]="item.group" variant="neutral" size="sm" />
                  }
                  @if (item.shortcut) {
                    <co-badge
                      class="co-cmd-shortcut"
                      [text]="item.shortcut"
                      variant="neutral"
                      shape="rounded"
                      size="sm"
                      [bordered]="true"
                      [monospace]="true"
                    />
                  }
                </button>
              }
            }
          </div>
        </section>
      </div>
    }
  `,
  styles: [
    `
      .co-cmd-root {
        position: fixed;
        inset: 0;
        z-index: var(--co-z-command, 1400);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: min(14vh, 110px) 1rem 1rem;
      }
      .co-cmd-root--closing {
        pointer-events: none;
      }
      .co-cmd-backdrop {
        position: fixed;
        inset: 0;
        background: var(--co-cmd-backdrop, var(--co-backdrop, rgba(15, 15, 14, 0.52)));
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        animation: co-cmd-fade-in 210ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      .co-cmd-root--closing .co-cmd-backdrop {
        animation: co-cmd-fade-out 180ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      .co-cmd-dialog {
        position: relative;
        z-index: 1;
        width: min(580px, 94vw);
        border-radius: var(--co-cmd-radius, var(--co-radius-lg, 10px));
        border: 1px solid var(--co-cmd-border, var(--co-border-subtle, #deded9));
        background: var(--co-cmd-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-cmd-text, var(--co-text-primary, #1d1d1b));
        box-shadow: var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.3));
        font-family: var(--co-cmd-font, var(--co-font-sans, system-ui, sans-serif));
        overflow: hidden;
        will-change: transform, opacity;
        animation: co-cmd-pop-in 240ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .co-cmd-dialog--closing {
        animation: co-cmd-pop-out 180ms cubic-bezier(0.4, 0, 1, 1) forwards;
      }
      .co-cmd-search {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        padding: 0.8rem 1rem;
        border-bottom: 1px solid var(--co-cmd-border, var(--co-border-subtle, #deded9));
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-cmd-input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--co-cmd-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.94rem;
      }
      .co-cmd-esc,
      .co-cmd-shortcut,
      .co-cmd-group {
        flex-shrink: 0;
      }
      .co-cmd-results {
        max-height: 340px;
        overflow-y: auto;
        padding: 0.4rem;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .co-cmd-empty {
        margin: 0;
        padding: 1.5rem 1rem;
        text-align: center;
        font-size: 0.84rem;
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-cmd-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.65rem;
        padding: 0.58rem 0.75rem;
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: left;
        cursor: pointer;
        transition:
          background-color 140ms ease,
          transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-cmd-item--active {
        background: var(--co-cmd-surface, var(--co-surface-layer-2, #ecece9));
      }
      .co-cmd-item--active .co-cmd-shortcut {
        --co-badge-color: var(--co-cmd-accent, var(--co-accent, #1652cc));
        --co-badge-bg: color-mix(in srgb, var(--co-cmd-accent, var(--co-accent, #1652cc)) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--co-cmd-accent, var(--co-accent, #1652cc)) 45%, transparent);
      }
      .co-cmd-item:active:not(:disabled) {
        transform: scale(0.99);
      }
      .co-cmd-item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-cmd-item-icon {
        color: var(--co-cmd-accent, var(--co-accent, #1652cc));
      }
      .co-cmd-item-text {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .co-cmd-item-label {
        font-size: 0.86rem;
        font-weight: 500;
      }
      .co-cmd-item-desc {
        font-size: 0.75rem;
        color: var(--co-cmd-muted, var(--co-text-secondary, #4a4a46));
      }
      @keyframes co-cmd-fade-in {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes co-cmd-fade-out {
        from {
          opacity: 1;
        }
        to {
          opacity: 0;
        }
      }
      @keyframes co-cmd-pop-in {
        from {
          opacity: 0;
          transform: translate3d(0, -14px, 0) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
      }
      @keyframes co-cmd-pop-out {
        from {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
        }
        to {
          opacity: 0;
          transform: translate3d(0, -10px, 0) scale(0.97);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-cmd-backdrop,
        .co-cmd-dialog {
          animation: none !important;
        }
      }
    `,
  ],
})
export class CoCommandPalette {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly queryInput = viewChild<ElementRef<HTMLInputElement>>('queryInput');

  readonly open = model<boolean>(false);
  readonly commands = input<readonly CoCommandItem[]>([]);
  readonly placeholder = input<string>('Type a command or search…');
  readonly emptyMessage = input<string>('No matching commands found.');
  readonly ariaLabel = input<string>('Command palette');
  readonly enableGlobalShortcut = input<boolean>(true);

  readonly commandSelect = output<CoCommandItem>();

  protected readonly query = signal<string>('');
  protected readonly highlightedIndex = signal<number>(0);
  protected readonly rendered = signal<boolean>(false);
  protected readonly closing = signal<boolean>(false);
  private closeTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly filteredCommands = computed(() => {
    const q = this.query().trim().toLowerCase();
    const list = this.commands();
    if (!q) return list;
    return list.filter((item) => {
      const hay = [
        item.label,
        item.description ?? '',
        item.group ?? '',
        ...(item.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  });

  constructor() {
    if (this.isBrowser) {
      const onGlobalKey = (ev: KeyboardEvent) => {
        if (!this.enableGlobalShortcut()) return;
        if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
          ev.preventDefault();
          this.open.set(!this.open());
        } else if (ev.key === 'Escape' && this.open()) {
          ev.preventDefault();
          this.close();
        }
      };
      this.document.addEventListener('keydown', onGlobalKey);
      this.destroyRef.onDestroy(() => this.document.removeEventListener('keydown', onGlobalKey));
    }

    effect(() => {
      const isOpen = this.open();
      untracked(() => {
        this.clearCloseTimer();
        if (isOpen) {
          this.closing.set(false);
          this.rendered.set(true);
          this.query.set('');
          this.highlightedIndex.set(0);
          if (this.isBrowser) {
            setTimeout(() => this.queryInput()?.nativeElement.focus(), 0);
          }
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
            }, CMD_EXIT_MS);
          }
        }
      });
    });

    this.destroyRef.onDestroy(() => this.clearCloseTimer());
  }

  close(): void {
    this.open.set(false);
  }

  protected onQueryInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.highlightedIndex.set(0);
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    const items = this.filteredCommands();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (items.length > 0) {
        this.highlightedIndex.update((i) => (i + 1) % items.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (items.length > 0) {
        this.highlightedIndex.update((i) => (i - 1 + items.length) % items.length);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = items[this.highlightedIndex()];
      if (target) this.execute(target);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }

  protected execute(item: CoCommandItem): void {
    if (item.disabled) return;
    this.commandSelect.emit(item);
    this.close();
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
