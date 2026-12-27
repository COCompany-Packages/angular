import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import type { MaterialIcon } from '@co-company/angular';
import { CoColorDirective } from '@co-company/angular/directives';
import { CoBadge } from './badge.component';
import { CoIcon } from './icon.component';

export interface CoMenuItem {
  readonly id?: string;
  readonly label: string;
  readonly icon?: MaterialIcon;
  readonly shortcut?: string;
  readonly description?: string;
  readonly disabled?: boolean;
  readonly hidden?: boolean;
  readonly danger?: boolean;
  readonly dividerBefore?: boolean;
  readonly groupLabel?: string;
  readonly children?: readonly CoMenuItem[];
  readonly action?: () => void;
}

/**
 * Reusable accessible menu panel (`co-menu-panel`) shared by `CoMenu` (dropdowns/tables)
 * and `CoContextMenu` (right-click context menus). Supports keyboard navigation, nested
 * submenus (`children` with hover + ArrowRight/ArrowLeft), dividers, group headers,
 * danger items, shortcuts, focus preservation (`preserveFocus`), and per-component `[color]`.
 */
@Component({
  selector: 'co-menu-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoBadge, CoIcon],
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <div
      class="co-menu-panel-inner"
      role="menu"
      [attr.aria-label]="ariaLabel()"
      (mousedown)="onPanelMouseDown($event)"
      (keydown)="onKeydown($event)"
    >
      @for (item of visibleItems(); track item.id ?? item.label + '-' + $index; let idx = $index) {
        @if (item.dividerBefore && idx > 0) {
          <div class="co-menu-divider" role="separator"></div>
        }
        @if (item.groupLabel) {
          <div class="co-menu-group-label" role="presentation">{{ item.groupLabel }}</div>
        }

        @let hasSubmenu = hasVisibleChildren(item);
        @let subOpen = openSubmenuIndex() === idx;

        <div
          class="co-menu-item-wrap"
          (mouseenter)="onItemMouseEnter(idx, hasSubmenu)"
          (mouseleave)="onItemMouseLeave(idx)"
        >
          <button
            #menuItemBtn
            type="button"
            role="menuitem"
            class="co-menu-item"
            [class.co-menu-item--danger]="item.danger ?? false"
            [class.co-menu-item--submenu-open]="subOpen"
            [disabled]="item.disabled ?? false"
            [attr.aria-haspopup]="hasSubmenu ? 'menu' : null"
            [attr.aria-expanded]="hasSubmenu ? subOpen : null"
            (click)="onItemClick(item, idx, hasSubmenu, $event)"
          >
            @if (item.icon) {
              <co-icon class="co-menu-item-icon" [icon]="item.icon" size="1.1rem" />
            }
            <span class="co-menu-item-body">
              <span class="co-menu-item-label">{{ item.label }}</span>
              @if (item.description) {
                <small class="co-menu-item-desc">{{ item.description }}</small>
              }
            </span>
            @if (item.shortcut && !hasSubmenu) {
              <co-badge
                class="co-menu-item-shortcut"
                [text]="item.shortcut"
                variant="neutral"
                shape="rounded"
                size="sm"
                [bordered]="true"
                [monospace]="true"
              />
            }
            @if (hasSubmenu) {
              <co-icon class="co-menu-submenu-arrow" icon="chevron_right" size="1rem" />
            }
          </button>

          @if (hasSubmenu && subOpen) {
            <div class="co-menu-submenu-anchor" [class.co-menu-submenu-anchor--left]="submenuFlipLeft()">
              <co-menu-panel
                class="co-menu-submenu-panel"
                [items]="item.children!"
                [ariaLabel]="item.label"
                [preserveFocus]="preserveFocus()"
                [submenuFlipLeft]="submenuFlipLeft()"
                (itemSelect)="onSubmenuSelect($event)"
                (requestClose)="closeSubmenuAndFocus(idx)"
              />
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
        font-family: var(--co-menu-font, var(--co-font-sans, system-ui, sans-serif));
      }
      .co-menu-panel-inner {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
      }
      .co-menu-divider {
        height: 1px;
        margin: 0.25rem 0.4rem;
        background: var(--co-menu-border, var(--co-border-subtle, #deded9));
      }
      .co-menu-group-label {
        padding: 0.35rem 0.7rem 0.15rem;
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: var(--co-text-helper, #61615c);
        user-select: none;
      }
      .co-menu-item-wrap {
        position: relative;
      }
      .co-menu-item {
        appearance: none;
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.7rem;
        padding: 0.52rem 0.75rem;
        border: none;
        border-radius: var(--co-radius-md, 6px);
        background: transparent;
        color: var(--co-menu-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.86rem;
        font-weight: 500;
        line-height: 1.3;
        text-align: left;
        cursor: pointer;
        white-space: nowrap;
        transition:
          background 140ms ease,
          color 140ms ease,
          transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-menu-item:hover:not(:disabled),
      .co-menu-item:focus-visible:not(:disabled),
      .co-menu-item--submenu-open:not(:disabled) {
        background: var(--co-menu-hover-bg, var(--co-surface-layer-2, #ecece9));
        outline: none;
      }
      .co-menu-item:active:not(:disabled) {
        transform: scale(0.985);
      }
      .co-menu-item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .co-menu-item-icon {
        color: var(--co-menu-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
        transition: color 140ms ease;
      }
      .co-menu-item:hover:not(:disabled) .co-menu-item-icon,
      .co-menu-item:focus-visible:not(:disabled) .co-menu-item-icon,
      .co-menu-item--submenu-open:not(:disabled) .co-menu-item-icon {
        color: var(--co-accent, #1652cc);
      }
      .co-menu-item--danger {
        color: var(--co-menu-danger, var(--co-status-error, #c91d26));
      }
      .co-menu-item--danger .co-menu-item-icon {
        color: var(--co-menu-danger, var(--co-status-error, #c91d26));
      }
      .co-menu-item--danger:hover:not(:disabled),
      .co-menu-item--danger:focus-visible:not(:disabled) {
        background: var(--co-status-error-bg, rgba(201, 29, 38, 0.12));
        color: var(--co-menu-danger, var(--co-status-error, #c91d26));
      }
      .co-menu-item--danger:hover:not(:disabled) .co-menu-item-icon {
        color: var(--co-menu-danger, var(--co-status-error, #c91d26));
      }
      .co-menu-item-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
      }
      .co-menu-item-label {
        display: inline-block;
        line-height: 1.15;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }
      .co-menu-item-desc {
        font-size: 0.74rem;
        font-weight: 400;
        color: var(--co-menu-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-menu-item-shortcut,
      .co-menu-submenu-arrow {
        margin-left: auto;
        flex-shrink: 0;
      }
      .co-menu-submenu-arrow {
        color: var(--co-menu-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-menu-item:hover:not(:disabled) .co-menu-item-shortcut,
      .co-menu-item:focus-visible:not(:disabled) .co-menu-item-shortcut {
        --co-badge-color: var(--co-accent, #1652cc);
        --co-badge-bg: color-mix(in srgb, var(--co-accent, #1652cc) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--co-accent, #1652cc) 48%, transparent);
      }
      .co-menu-item--danger:hover:not(:disabled) .co-menu-item-shortcut,
      .co-menu-item--danger:focus-visible:not(:disabled) .co-menu-item-shortcut {
        --co-badge-color: var(--co-menu-danger, var(--co-status-error, #c91d26));
        --co-badge-bg: color-mix(in srgb, var(--co-status-error, #c91d26) 14%, transparent);
        --co-badge-border: color-mix(in srgb, var(--co-status-error, #c91d26) 45%, transparent);
      }
      .co-menu-submenu-anchor {
        position: absolute;
        top: -0.35rem;
        left: calc(100% + 4px);
        z-index: 2;
        min-width: 188px;
        padding: 0.35rem;
        border-radius: var(--co-menu-radius, var(--co-radius-lg, 10px));
        background: var(--co-menu-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-menu-border, var(--co-border-subtle, #deded9));
        box-shadow: var(--co-menu-shadow, var(--co-shadow-md, 0 8px 24px rgba(0, 0, 0, 0.18)));
      }
      .co-menu-submenu-anchor--left {
        left: auto;
        right: calc(100% + 4px);
      }
      @media (prefers-reduced-motion: reduce) {
        .co-menu-item {
          transition: none;
        }
      }
    `,
  ],
})
export class CoMenuPanel {
  readonly items = input.required<readonly CoMenuItem[]>();
  readonly ariaLabel = input<string>('Menu');
  /** Prevents `mousedown` focus theft so active text selections/inputs remain intact (used by context menus). */
  readonly preserveFocus = input<boolean>(false);
  readonly submenuFlipLeft = input<boolean>(false);

  readonly itemSelect = output<CoMenuItem>();
  readonly requestClose = output<void>();

  private readonly itemButtons = viewChildren<ElementRef<HTMLButtonElement>>('menuItemBtn');
  protected readonly openSubmenuIndex = signal<number | null>(null);

  protected readonly visibleItems = computed<readonly CoMenuItem[]>(() =>
    this.items().filter((item) => !item.hidden),
  );

  focusFirst(): void {
    const enabled = this.getEnabledButtons();
    enabled[0]?.focus();
  }

  protected hasVisibleChildren(item: CoMenuItem): boolean {
    return Boolean(item.children && item.children.some((c) => !c.hidden));
  }

  protected onPanelMouseDown(event: MouseEvent): void {
    if (this.preserveFocus()) {
      event.preventDefault();
    }
  }

  protected onItemMouseEnter(idx: number, hasSubmenu: boolean): void {
    this.openSubmenuIndex.set(hasSubmenu ? idx : null);
  }

  protected onItemMouseLeave(idx: number): void {
    if (this.openSubmenuIndex() === idx) {
      this.openSubmenuIndex.set(null);
    }
  }

  protected onItemClick(item: CoMenuItem, idx: number, hasSubmenu: boolean, event: Event): void {
    event.stopPropagation();
    if (item.disabled) return;
    if (hasSubmenu) {
      this.openSubmenuIndex.set(this.openSubmenuIndex() === idx ? null : idx);
      return;
    }
    this.itemSelect.emit(item);
  }

  protected onSubmenuSelect(item: CoMenuItem): void {
    this.openSubmenuIndex.set(null);
    this.itemSelect.emit(item);
  }

  protected closeSubmenuAndFocus(idx: number): void {
    this.openSubmenuIndex.set(null);
    this.itemButtons()[idx]?.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const enabled = this.getEnabledButtons();
    if (enabled.length === 0) return;

    const currentIdx = enabled.findIndex((el) => el === document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      event.stopPropagation();
      enabled[(currentIdx + 1) % enabled.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      event.stopPropagation();
      enabled[(currentIdx - 1 + enabled.length) % enabled.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      event.stopPropagation();
      enabled[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      event.stopPropagation();
      enabled[enabled.length - 1]?.focus();
    } else if (event.key === 'ArrowRight') {
      const allButtons = this.itemButtons().map((b) => b.nativeElement);
      const rawIdx = allButtons.findIndex((el) => el === document.activeElement);
      const item = rawIdx >= 0 ? this.visibleItems()[rawIdx] : undefined;
      if (item && this.hasVisibleChildren(item)) {
        event.preventDefault();
        event.stopPropagation();
        this.openSubmenuIndex.set(rawIdx);
      }
    } else if (event.key === 'ArrowLeft' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.openSubmenuIndex.set(null);
      this.requestClose.emit();
    }
  }

  private getEnabledButtons(): HTMLButtonElement[] {
    return this.itemButtons()
      .map((ref) => ref.nativeElement)
      .filter((el) => !el.disabled);
  }
}
