import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { type MaterialIcon } from '@co-company/angular';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoIcon } from './icon.component';
import { CoMenuPanel, type CoMenuItem } from './menu-panel.component';

export type { CoMenuItem } from './menu-panel.component';

export type CoMenuAlign = 'start' | 'end';
export type CoMenuPosition = 'below' | 'above';
export type CoMenuTriggerVariant = 'icon' | 'outline' | 'ghost' | 'solid';

/**
 * Standalone contextual action menu (`co-menu`) usable anywhere outside or inside tables.
 * Composes `CoMenuPanel` for consistent rendering, submenus, keyboard navigation,
 * smooth scale+fade animations, custom triggers via `[coMenuTrigger]`, `--co-menu-*` tokens,
 * and per-component `[color]`.
 */
@Component({
  selector: 'co-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon, CoMenuPanel],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <div class="co-menu-root">
      <div class="co-menu-trigger-wrap" (click)="onCustomTriggerClick($event)">
        <ng-content select="[coMenuTrigger]" />
      </div>

      @if (!hasCustomTrigger()) {
        <button
          type="button"
          class="co-menu-trigger"
          [class.co-menu-trigger--icon]="triggerVariant() === 'icon' && !triggerLabel()"
          [class.co-menu-trigger--outline]="triggerVariant() === 'outline' || (triggerVariant() === 'icon' && !!triggerLabel())"
          [class.co-menu-trigger--ghost]="triggerVariant() === 'ghost'"
          [class.co-menu-trigger--solid]="triggerVariant() === 'solid'"
          [class.co-menu-trigger--sm]="size() === 'sm'"
          [class.co-menu-trigger--md]="size() === 'md'"
          [class.co-menu-trigger--lg]="size() === 'lg'"
          [class.co-menu-trigger--open]="isOpen()"
          [disabled]="disabled()"
          aria-haspopup="menu"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-label]="triggerLabel() || triggerAriaLabel()"
          (click)="toggle($event)"
          (keydown)="onTriggerKeydown($event)"
        >
          <co-icon [icon]="triggerIcon()" size="1.15rem" />
          @if (triggerLabel()) {
            <span class="co-menu-trigger-label">{{ triggerLabel() }}</span>
            <co-icon
              class="co-menu-trigger-caret"
              [class.co-menu-trigger-caret--open]="isOpen()"
              icon="expand_more"
              size="1rem"
            />
          }
        </button>
      }

      @if (rendered()) {
        <div
          #panelEl
          class="co-menu-panel"
          [class.co-menu-panel--fixed]="useFixedPosition()"
          [class.co-menu-panel--end]="align() === 'end'"
          [class.co-menu-panel--above]="resolvedPosition() === 'above'"
          [class.co-menu-panel--closing]="closing()"
          [style.min-width]="minWidth()"
          [style.top]="useFixedPosition() ? fixedStyle().top : null"
          [style.bottom]="useFixedPosition() ? fixedStyle().bottom : null"
          [style.left]="useFixedPosition() ? fixedStyle().left : null"
          [style.right]="useFixedPosition() ? fixedStyle().right : null"
          (click)="$event.stopPropagation()"
        >
          <co-menu-panel
            #menuPanel
            [items]="visibleItems()"
            [ariaLabel]="triggerLabel() || triggerAriaLabel()"
            [color]="colorDir.resolvedColor()"
            [submenuFlipLeft]="align() === 'end'"
            (itemSelect)="selectItem($event)"
            (requestClose)="close()"
          />
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: stretch;
        vertical-align: middle;
        position: relative;
        font-family: var(--co-menu-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-menu-root {
        position: relative;
        display: inline-flex;
        align-items: stretch;
      }
      .co-menu-trigger-wrap:empty {
        display: none;
      }
      .co-menu-trigger {
        box-sizing: border-box;
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        line-height: 1.25;
        border-radius: var(--co-radius-md, 6px);
        cursor: pointer;
        transition:
          background 150ms ease,
          border-color 150ms ease,
          color 150ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-menu-trigger:active:not(:disabled) {
        transform: scale(0.96);
      }
      .co-menu-trigger:focus-visible {
        outline: 2px solid var(--co-accent, #1652cc);
        outline-offset: 2px;
      }
      .co-menu-trigger:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-menu-trigger--icon {
        width: 34px;
        height: 34px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--co-radius-pill, 9999px);
        background: transparent;
        color: var(--co-menu-trigger-color, var(--co-text-secondary, #4a4a46));
      }
      .co-menu-trigger--icon:hover:not(:disabled),
      .co-menu-trigger--icon.co-menu-trigger--open {
        background: var(--co-menu-trigger-hover-bg, var(--co-surface-layer-2, #ecece9));
        color: var(--co-menu-trigger-hover-color, var(--co-text-primary, #1d1d1b));
      }
      .co-menu-trigger--outline {
        padding: 0 0.9rem;
        border: 1px solid var(--co-border-subtle, #deded9);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-menu-trigger--outline:hover:not(:disabled),
      .co-menu-trigger--outline.co-menu-trigger--open {
        background: var(--co-surface-layer-2, #ecece9);
        border-color: var(--co-accent, #1652cc);
      }
      .co-menu-trigger--ghost {
        padding: 0 0.8rem;
        border: 1px solid transparent;
        background: transparent;
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-menu-trigger--ghost:hover:not(:disabled),
      .co-menu-trigger--ghost.co-menu-trigger--open {
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-menu-trigger--solid {
        padding: 0 0.95rem;
        border: 1px solid var(--co-accent, #1652cc);
        background: var(--co-accent, #1652cc);
        color: var(--co-accent-contrast, #f6f6f6);
      }
      .co-menu-trigger--solid:hover:not(:disabled) {
        background: var(--co-accent-hover, #1244ab);
      }
      .co-menu-trigger--sm:not(.co-menu-trigger--icon) {
        height: 32px;
        padding: 0 0.72rem;
        font-size: 0.8rem;
      }
      .co-menu-trigger--md:not(.co-menu-trigger--icon) {
        height: 38px;
      }
      .co-menu-trigger--lg:not(.co-menu-trigger--icon) {
        height: 44px;
        padding: 0 1.2rem;
        font-size: 0.95rem;
      }
      .co-menu-trigger-label {
        display: inline-block;
        line-height: 1.25;
      }
      .co-menu-trigger-caret {
        transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-menu-trigger-caret--open {
        transform: rotate(180deg);
      }
      .co-menu-panel {
        position: absolute;
        top: calc(100% + 6px);
        left: 0;
        z-index: 1350;
        padding: 0.35rem;
        border-radius: var(--co-menu-radius, var(--co-radius-lg, 10px));
        background: var(--co-menu-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-menu-border, var(--co-border-subtle, #deded9));
        box-shadow: var(--co-menu-shadow, var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18)));
        transform-origin: top left;
        animation: co-menu-in 180ms cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .co-menu-panel--fixed {
        position: fixed;
        top: auto;
        left: auto;
        right: auto;
        bottom: auto;
        max-height: min(340px, calc(100vh - 16px));
        overflow: visible;
      }
      .co-menu-panel--end {
        left: auto;
        right: 0;
        transform-origin: top right;
      }
      .co-menu-panel--above {
        top: auto;
        bottom: calc(100% + 6px);
        transform-origin: bottom left;
        animation-name: co-menu-in-above;
      }
      .co-menu-panel--above.co-menu-panel--end {
        transform-origin: bottom right;
      }
      .co-menu-panel--closing {
        animation: co-menu-out 130ms cubic-bezier(0.4, 0, 1, 1) forwards;
        pointer-events: none;
      }
      @keyframes co-menu-in {
        from {
          opacity: 0;
          transform: translateY(-6px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      @keyframes co-menu-in-above {
        from {
          opacity: 0;
          transform: translateY(6px) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      @keyframes co-menu-out {
        from {
          opacity: 1;
          transform: scale(1);
        }
        to {
          opacity: 0;
          transform: scale(0.96);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-menu-trigger,
        .co-menu-trigger-caret,
        .co-menu-panel {
          animation: none;
          transition: none;
        }
      }
    `,
  ],
})
export class CoMenu {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly colorDir = inject(CoColorDirective);

  readonly items = input.required<readonly CoMenuItem[]>();
  readonly triggerIcon = input<MaterialIcon>('more_vert');
  readonly triggerLabel = input<string>('');
  readonly triggerVariant = input<CoMenuTriggerVariant>('icon');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly triggerAriaLabel = input<string>('Open menu');
  readonly align = input<CoMenuAlign>('end');
  readonly position = input<CoMenuPosition>('below');
  readonly minWidth = input<string>('196px');
  readonly disabled = input<boolean>(false);
  readonly closeOnSelect = input<boolean>(true);

  readonly itemSelect = output<CoMenuItem>();
  readonly openedChange = output<boolean>();

  private readonly customTrigger = contentChild<ElementRef>('coMenuTrigger');
  private readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');
  private readonly menuPanel = viewChild<CoMenuPanel>('menuPanel');

  protected readonly isOpen = signal(false);
  protected readonly rendered = signal(false);
  protected readonly closing = signal(false);
  protected readonly useFixedPosition = signal(false);
  protected readonly resolvedPosition = signal<CoMenuPosition>('below');
  protected readonly fixedStyle = signal<{
    readonly top: string | null;
    readonly bottom: string | null;
    readonly left: string | null;
    readonly right: string | null;
  }>({ top: null, bottom: null, left: null, right: null });

  private closeTimer: ReturnType<typeof setTimeout> | null = null;
  private focusTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly onCaptureScroll = (event: Event): void => {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && this.panelEl()?.nativeElement.contains(target)) {
      return;
    }
    this.updateViewportPosition();
  };

  protected readonly hasCustomTrigger = computed(() => Boolean(this.customTrigger()));
  protected readonly visibleItems = computed(() => this.items().filter((item) => !item.hidden));

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      document.addEventListener('scroll', this.onCaptureScroll, true);
    }
    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        document.removeEventListener('scroll', this.onCaptureScroll, true);
      }
      if (this.closeTimer !== null) clearTimeout(this.closeTimer);
      if (this.focusTimer !== null) clearTimeout(this.focusTimer);
    });
  }

  open(): void {
    if (this.disabled() || this.isOpen()) return;
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.updateViewportPosition();
    this.closing.set(false);
    this.rendered.set(true);
    this.isOpen.set(true);
    this.openedChange.emit(true);
  }

  close(): void {
    if (!this.isOpen() && !this.rendered()) return;
    this.isOpen.set(false);
    this.closing.set(true);
    this.openedChange.emit(false);
    if (this.closeTimer !== null) clearTimeout(this.closeTimer);
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null;
      this.rendered.set(false);
      this.closing.set(false);
    }, 135);
  }

  protected toggle(event?: Event): void {
    event?.stopPropagation();
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  protected onCustomTriggerClick(event: Event): void {
    if (!this.hasCustomTrigger()) return;
    this.toggle(event);
  }

  protected selectItem(item: CoMenuItem): void {
    if (item.disabled) return;
    item.action?.();
    this.itemSelect.emit(item);
    if (this.closeOnSelect()) {
      this.close();
    }
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (!this.isOpen()) {
        event.preventDefault();
        this.open();
        if (this.focusTimer !== null) clearTimeout(this.focusTimer);
        this.focusTimer = setTimeout(() => {
          this.focusTimer = null;
          this.menuPanel()?.focusFirst();
        }, 10);
      }
    } else if (event.key === 'Escape' && this.isOpen()) {
      event.preventDefault();
      this.close();
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  protected onDocumentPointerDown(event: Event): void {
    if (!this.isOpen()) return;
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.close();
    }
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    if (this.isOpen()) {
      this.updateViewportPosition();
    }
  }

  private findFixedContainingBlock(el: HTMLElement): HTMLElement | null {
    let cur = el.parentElement;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      const style = window.getComputedStyle(cur);
      const hasTransform = style.transform && style.transform !== 'none';
      const hasPerspective = style.perspective && style.perspective !== 'none';
      const hasFilter = style.filter && style.filter !== 'none';
      const backdropFilter =
        (style as CSSStyleDeclaration & { backdropFilter?: string }).backdropFilter ?? '';
      const hasBackdrop = backdropFilter !== '' && backdropFilter !== 'none';
      const willChange = style.willChange || '';
      const hasWillChange = /\b(?:transform|perspective|filter|backdrop-filter)\b/.test(willChange);
      const contain = style.contain || '';
      const hasContain = /\b(?:paint|layout|strict|content)\b/.test(contain);
      if (
        hasTransform ||
        hasPerspective ||
        hasFilter ||
        hasBackdrop ||
        hasWillChange ||
        hasContain
      ) {
        return cur;
      }
      cur = cur.parentElement;
    }
    return null;
  }

  private updateViewportPosition(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.useFixedPosition.set(false);
      this.resolvedPosition.set(this.position());
      return;
    }
    const rect = this.hostRef.nativeElement.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      this.useFixedPosition.set(false);
      this.resolvedPosition.set(this.position());
      return;
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const estimatedHeight = Math.min(340, this.visibleItems().length * 42 + 20);
    const gap = 6;
    const margin = 8;

    let placement: CoMenuPosition = this.position();
    if (placement === 'below' && rect.bottom + gap + estimatedHeight > vh - margin && rect.top > estimatedHeight) {
      placement = 'above';
    } else if (placement === 'above' && rect.top - gap - estimatedHeight < margin && vh - rect.bottom > estimatedHeight) {
      placement = 'below';
    }

    this.resolvedPosition.set(placement);
    this.useFixedPosition.set(true);

    // Account for CSS ancestors that establish a `position: fixed` containing block
    // (e.g. transformed overlays such as video control bars, modals, or drawers).
    const cb = this.findFixedContainingBlock(this.hostRef.nativeElement);
    if (cb) {
      const cbRect = cb.getBoundingClientRect();
      const cbStyle = window.getComputedStyle(cb);
      const bl = Number.parseFloat(cbStyle.borderLeftWidth) || 0;
      const bt = Number.parseFloat(cbStyle.borderTopWidth) || 0;
      const br = Number.parseFloat(cbStyle.borderRightWidth) || 0;
      const bb = Number.parseFloat(cbStyle.borderBottomWidth) || 0;
      const padLeft = cbRect.left + bl;
      const padTop = cbRect.top + bt;
      const padRight = cbRect.right - br;
      const padBottom = cbRect.bottom - bb;

      const vertical =
        placement === 'above'
          ? { top: null, bottom: `${padBottom - rect.top + gap}px` }
          : { top: `${rect.bottom + gap - padTop}px`, bottom: null };

      const horizontal =
        this.align() === 'end'
          ? { left: null, right: `${padRight - rect.right}px` }
          : { left: `${rect.left - padLeft}px`, right: null };

      this.fixedStyle.set({ ...vertical, ...horizontal });
      return;
    }

    const vertical =
      placement === 'above'
        ? { top: null, bottom: `${Math.max(margin, vh - rect.top + gap)}px` }
        : { top: `${Math.min(vh - margin, rect.bottom + gap)}px`, bottom: null };

    const horizontal =
      this.align() === 'end'
        ? { left: null, right: `${Math.max(margin, vw - rect.right)}px` }
        : { left: `${Math.max(margin, rect.left)}px`, right: null };

    this.fixedStyle.set({ ...vertical, ...horizontal });
  }
}
