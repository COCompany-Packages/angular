import { CoColorDirective } from '@co-company/angular/directives';
import { isPlatformBrowser } from '@angular/common';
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
  viewChildren,
} from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import { CoIcon } from './icon.component';

export type CoTabsVariant = 'underline' | 'pill';

export interface CoTabItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: MaterialIcon;
  readonly badge?: string | number;
  readonly disabled?: boolean;
  readonly content?: string;
}

interface IndicatorRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly ready: boolean;
}

/**
 * Accessible keyboard-navigable Tabs component (`co-tabs`) supporting `underline` and `pill`
 * styles with a fluid sliding indicator, directional panel transitions, icons, badges,
 * ArrowLeft/ArrowRight/Home/End navigation, and CSS tokens.
 */
@Component({
  selector: 'co-tabs',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="co-tabs" [class.co-tabs--pill]="variant() === 'pill'">
      <div
        #tablistEl
        class="co-tabs-list"
        [class.co-tabs-list--gliding]="indicator().ready"
        role="tablist"
        [attr.aria-label]="ariaLabel()"
        (keydown)="onTablistKeydown($event)"
      >
        @if (indicator().ready) {
          <span
            class="co-tabs-glider"
            aria-hidden="true"
            [style.transform]="'translate3d(' + indicator().x + 'px, ' + indicator().y + 'px, 0)'"
            [style.width.px]="indicator().width"
            [style.height.px]="variant() === 'pill' ? indicator().height : 2"
          ></span>
        }
        @for (tab of tabs(); track tab.id) {
          <button
            #tabBtn
            type="button"
            role="tab"
            class="co-tab"
            [id]="'co-tab-' + tab.id"
            [attr.data-tab-id]="tab.id"
            [class.co-tab--active]="activeTab()?.id === tab.id"
            [disabled]="tab.disabled ?? false"
            [attr.aria-selected]="activeTab()?.id === tab.id"
            [attr.aria-controls]="'co-tabpanel-' + tab.id"
            [attr.tabindex]="activeTab()?.id === tab.id ? 0 : -1"
            (click)="selectTab(tab)"
          >
            @if (tab.icon) {
              <co-icon [icon]="tab.icon" size="1.05rem" />
            }
            <span>{{ tab.label }}</span>
            @if (tab.badge !== undefined && tab.badge !== null) {
              <span class="co-tab-badge">{{ tab.badge }}</span>
            }
          </button>
        }
      </div>

      @if (activeTab(); as active) {
        <div class="co-tabs-viewport">
          @for (panel of [active]; track panel.id) {
            <div
              class="co-tabs-panel"
              [class.co-tabs-panel--right]="tabDirection() === 'right'"
              [class.co-tabs-panel--left]="tabDirection() === 'left'"
              role="tabpanel"
              [id]="'co-tabpanel-' + panel.id"
              [attr.aria-labelledby]="'co-tab-' + panel.id"
            >
              @if (panel.content) {
                <p class="co-tabs-text">{{ panel.content }}</p>
              }
              <ng-content />
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-tabs {
        display: flex;
        flex-direction: column;
        gap: var(--co-space-3, 0.75rem);
        font-family: var(--co-tabs-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-tabs-list {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.25rem;
        border-bottom: 1px solid var(--co-tabs-border, var(--co-border-subtle, #deded9));
        background: var(--co-tabs-bg, transparent);
      }
      .co-tabs--pill .co-tabs-list {
        border-bottom: 0;
        padding: 0.25rem;
        border-radius: var(--co-tabs-radius, var(--co-radius-md, 6px));
        background: var(--co-surface-layer-2, #ecece9);
        width: fit-content;
        max-width: 100%;
      }
      .co-tabs-glider {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 0;
        pointer-events: none;
        background: var(--co-tabs-indicator, var(--co-accent, #1652cc));
        border-radius: 999px;
        will-change: transform, width;
        transition:
          transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
          width 260ms cubic-bezier(0.22, 1, 0.36, 1),
          height 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-tabs--pill .co-tabs-glider {
        background: var(--co-surface-layer-1, #ffffff);
        border-radius: var(--co-radius-sm, 4px);
        box-shadow: var(--co-shadow-sm, 0 1px 4px rgba(0, 0, 0, 0.1));
      }
      .co-tab {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.42rem;
        padding: 0.55rem 0.9rem;
        border: 0;
        background: transparent;
        color: var(--co-tabs-text, var(--co-text-secondary, #4a4a46));
        font-family: inherit;
        font-size: 0.85rem;
        font-weight: 500;
        line-height: 1.25;
        cursor: pointer;
        border-radius: var(--co-radius-sm, 4px) var(--co-radius-sm, 4px) 0 0;
        transition: color 180ms ease, background-color 180ms ease;
      }
      .co-tab:hover:not(:disabled) {
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-tab--active {
        color: var(--co-tabs-active-text, var(--co-accent, #1652cc));
      }
      /* Fallback static indicator before measurement or in SSR */
      .co-tabs-list:not(.co-tabs-list--gliding) .co-tab--active::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -1px;
        height: 2px;
        background: var(--co-tabs-indicator, var(--co-accent, #1652cc));
      }
      .co-tabs--pill .co-tab {
        padding: 0.42rem 0.85rem;
        border-radius: var(--co-radius-sm, 4px);
      }
      .co-tabs--pill .co-tabs-list:not(.co-tabs-list--gliding) .co-tab--active {
        background: var(--co-surface-layer-1, #ffffff);
        box-shadow: var(--co-shadow-sm, 0 1px 4px rgba(0, 0, 0, 0.08));
      }
      .co-tabs--pill .co-tab--active::after {
        display: none;
      }
      .co-tab:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-tab > span {
        display: inline-block;
        line-height: 1;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      .co-tab-badge {
        display: inline-block;
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        padding: 0.2rem 0.44rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-tabs-active-bg, var(--co-accent-subtle, #e8effc));
        color: var(--co-tabs-active-text, var(--co-accent, #1652cc));
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
        transition: background-color 180ms ease, color 180ms ease;
      }
      .co-tabs-viewport {
        overflow: hidden;
      }
      .co-tabs-panel {
        padding: var(--co-space-2, 0.5rem) 0;
      }
      .co-tabs-panel--right {
        animation: co-tab-slide-right 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-tabs-panel--left {
        animation: co-tab-slide-left 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-tabs-text {
        margin: 0;
        font-size: 0.875rem;
        color: var(--co-text-secondary, #4a4a46);
        line-height: 1.5;
      }
      @keyframes co-tab-slide-right {
        from {
          opacity: 0;
          transform: translate3d(12px, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @keyframes co-tab-slide-left {
        from {
          opacity: 0;
          transform: translate3d(-12px, 0, 0);
        }
        to {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-tabs-glider {
          transition: none;
        }
        .co-tabs-panel--right,
        .co-tabs-panel--left {
          animation: none;
        }
      }
    `,
  ],
})
export class CoTabs {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly tablistEl = viewChild<ElementRef<HTMLElement>>('tablistEl');
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabBtn');

  readonly tabs = input<readonly CoTabItem[]>([]);
  readonly activeTabId = model<string | null>(null);
  readonly variant = input<CoTabsVariant>('underline');
  readonly ariaLabel = input<string>('Tabs');

  readonly tabChange = output<CoTabItem>();

  protected readonly tabDirection = signal<'right' | 'left'>('right');
  protected readonly indicator = signal<IndicatorRect>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  protected readonly activeTab = computed<CoTabItem | null>(() => {
    const list = this.tabs();
    if (list.length === 0) return null;
    const id = this.activeTabId();
    return (
      (id ? list.find((t) => t.id === id && !t.disabled) : null) ??
      list.find((t) => !t.disabled) ??
      list[0] ??
      null
    );
  });

  constructor() {
    effect(() => {
      const list = this.tabs();
      untracked(() => {
        const id = this.activeTabId();
        if (list.length > 0 && (!id || !list.some((t) => t.id === id))) {
          const first = list.find((t) => !t.disabled) ?? list[0];
          if (first) this.activeTabId.set(first.id);
        }
      });
    });

    // Recompute sliding glider position whenever active tab, tabs list, or variant changes
    effect(() => {
      this.activeTab();
      this.variant();
      this.tabButtons();
      if (!this.isBrowser) return;
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => this.measureIndicator());
      } else {
        this.measureIndicator();
      }
    });

    if (this.isBrowser && typeof ResizeObserver !== 'undefined') {
      let observer: ResizeObserver | null = null;
      effect(() => {
        const listEl = this.tablistEl()?.nativeElement;
        observer?.disconnect();
        if (!listEl) return;
        observer = new ResizeObserver(() => this.measureIndicator());
        observer.observe(listEl);
      });
      this.destroyRef.onDestroy(() => observer?.disconnect());
    }
  }

  selectTab(tab: CoTabItem): void {
    if (tab.disabled) return;
    const list = this.tabs();
    const prevIdx = list.findIndex((t) => t.id === this.activeTab()?.id);
    const nextIdx = list.findIndex((t) => t.id === tab.id);
    if (prevIdx !== -1 && nextIdx !== -1 && nextIdx !== prevIdx) {
      this.tabDirection.set(nextIdx > prevIdx ? 'right' : 'left');
    }
    this.activeTabId.set(tab.id);
    this.tabChange.emit(tab);
  }

  protected onTablistKeydown(event: KeyboardEvent): void {
    const enabled = this.tabs().filter((t) => !t.disabled);
    if (enabled.length < 2) return;
    const curIdx = enabled.findIndex((t) => t.id === this.activeTab()?.id);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = enabled[(curIdx + 1) % enabled.length];
      if (next) this.selectTab(next);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = enabled[(curIdx - 1 + enabled.length) % enabled.length];
      if (prev) this.selectTab(prev);
    } else if (event.key === 'Home') {
      event.preventDefault();
      if (enabled[0]) this.selectTab(enabled[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = enabled[enabled.length - 1];
      if (last) this.selectTab(last);
    }
  }

  private measureIndicator(): void {
    const active = this.activeTab();
    if (!active) return;
    const btn = this.tabButtons().find(
      (el) => el.nativeElement.getAttribute('data-tab-id') === active.id,
    )?.nativeElement;
    if (!btn || btn.offsetWidth === 0) return;

    const isPill = this.variant() === 'pill';
    this.indicator.set({
      x: btn.offsetLeft,
      y: isPill ? btn.offsetTop : btn.offsetTop + btn.offsetHeight - 1,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
      ready: true,
    });
  }
}
