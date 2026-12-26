import { BreakpointObserver } from '@angular/cdk/layout';
import {
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  type AppShellNavItem,
  type BadgeVariant,
  type BreadcrumbItem,
  type CoBrandLogoVariant,
  type MaterialIcon,
  type StatePanelMode,
  type UploadableFileType,
} from '@co-company/angular';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';
import { CoThemeService } from '@co-company/angular/services';
import { formatBytes } from '@co-company/utils';
import { CoIcon } from './icon.component';

export { CoIcon } from './icon.component';
export { CoAlert, type CoAlertMode, type CoAlertVariant } from './alert.component';
export {
  CoAvatar,
  CoAvatarGroup,
  type CoAvatarGroupItem,
  type CoAvatarPresence,
  type CoAvatarSize,
} from './avatar.component';
export { CoSkeleton, type CoSkeletonVariant } from './skeleton.component';
export { CoDrawer, type CoDrawerPosition } from './drawer.component';
export { CoSearchInput } from './search-input.component';
export { CoCopyButton, type CoCopyVariant } from './copy-button.component';
export { CoChipFilter, type CoChipFilterOption } from './chip-filter.component';
export { CoTabs, type CoTabItem, type CoTabsVariant } from './tabs.component';
export { CoAccordion, type CoAccordionItem } from './accordion.component';
export { CoStepper, type CoStepperOrientation, type CoStepperStep } from './stepper.component';
export { CoCommandPalette, type CoCommandItem } from './command-palette.component';
export { CoColorPicker, type CoColorPickerVariant } from './color-picker.component';
export {
  CoProgressBar,
  type CoProgressMode,
  type CoProgressSize,
  type CoProgressVariant,
} from './progress-bar.component';
export {
  CoMenu,
  type CoMenuAlign,
  type CoMenuItem,
  type CoMenuPosition,
  type CoMenuTriggerVariant,
} from './menu.component';
export { CoButton, type CoButtonSize, type CoButtonVariant } from './button.component';
export {
  CoButtonToggle,
  type CoButtonToggleOption,
  type CoButtonToggleSize,
  type CoButtonToggleVariant,
} from './button-toggle.component';
export { CoButtonGroup, type CoButtonGroupOrientation } from './button-group.component';
export {
  CoList,
  type CoListDensity,
  type CoListItem,
  type CoListMarker,
  type CoListVariant,
} from './list.component';

@Component({
  selector: 'co-badge',
  standalone: true,
  imports: [CoIcon],
  template: `
    <span class="co-badge" [class]="'co-badge co-badge--' + variant()">
      @if (showDot()) {
        <span class="co-badge-dot" aria-hidden="true"></span>
      }
      @if (icon()) {
        <co-icon [icon]="icon()!" size="0.9rem" />
      }
      <span>{{ text() }}</span>
    </span>
  `,
  styles: [
    `
      .co-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        padding: 0.175rem 0.625rem;
        border-radius: var(--co-radius-pill, 9999px);
        font-size: 0.75rem;
        font-weight: 500;
        line-height: 1.4;
        white-space: nowrap;
      }
      .co-badge--neutral {
        color: var(--co-status-neutral, #4b5563);
        background: var(--co-status-neutral-bg, #f3f4f6);
      }
      .co-badge--info {
        color: var(--co-status-info, #0284c7);
        background: var(--co-status-info-bg, #e0f2fe);
      }
      .co-badge--success {
        color: var(--co-status-success, #15803d);
        background: var(--co-status-success-bg, #dcfce7);
      }
      .co-badge--warning {
        color: var(--co-status-warning, #b45309);
        background: var(--co-status-warning-bg, #fef3c7);
      }
      .co-badge--error {
        color: var(--co-status-error, #dc2626);
        background: var(--co-status-error-bg, #fee2e2);
      }
      .co-badge--live {
        color: var(--co-status-live, #e11d48);
        background: var(--co-status-live-bg, #ffe4e6);
      }
      .co-badge-dot {
        width: 0.45rem;
        height: 0.45rem;
        border-radius: 50%;
        background: currentColor;
        animation: co-badge-pulse 1.6s ease-in-out infinite;
      }
      @keyframes co-badge-pulse {
        0%,
        100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.45;
          transform: scale(0.85);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .co-badge-dot {
          animation: none;
        }
      }
    `,
  ],
})
export class CoBadge {
  readonly text = input.required<string>();
  readonly variant = input<BadgeVariant>('neutral');
  readonly icon = input<MaterialIcon | null>(null);
  readonly pulse = input<boolean>(false);

  protected readonly showDot = computed(() => this.variant() === 'live' || this.pulse());
}

@Component({
  selector: 'co-card',
  standalone: true,
  imports: [MatCardModule],
  template: `
    <mat-card
      class="co-card"
      [class.co-card--elevated]="elevated()"
      [appearance]="elevated() ? 'raised' : 'outlined'"
    >
      @if (headerSlot()) {
        <mat-card-header class="co-card-header">
          <ng-content select="[coCardHeader]" />
        </mat-card-header>
      }
      <mat-card-content class="co-card-content">
        <ng-content />
      </mat-card-content>
      @if (footerSlot()) {
        <mat-card-footer class="co-card-footer">
          <ng-content select="[coCardFooter]" />
        </mat-card-footer>
      }
    </mat-card>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-card {
        height: 100%;
        display: flex;
        flex-direction: column;
        background-color: var(--co-surface-layer-1, #ffffff);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-md, 8px);
        overflow: hidden;
      }
      .co-card--elevated {
        box-shadow: var(--co-shadow-sm, 0 4px 16px rgba(0, 0, 0, 0.08));
      }
      .co-card-header {
        padding: var(--co-space-4, 1rem) var(--co-space-5, 1.5rem);
        border-bottom: 1px solid var(--co-border-subtle, #e2e6ea);
      }
      .co-card-content {
        flex: 1;
        padding: var(--co-space-5, 1.5rem);
      }
      .co-card-footer {
        padding: var(--co-space-3, 0.75rem) var(--co-space-5, 1.5rem);
        border-top: 1px solid var(--co-border-subtle, #e2e6ea);
        background-color: var(--co-surface-layer-2, #f1f3f5);
      }
    `,
  ],
})
export class CoCard {
  readonly elevated = input<boolean>(false);

  protected readonly headerSlot = contentChild(CoCardHeader);
  protected readonly footerSlot = contentChild(CoCardFooter);
}

@Component({
  selector: 'co-page-header',
  standalone: true,
  imports: [RouterLink, CoIcon],
  template: `
    <header class="co-page-header">
      <div class="co-header-main">
        @if (routes().length > 0) {
          <nav class="co-breadcrumbs" [attr.aria-label]="navAriaLabel()">
            <a class="co-crumb-link" [routerLink]="rootPath()">{{ rootLabel() }}</a>
            @for (crumb of routes(); track crumb.label) {
              <co-icon icon="chevron_right" size="1rem" color="var(--co-text-helper, #6b7280)" />
              @if (crumb.path) {
                <a class="co-crumb-link" [routerLink]="resolvePath(crumb.path)">{{ crumb.label }}</a>
              } @else {
                <span class="co-crumb-current" aria-current="page">{{ crumb.label }}</span>
              }
            }
          </nav>
        }
        <h1 class="co-header-title">{{ name() }}</h1>
        @if (subtitle()) {
          <p class="co-header-subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div class="co-header-actions">
        <ng-content />
      </div>
    </header>
  `,
  styles: [
    `
      .co-page-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: var(--co-space-4, 1rem);
        margin-bottom: var(--co-space-5, 1.5rem);
      }
      .co-header-main {
        display: flex;
        flex-direction: column;
        gap: var(--co-space-1, 0.25rem);
        min-width: 0;
        flex: 1 1 240px;
      }
      .co-breadcrumbs {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.3rem;
        font-size: 0.8125rem;
        line-height: 1.3;
        color: var(--co-text-helper, #6b7280);
      }
      .co-crumb-link {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        line-height: 1.3;
        color: var(--co-text-secondary, #4a525a);
        text-decoration: none;
      }
      .co-crumb-link:hover {
        text-decoration: underline;
      }
      .co-crumb-current {
        display: inline-flex;
        align-items: center;
        line-height: 1.3;
        color: var(--co-text-primary, #1d1d1b);
        font-weight: 500;
      }
      .co-header-title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-header-subtitle {
        margin: 0;
        font-size: 0.9rem;
        color: var(--co-text-secondary, #4a525a);
      }
      .co-header-actions {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoPageHeader {
  readonly name = input.required<string>();
  readonly subtitle = input<string>('');
  readonly routes = input<readonly BreadcrumbItem[]>([]);
  readonly rootPath = input<string>('/');
  readonly rootLabel = input<string>('Home');
  readonly navAriaLabel = input<string>('Breadcrumb navigation');

  protected resolvePath(path: string): string {
    if (path.startsWith('/')) {
      return path;
    }
    const base = this.rootPath().replace(/\/+$/, '');
    return `${base}/${path}`;
  }
}

@Component({
  selector: 'co-state-panel',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule, CoIcon],
  host: { '[attr.title]': 'null' },
  template: `
    <section
      class="co-state-panel"
      [attr.role]="mode() === 'error' ? 'alert' : 'status'"
      aria-live="polite"
    >
      @switch (mode()) {
        @case ('loading') {
          <mat-spinner [diameter]="32" />
          <p class="co-state-title">{{ title() || loadingLabel() }}</p>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
        }
        @case ('empty') {
          <co-icon [icon]="icon() || 'inbox'" size="2.25rem" color="var(--co-text-helper, #6b7280)" />
          <h3 class="co-state-title">{{ title() || emptyLabel() }}</h3>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
          @if (actionLabel()) {
            <button mat-flat-button type="button" (click)="action.emit()">
              {{ actionLabel() }}
            </button>
          }
        }
        @case ('error') {
          <co-icon [icon]="icon() || 'error_outline'" size="2.25rem" color="var(--co-status-error, #dc2626)" />
          <h3 class="co-state-title">{{ title() || errorLabel() }}</h3>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
          @if (actionLabel()) {
            <button mat-stroked-button type="button" (click)="action.emit()">
              {{ actionLabel() }}
            </button>
          }
        }
      }
    </section>
  `,
  styles: [
    `
      .co-state-panel {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: var(--co-space-3, 0.75rem);
        padding: var(--co-space-7, 2.5rem) var(--co-space-5, 1.5rem);
        background-color: var(--co-surface-layer-1, #ffffff);
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-md, 8px);
      }
      .co-state-title {
        margin: 0;
        font-size: 1rem;
        font-weight: 500;
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-state-desc {
        margin: 0;
        max-width: 44ch;
        font-size: 0.875rem;
        color: var(--co-text-secondary, #4a525a);
      }
    `,
  ],
})
export class CoStatePanel {
  readonly mode = input.required<StatePanelMode>();
  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly icon = input<MaterialIcon | null>(null);
  readonly actionLabel = input<string>('');
  readonly loadingLabel = input<string>('Loading data…');
  readonly emptyLabel = input<string>('No items available');
  readonly errorLabel = input<string>('Unable to load data');
  readonly action = output<void>();
}

@Component({
  selector: 'co-loading-screen',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="co-loading-overlay" role="status" aria-live="polite">
      <mat-spinner [diameter]="diameter()" />
      @if (label()) {
        <p class="co-loading-label">{{ label() }}</p>
      }
    </div>
  `,
  styles: [
    `
      .co-loading-overlay {
        position: fixed;
        inset: 0;
        z-index: 9998;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: var(--co-space-4, 1rem);
        background-color: var(--co-bg, #f8f9fa);
      }
      .co-loading-label {
        margin: 0;
        font-size: 0.9rem;
        color: var(--co-text-secondary, #4a525a);
      }
    `,
  ],
})
export class CoLoadingScreen {
  readonly label = input<string>('Loading…');
  readonly diameter = input<number>(40);
}

@Component({
  selector: 'co-theme-toggle',
  standalone: true,
  imports: [MatButtonModule, MatTooltipModule, CoIcon],
  template: `
    <button
      mat-icon-button
      type="button"
      [attr.aria-label]="tooltipText()"
      [matTooltip]="tooltipText()"
      (click)="onToggle($event)"
    >
      <co-icon [icon]="theme.isDark() ? 'light_mode' : 'dark_mode'" />
    </button>
  `,
})
export class CoThemeToggle {
  protected readonly theme = inject(CoThemeService);

  readonly switchToLightLabel = input<string>('Switch to light theme');
  readonly switchToDarkLabel = input<string>('Switch to dark theme');

  protected readonly tooltipText = computed(() =>
    this.theme.isDark() ? this.switchToLightLabel() : this.switchToDarkLabel(),
  );

  protected onToggle(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (event.clientX === 0 && event.clientY === 0 && target) {
      const rect = target.getBoundingClientRect();
      this.theme.toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      return;
    }
    this.theme.toggle({ x: event.clientX, y: event.clientY });
  }
}

@Component({
  selector: 'co-brand-badge',
  standalone: true,
  template: `
    <div class="co-brand-badge" [class.compact]="compact()">
      @if (prefix()) {
        <span class="co-parent-prefix">{{ prefix() }}</span>
      }
      <div class="co-lockup" [attr.aria-label]="brandName()">
        @if (variant() === 'isotype') {
          @if (effectiveIsotypeUrl()) {
            <img
              class="co-logo-img co-logo-img--isotype"
              [src]="effectiveIsotypeUrl()"
              [alt]="effectiveAlt()"
            />
          } @else {
            <ng-content select="[coBrandLogo]" />
            @if (!useCustomSlot()) {
              <svg class="co-svg co-svg--isotype" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
                <rect class="co-mark-bg" x="1" y="1" width="30" height="30" rx="7" fill="none" stroke-width="2" />
                <text x="16" y="21" text-anchor="middle" class="co-mark-initials" font-size="13" font-weight="600">
                  {{ brandInitials() }}
                </text>
              </svg>
            }
          }
        } @else if (variant() === 'lockup' && logoUrl() && !isotypeUrl()) {
          <img
            class="co-logo-img co-logo-img--lockup"
            [class.co-logo-img--compact]="compact()"
            [src]="logoUrl()"
            [alt]="effectiveAlt()"
          />
        } @else {
          @if (effectiveIsotypeUrl()) {
            <img
              class="co-logo-img co-logo-img--symbol"
              [class.co-logo-img--compact]="compact()"
              [src]="effectiveIsotypeUrl()"
              [alt]="effectiveAlt()"
            />
          } @else {
            <ng-content select="[coBrandLogo]" />
            @if (!useCustomSlot()) {
              <svg
                class="co-svg co-svg--symbol"
                [class.co-svg--compact]="compact()"
                viewBox="0 0 32 32"
                aria-hidden="true"
                focusable="false"
              >
                <rect class="co-mark-bg" x="1" y="1" width="30" height="30" rx="7" fill="none" stroke-width="2" />
                <text x="16" y="21" text-anchor="middle" class="co-mark-initials" font-size="13" font-weight="600">
                  {{ brandInitials() }}
                </text>
              </svg>
            }
          }
          @if (variant() === 'horizontal') {
            <span class="co-brand-divider" aria-hidden="true"></span>
          }
          <span class="co-brand-wordmark" [class.co-brand-wordmark--compact]="compact()">
            {{ brandName() }}
          </span>
        }
        <span class="co-sr-only">{{ brandName() }}</span>
      </div>
      @if (showDescription() && description()) {
        <span class="co-parent-desc">{{ description() }}</span>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
      }
      .co-brand-badge {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.4rem;
        color: var(--co-text-secondary, currentColor);
      }
      .co-brand-badge.compact {
        gap: 0.2rem;
      }
      .co-parent-prefix {
        font-size: 0.75rem;
        font-weight: 400;
        color: var(--co-text-helper, #6b7280);
        line-height: 1.2;
      }
      .co-lockup {
        display: inline-flex;
        align-items: center;
        gap: var(--co-brand-lockup-gap, 0.55rem);
        color: var(--co-text-primary, currentColor);
        transition: gap 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-svg {
        display: block;
        flex-shrink: 0;
        overflow: visible;
      }
      .co-svg--isotype,
      .co-svg--symbol {
        width: 28px;
        height: 28px;
      }
      .co-svg--compact {
        width: 22px;
        height: 22px;
      }
      .co-logo-img {
        display: block;
        object-fit: contain;
        flex-shrink: 0;
      }
      .co-logo-img--isotype,
      .co-logo-img--symbol {
        width: 28px;
        height: 28px;
      }
      .co-logo-img--lockup {
        height: 28px;
        width: auto;
        max-width: 192px;
      }
      .co-logo-img--compact {
        height: 22px;
        width: auto;
      }
      .co-mark-bg {
        stroke: var(--co-text-primary, currentColor);
      }
      .co-mark-initials {
        fill: var(--co-text-primary, currentColor);
        font-family: var(--co-font-sans, system-ui, sans-serif);
      }
      .co-brand-divider {
        display: inline-block;
        width: var(--co-brand-divider-width, 1px);
        height: 18px;
        background: var(--co-border-strong, currentColor);
        opacity: var(--co-brand-divider-opacity, 0.45);
        flex-shrink: 0;
        transition:
          width 220ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 180ms ease;
      }
      .co-brand-wordmark {
        font-family: var(--co-font-sans, system-ui, sans-serif);
        font-size: 0.95rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        line-height: 1.1;
        color: var(--co-text-primary, currentColor);
        white-space: nowrap;
        overflow: hidden;
        max-width: var(--co-brand-text-max-width, 280px);
        opacity: var(--co-brand-text-opacity, 1);
        transition:
          max-width 220ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 180ms ease;
      }
      .co-brand-wordmark--compact {
        font-size: 0.82rem;
      }
      .co-parent-desc {
        font-size: 0.75rem;
        font-weight: 300;
        line-height: 1.5;
        color: var(--co-text-helper, #6b7280);
        max-width: 46ch;
      }
      .co-sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
      }
    `,
  ],
})
export class CoBrandBadge {
  readonly brandName = input<string>('Brand');
  readonly logoUrl = input<string>('');
  readonly isotypeUrl = input<string>('');
  readonly logoAlt = input<string>('');
  readonly useCustomSlot = input<boolean>(false);
  readonly prefix = input<string>('');
  readonly variant = input<CoBrandLogoVariant>('horizontal');
  readonly showDescription = input<boolean>(false);
  readonly description = input<string>('');
  readonly compact = input<boolean>(false);

  protected readonly effectiveIsotypeUrl = computed(
    () => this.isotypeUrl().trim() || this.logoUrl().trim(),
  );

  protected readonly effectiveAlt = computed(
    () => this.logoAlt().trim() || this.brandName(),
  );

  protected readonly brandInitials = computed(() => {
    const words = this.brandName()
      .replace(/[^A-Za-z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return 'BR';
    if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
    return `${words[0]![0] ?? ''}${words[1]![0] ?? ''}`.toUpperCase();
  });
}

export type AppShellHoverMode = 'overlay' | 'push';

@Component({
  selector: 'co-app-shell',
  standalone: true,
  imports: [MatButtonModule, RouterLink, RouterLinkActive, CoIcon],
  template: `
    <div
      class="co-shell"
      [class.co-shell--collapsed]="visuallyCollapsed()"
      [class.co-shell--slot-collapsed]="slotCollapsed()"
      [class.co-shell--hover-overlay]="isHoverOverlay()"
      [class.co-shell--hide-footer-collapsed]="hideFooterWhenCollapsed()"
      [class.co-shell--mobile]="isMobile()"
    >
      @if (isMobile() && mobileDrawerOpen()) {
        <div class="co-shell-backdrop" (click)="closeMobileDrawer()"></div>
      }

      <div class="co-shell-sidebar-slot">
        <aside
          class="co-shell-sidebar"
          [class.co-shell-sidebar--open]="mobileDrawerOpen()"
          [attr.aria-label]="navAriaLabel()"
          (mouseenter)="onSidebarMouseEnter()"
          (mouseleave)="onSidebarMouseLeave()"
        >
          <div class="co-shell-brand">
            <div class="co-shell-brand-slot">
              <ng-content select="[coShellBrand]" />
            </div>
            @if (!isMobile() && collapsible()) {
              <button
                type="button"
                class="co-shell-collapse-btn"
                [attr.aria-label]="isPinnedCollapsed() ? expandLabel() : collapseLabel()"
                [attr.aria-expanded]="!visuallyCollapsed()"
                [attr.title]="isPinnedCollapsed() ? expandLabel() : collapseLabel()"
                (click)="toggleCollapse()"
              >
                <co-icon
                  [icon]="isPinnedCollapsed() ? 'chevron_right' : 'chevron_left'"
                  size="1.15rem"
                />
              </button>
            }
          </div>

          <nav class="co-shell-nav">
            @for (item of navItems(); track item.route) {
              <a
                class="co-shell-nav-item"
                [routerLink]="item.route"
                routerLinkActive="co-shell-nav-item--active"
                [routerLinkActiveOptions]="{ exact: !!item.exact }"
                [attr.title]="visuallyCollapsed() ? item.label : null"
                (click)="onNavSelect()"
              >
                <co-icon [icon]="item.icon" size="1.25rem" />
                <span class="co-shell-nav-label">{{ item.label }}</span>
                @if (item.badge !== undefined && item.badge !== null) {
                  <span class="co-shell-nav-badge">{{ item.badge }}</span>
                }
              </a>
            }
          </nav>

          <div class="co-shell-sidebar-footer">
            <div class="co-shell-footer-expanded">
              <ng-content select="[coShellSidebarFooter]" />
            </div>
            <div class="co-shell-footer-collapsed">
              <ng-content select="[coShellSidebarFooterCollapsed]" />
            </div>
          </div>
        </aside>
      </div>

      <div
        class="co-shell-body"
        [class.co-shell-body--scroll]="showTopbar() && !stickyTopbar()"
      >
        @if (showTopbar()) {
          <header class="co-shell-topbar">
            <div class="co-shell-topbar-start">
              @if (isMobile()) {
                <button
                  mat-icon-button
                  type="button"
                  [attr.aria-label]="menuAriaLabel()"
                  (click)="mobileDrawerOpen.set(true)"
                >
                  <co-icon icon="menu" />
                </button>
              }
              <ng-content select="[coShellTopbarStart]" />
            </div>
            <div class="co-shell-topbar-end">
              <ng-content select="[coShellTopbarEnd]" />
            </div>
          </header>
        } @else if (isMobile()) {
          <button
            type="button"
            class="co-shell-mobile-menu-fab"
            [attr.aria-label]="menuAriaLabel()"
            (click)="mobileDrawerOpen.set(true)"
          >
            <co-icon icon="menu" size="1.25rem" />
          </button>
        }
        <main class="co-shell-content">
          <ng-content />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
      }
      .co-shell {
        display: flex;
        height: 100%;
        width: 100%;
        overflow: hidden;
        background: var(--co-bg, #f8f9fa);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-shell-sidebar-slot {
        position: relative;
        flex-shrink: 0;
        height: 100%;
        width: var(--co-shell-sidebar-width, 256px);
        transition: width 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell--slot-collapsed .co-shell-sidebar-slot {
        width: var(--co-shell-sidebar-collapsed-width, 76px);
      }
      .co-shell--mobile .co-shell-sidebar-slot {
        width: 0;
      }
      .co-shell-sidebar {
        position: absolute;
        inset: 0 auto 0 0;
        width: var(--co-shell-sidebar-width, 256px);
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: var(--co-surface-layer-1, #ffffff);
        border-right: 1px solid var(--co-border-subtle, #e2e6ea);
        z-index: 20;
        transition:
          width 260ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell--collapsed .co-shell-sidebar {
        width: var(--co-shell-sidebar-collapsed-width, 76px);
      }
      .co-shell--hover-overlay .co-shell-sidebar {
        z-index: 50;
        box-shadow: var(--co-shadow-lg, 0 12px 32px rgba(0, 0, 0, 0.24));
      }
      .co-shell--mobile .co-shell-sidebar {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 1000;
        width: 268px;
        transform: translateX(-100%);
      }
      .co-shell--mobile .co-shell-sidebar--open {
        transform: translateX(0);
        box-shadow: var(--co-shadow-lg, 0 12px 32px rgba(0, 0, 0, 0.28));
      }
      .co-shell-backdrop {
        position: fixed;
        inset: 0;
        z-index: 999;
        background: rgba(0, 0, 0, 0.4);
      }
      .co-shell-brand {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.35rem;
        height: 60px;
        flex-shrink: 0;
        padding: 0 0.75rem 0 1rem;
        border-bottom: 1px solid var(--co-border-subtle, #e2e6ea);
        overflow: hidden;
        transition: padding 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell--collapsed .co-shell-brand {
        padding: 0 0.5rem 0 0.625rem;
        --co-brand-lockup-gap: 0px;
        --co-brand-divider-width: 0px;
        --co-brand-divider-opacity: 0;
        --co-brand-text-max-width: 0px;
        --co-brand-text-opacity: 0;
      }
      .co-shell-brand-slot {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        overflow: hidden;
      }
      .co-shell-collapse-btn {
        appearance: none;
        width: 28px;
        height: 28px;
        padding: 0;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid transparent;
        border-radius: var(--co-radius-md, 8px);
        background: transparent;
        color: var(--co-text-secondary, #4a525a);
        cursor: pointer;
        transition:
          background 150ms ease,
          color 150ms ease,
          border-color 150ms ease;
      }
      .co-shell-collapse-btn:hover {
        background: var(--co-surface-layer-2, #f1f3f5);
        border-color: var(--co-border-subtle, #e2e6ea);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-shell-collapse-btn:focus-visible {
        outline: 2px solid var(--co-accent, #1652cc);
        outline-offset: 2px;
      }
      .co-shell-nav {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: var(--co-space-3, 0.75rem);
        overflow-y: auto;
        overflow-x: hidden;
      }
      .co-shell-nav-item {
        display: flex;
        align-items: center;
        height: 40px;
        flex-shrink: 0;
        padding: 0 16px;
        border-radius: var(--co-radius-md, 8px);
        color: var(--co-text-secondary, #4a525a);
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.3;
        overflow: hidden;
        white-space: nowrap;
        transition:
          background 150ms ease,
          color 150ms ease;
      }
      .co-shell-nav-item:hover {
        background: var(--co-surface-layer-2, #f1f3f5);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-shell-nav-item--active {
        background: var(--co-surface-layer-2, #ecece9);
        color: var(--co-accent, #1652cc);
      }
      .co-shell-nav-label {
        flex: 1;
        min-width: 0;
        margin-left: 0.75rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        opacity: 1;
        transform: translateX(0);
        transition:
          opacity 180ms ease,
          transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
          margin-left 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell-nav-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        margin-left: 0.5rem;
        max-width: 64px;
        overflow: hidden;
        font-size: 0.75rem;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
        padding: 0.14rem 0.48rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-status-neutral-bg, #f3f4f6);
        opacity: 1;
        transition:
          opacity 160ms ease,
          max-width 220ms cubic-bezier(0.22, 1, 0.36, 1),
          padding 220ms ease,
          margin-left 220ms ease;
      }
      .co-shell--collapsed .co-shell-nav-label {
        opacity: 0;
        transform: translateX(-6px);
        margin-left: 0;
        pointer-events: none;
      }
      .co-shell--collapsed .co-shell-nav-badge {
        opacity: 0;
        max-width: 0;
        padding-inline: 0;
        margin-left: 0;
        pointer-events: none;
      }
      .co-shell-sidebar-footer {
        flex-shrink: 0;
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        border-top: 1px solid var(--co-border-subtle, #e2e6ea);
        overflow: hidden;
        max-height: 220px;
        opacity: 1;
        transition:
          opacity 180ms ease,
          max-height 240ms cubic-bezier(0.22, 1, 0.36, 1),
          padding 240ms cubic-bezier(0.22, 1, 0.36, 1),
          border-color 200ms ease;
      }
      .co-shell-sidebar-footer:not(:has(.co-shell-footer-expanded > *, .co-shell-footer-collapsed > *)) {
        display: none;
      }
      .co-shell-footer-expanded {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        opacity: 1;
        max-height: 200px;
        transition:
          opacity 180ms ease,
          max-height 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell-footer-expanded:empty {
        display: none;
      }
      .co-shell-footer-collapsed {
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        max-height: 0;
        overflow: hidden;
        pointer-events: none;
        transition:
          opacity 180ms ease,
          max-height 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell-footer-collapsed:empty {
        display: none;
      }
      /* Al colapsar: el footer permanece visible y se adapta al ancho reducido */
      .co-shell--collapsed .co-shell-sidebar-footer {
        padding: var(--co-space-3, 0.75rem) 0.5rem;
        --co-brand-lockup-gap: 0px;
        --co-brand-divider-width: 0px;
        --co-brand-divider-opacity: 0;
        --co-brand-text-max-width: 0px;
        --co-brand-text-opacity: 0;
      }
      /* Si existe versión compacta [coShellSidebarFooterCollapsed], alterna suavemente */
      .co-shell--collapsed .co-shell-sidebar-footer:has(.co-shell-footer-collapsed:not(:empty)) .co-shell-footer-expanded {
        opacity: 0;
        max-height: 0;
        pointer-events: none;
      }
      .co-shell--collapsed .co-shell-footer-collapsed:not(:empty) {
        opacity: 1;
        max-height: 80px;
        pointer-events: auto;
      }
      /* Si el consumidor elige ocultarlo explícitamente al colapsar */
      .co-shell--collapsed.co-shell--hide-footer-collapsed .co-shell-sidebar-footer {
        opacity: 0;
        max-height: 0;
        padding-top: 0;
        padding-bottom: 0;
        border-top-color: transparent;
        pointer-events: none;
      }
      .co-shell-body {
        position: relative;
        flex: 1;
        min-width: 0;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .co-shell-mobile-menu-fab {
        appearance: none;
        position: fixed;
        top: 0.75rem;
        left: 0.75rem;
        z-index: 40;
        width: 38px;
        height: 38px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-md, 8px);
        background: var(--co-surface-layer-1, #ffffff);
        color: var(--co-text-primary, #1d1d1b);
        box-shadow: var(--co-shadow-sm, 0 2px 8px rgba(0, 0, 0, 0.12));
        cursor: pointer;
      }
      .co-shell-topbar {
        flex-shrink: 0;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
        min-height: 60px;
        padding: 0.5rem var(--co-space-5, 1.5rem);
        background: var(--co-surface-layer-1, #ffffff);
        border-bottom: 1px solid var(--co-border-subtle, #e2e6ea);
      }
      .co-shell-topbar-start,
      .co-shell-topbar-end {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
      }
      .co-shell-content {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior: contain;
        padding: var(--co-space-5, 1.5rem);
      }
      .co-shell-body--scroll {
        overflow-y: auto;
        overflow-x: hidden;
        overscroll-behavior: contain;
      }
      .co-shell-body--scroll .co-shell-content {
        flex: 1 0 auto;
        overflow: visible;
        overscroll-behavior: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .co-shell-sidebar-slot,
        .co-shell-sidebar,
        .co-shell-brand,
        .co-shell-nav-label,
        .co-shell-nav-badge,
        .co-shell-sidebar-footer {
          transition: none;
        }
      }
    `,
  ],
})
export class CoAppShell {
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);

  readonly navItems = input<readonly AppShellNavItem[]>([]);
  readonly collapsed = input<boolean>(false);
  /** Permite mostrar u ocultar el botón de colapsar en escritorio. */
  readonly collapsible = input<boolean>(true);
  /** Cuando está colapsado en escritorio, despliega el sidebar suavemente al acercar el mouse. */
  readonly expandOnHover = input<boolean>(false);
  /** 'overlay' despliega el sidebar sobre el contenido sin moverlo; 'push' empuja el contenido. */
  readonly hoverExpandMode = input<AppShellHoverMode>('overlay');
  /** Retardo en ms antes de desplegar/colapsar al pasar el mouse (evita parpadeos accidentales). */
  readonly hoverDelayMs = input<number>(60);
  /** Si es true, oculta el footer del sidebar cuando está colapsado (por defecto permanece visible). */
  readonly hideFooterWhenCollapsed = input<boolean>(false);
  /** Muestra u oculta la barra superior (navbar superior). Por defecto es true. */
  readonly showTopbar = input<boolean>(true);
  /** Fija la barra superior arriba mientras solo el contenido hace scroll. Por defecto es true. */
  readonly stickyTopbar = input<boolean>(true);
  readonly navAriaLabel = input<string>('Main navigation');
  readonly menuAriaLabel = input<string>('Open menu');
  readonly expandLabel = input<string>('Expand sidebar');
  readonly collapseLabel = input<string>('Collapse sidebar');
  readonly collapsedChange = output<boolean>();

  protected readonly isMobile = signal<boolean>(false);
  protected readonly mobileDrawerOpen = signal<boolean>(false);
  protected readonly pinnedCollapsed = linkedSignal(() => this.collapsed());
  protected readonly hoverExpanded = signal<boolean>(false);

  private enterTimer: ReturnType<typeof setTimeout> | null = null;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;
  private suppressHoverUntilLeave = false;

  protected readonly isPinnedCollapsed = computed(
    () => !this.isMobile() && this.pinnedCollapsed(),
  );

  protected readonly isHoverExpanded = computed(
    () => this.isPinnedCollapsed() && this.expandOnHover() && this.hoverExpanded(),
  );

  protected readonly visuallyCollapsed = computed(
    () => this.isPinnedCollapsed() && !this.isHoverExpanded(),
  );

  protected readonly slotCollapsed = computed(
    () =>
      this.isPinnedCollapsed() &&
      !(this.isHoverExpanded() && this.hoverExpandMode() === 'push'),
  );

  protected readonly isHoverOverlay = computed(
    () => this.isHoverExpanded() && this.hoverExpandMode() === 'overlay',
  );

  constructor() {
    this.breakpoints
      .observe('(max-width: 960px)')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
        this.isMobile.set(state.matches);
        if (!state.matches) {
          this.mobileDrawerOpen.set(false);
        } else {
          this.clearHoverTimers();
          this.hoverExpanded.set(false);
        }
      });

    this.destroyRef.onDestroy(() => {
      this.clearHoverTimers();
    });
  }

  protected toggleCollapse(): void {
    this.clearHoverTimers();
    const next = !this.isPinnedCollapsed();
    this.pinnedCollapsed.set(next);
    this.hoverExpanded.set(false);
    // Si el usuario colapsó manualmente, evita re-desplegar por hover hasta que saque el cursor.
    this.suppressHoverUntilLeave = next;
    this.collapsedChange.emit(next);
  }

  protected onSidebarMouseEnter(): void {
    if (this.leaveTimer !== null) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }
    if (!this.expandOnHover() || !this.isPinnedCollapsed() || this.suppressHoverUntilLeave) {
      return;
    }
    const delay = Math.max(0, this.hoverDelayMs());
    if (delay === 0) {
      this.hoverExpanded.set(true);
      return;
    }
    if (this.enterTimer !== null) {
      clearTimeout(this.enterTimer);
    }
    this.enterTimer = setTimeout(() => {
      this.enterTimer = null;
      if (this.expandOnHover() && this.isPinnedCollapsed()) {
        this.hoverExpanded.set(true);
      }
    }, delay);
  }

  protected onSidebarMouseLeave(): void {
    if (this.enterTimer !== null) {
      clearTimeout(this.enterTimer);
      this.enterTimer = null;
    }
    this.suppressHoverUntilLeave = false;
    if (!this.hoverExpanded()) {
      return;
    }
    const baseDelay = Math.max(0, this.hoverDelayMs());
    const leaveDelay = baseDelay === 0 ? 0 : Math.max(baseDelay, 90);
    if (leaveDelay === 0) {
      this.hoverExpanded.set(false);
      return;
    }
    if (this.leaveTimer !== null) {
      clearTimeout(this.leaveTimer);
    }
    this.leaveTimer = setTimeout(() => {
      this.leaveTimer = null;
      this.hoverExpanded.set(false);
    }, leaveDelay);
  }

  protected closeMobileDrawer(): void {
    this.mobileDrawerOpen.set(false);
  }

  protected onNavSelect(): void {
    if (this.isMobile()) {
      this.mobileDrawerOpen.set(false);
    }
  }

  private clearHoverTimers(): void {
    if (this.enterTimer !== null) {
      clearTimeout(this.enterTimer);
      this.enterTimer = null;
    }
    if (this.leaveTimer !== null) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }
  }
}

@Component({
  selector: 'co-upload-file',
  standalone: true,
  imports: [MatButtonModule, CoIcon],
  template: `
    <div class="co-upload">
      <div
        class="co-dropzone"
        [class.co-dropzone--dragging]="isDragging()"
        [class.co-dropzone--disabled]="isDisabled()"
        role="button"
        tabindex="0"
        (click)="triggerFileInput()"
        (keydown.enter)="triggerFileInput()"
        (keydown.space)="triggerFileInput()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
      >
        <input
          #fileInput
          type="file"
          class="co-file-input"
          [accept]="acceptString()"
          [multiple]="multiple()"
          [disabled]="isDisabled()"
          (change)="onFilesChosen($event)"
        />
        <co-icon icon="cloud_upload" size="2rem" color="var(--co-accent, #1652cc)" />
        <p class="co-dropzone-title">{{ dropzoneLabel() }}</p>
        <small class="co-dropzone-hint">
          {{ acceptedFormatsLabel() }} · Max {{ maxSizeMb() }} MB
        </small>
      </div>

      @if (errorMessage()) {
        <p class="co-upload-error" role="alert">{{ errorMessage() }}</p>
      }

      @if (selectedFiles().length > 0) {
        <ul class="co-file-list">
          @for (file of selectedFiles(); track file.name + file.size) {
            <li class="co-file-item">
              <co-icon icon="description" size="1.15rem" />
              <span class="co-file-name">{{ file.name }}</span>
              <span class="co-file-size">{{ formatFileSize(file.size) }}</span>
              <button
                mat-icon-button
                type="button"
                aria-label="Remove file"
                (click)="removeFile($index)"
              >
                <co-icon icon="close" size="1rem" />
              </button>
            </li>
          }
        </ul>
      }

      @if (showConfirmButton() && selectedFiles().length > 0) {
        <div class="co-upload-actions">
          <button mat-button type="button" (click)="clearAll()">Clear</button>
          <button mat-flat-button type="button" (click)="confirmUpload()">
            {{ confirmLabel() }}
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .co-upload {
        display: flex;
        flex-direction: column;
        gap: var(--co-space-3, 0.75rem);
      }
      .co-file-input {
        display: none;
      }
      .co-dropzone {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.4rem;
        padding: var(--co-space-5, 1.5rem);
        border: 2px dashed var(--co-border-strong, #cbd2d9);
        border-radius: var(--co-radius-md, 8px);
        background: var(--co-surface-layer-1, #ffffff);
        cursor: pointer;
        text-align: center;
      }
      .co-dropzone--dragging {
        border-color: var(--co-accent, #1652cc);
        background: var(--co-surface-layer-2, #ecece9);
      }
      .co-dropzone--disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
      .co-dropzone-title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 500;
      }
      .co-dropzone-hint {
        color: var(--co-text-helper, #6b7280);
      }
      .co-upload-error {
        margin: 0;
        font-size: 0.85rem;
        color: var(--co-status-error, #dc2626);
      }
      .co-file-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .co-file-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.35rem 0.65rem;
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-sm, 4px);
      }
      .co-file-name {
        flex: 1;
        font-size: 0.85rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .co-file-size {
        font-size: 0.75rem;
        color: var(--co-text-helper, #6b7280);
      }
      .co-upload-actions {
        display: flex;
        justify-content: flex-end;
        gap: var(--co-space-2, 0.5rem);
      }
    `,
  ],
})
export class CoUploadFile {
  readonly accept = input.required<readonly UploadableFileType[]>();
  readonly maxSizeMb = input<number>(10);
  readonly multiple = input<boolean>(false);
  readonly maxFiles = input<number | null>(null);
  readonly showConfirmButton = input<boolean>(true);
  readonly dropzoneLabel = input<string>('Drag files here or click to select');
  readonly confirmLabel = input<string>('Confirm files');
  readonly filesConfirmed = output<File[]>();
  readonly filesChange = output<File[]>();

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly selectedFiles = signal<File[]>([]);
  readonly isDragging = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  protected readonly acceptString = computed(() => {
    const types = this.accept();
    return types.length > 0 ? types.join(',') : '*/*';
  });

  protected readonly acceptedFormatsLabel = computed(() => {
    const types = this.accept();
    if (types.includes('*/*') || types.length === 0) {
      return 'All formats supported';
    }
    return types.join(', ');
  });

  protected readonly isDisabled = computed(() => {
    const count = this.selectedFiles().length;
    if (!this.multiple()) return count >= 1;
    const max = this.maxFiles();
    return max !== null && count >= max;
  });

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.isDragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled()) return;
    this.isDragging.set(false);
    if (event.dataTransfer?.files) {
      this.handleIncomingFiles(Array.from(event.dataTransfer.files));
    }
  }

  protected onFilesChosen(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (inputEl.files) {
      this.handleIncomingFiles(Array.from(inputEl.files));
    }
  }

  protected triggerFileInput(): void {
    if (this.isDisabled()) return;
    this.fileInput()?.nativeElement.click();
  }

  protected removeFile(index: number): void {
    this.selectedFiles.update((files) => files.filter((_, i) => i !== index));
    this.errorMessage.set(null);
    this.filesChange.emit(this.selectedFiles());
  }

  clearAll(): void {
    this.selectedFiles.set([]);
    this.errorMessage.set(null);
    const el = this.fileInput()?.nativeElement;
    if (el) el.value = '';
    this.filesChange.emit([]);
  }

  protected confirmUpload(): void {
    if (this.selectedFiles().length > 0) {
      this.filesConfirmed.emit(this.selectedFiles());
    }
  }

  protected formatFileSize(bytes: number): string {
    return formatBytes(bytes);
  }

  private handleIncomingFiles(files: File[]): void {
    this.errorMessage.set(null);
    if (files.length === 0) return;

    if (!this.multiple() && files.length > 1) {
      this.errorMessage.set('Only a single file can be selected.');
      return;
    }

    const maxBytes = this.maxSizeMb() * 1024 * 1024;
    const allowedPatterns = this.accept().map((t) => t.trim().toLowerCase());
    const isWildcard = allowedPatterns.includes('*/*') || allowedPatterns.length === 0;
    const validFiles: File[] = [];

    for (const file of files) {
      if (file.size > maxBytes) {
        this.errorMessage.set(`"${file.name}" exceeds the ${this.maxSizeMb()} MB limit.`);
        return;
      }
      if (!isWildcard && !this.isTypeAllowed(file, allowedPatterns)) {
        this.errorMessage.set(`The file type of "${file.name}" is not allowed.`);
        return;
      }
      const isDuplicate = this.selectedFiles().some(
        (f) => f.name === file.name && f.size === file.size,
      );
      if (!isDuplicate) {
        validFiles.push(file);
      }
    }

    const maxCount = this.maxFiles();
    if (
      this.multiple() &&
      maxCount !== null &&
      this.selectedFiles().length + validFiles.length > maxCount
    ) {
      this.errorMessage.set(`You can attach up to ${maxCount} files.`);
      return;
    }

    if (validFiles.length > 0) {
      if (!this.multiple()) {
        this.selectedFiles.set([validFiles[0]!]);
      } else {
        this.selectedFiles.update((current) => [...current, ...validFiles]);
      }
      this.filesChange.emit(this.selectedFiles());
    }

    const el = this.fileInput()?.nativeElement;
    if (el) el.value = '';
  }

  private isTypeAllowed(file: File, allowedPatterns: string[]): boolean {
    const fileName = file.name.toLowerCase();
    const fileType = file.type.toLowerCase();
    return allowedPatterns.some((pattern) => {
      if (pattern.startsWith('.')) return fileName.endsWith(pattern);
      if (pattern.endsWith('/*')) return fileType.startsWith(`${pattern.split('/')[0]}/`);
      return fileType === pattern;
    });
  }
}
