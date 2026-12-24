import { BreakpointObserver } from '@angular/cdk/layout';
import {
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  type AppShellNavItem,
  type BadgeVariant,
  type BreadcrumbItem,
  type CoBrandLogoVariant,
  type IconFontSet,
  type MaterialIcon,
  type StatePanelMode,
  type UploadableFileType,
} from '@co-company/angular';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';
import { CoThemeService } from '@co-company/angular/services';
import { formatBytes } from '@co-company/utils';

@Component({
  selector: 'co-icon',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <span class="co-icon-container" [attr.aria-hidden]="ariaLabel() ? null : 'true'">
      <mat-icon
        [attr.role]="ariaLabel() ? 'img' : null"
        [attr.aria-label]="ariaLabel() || null"
        [fontSet]="fontSet()"
        [style.--co-icon-size]="size()"
        [style.--co-icon-color]="color()"
        >{{ icon() }}</mat-icon
      >
    </span>
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        vertical-align: middle;
        line-height: 1;
      }
      .co-icon-container {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
      mat-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--co-icon-size, 1.25rem);
        height: var(--co-icon-size, 1.25rem);
        font-size: var(--co-icon-size, 1.25rem);
        line-height: 1;
        color: var(--co-icon-color, currentColor);
      }
    `,
  ],
})
export class CoIcon {
  readonly icon = input.required<MaterialIcon>();
  readonly color = input<string>('currentColor');
  readonly size = input<string>('1.25rem');
  readonly fontSet = input<IconFontSet>('material-icons-outlined');
  readonly ariaLabel = input<string>('');
}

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
  selector: 'co-header-page',
  standalone: true,
  imports: [RouterLink, CoIcon],
  template: `
    <header class="co-header-page">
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
      .co-header-page {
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
export class CoHeaderPage {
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
        gap: 0.55rem;
        color: var(--co-text-primary, currentColor);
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
        width: 1px;
        height: 18px;
        background: var(--co-border-strong, currentColor);
        opacity: 0.45;
      }
      .co-brand-wordmark {
        font-family: var(--co-font-sans, system-ui, sans-serif);
        font-size: 0.95rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        line-height: 1.1;
        color: var(--co-text-primary, currentColor);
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

@Component({
  selector: 'co-app-shell',
  standalone: true,
  imports: [MatButtonModule, RouterLink, RouterLinkActive, CoIcon],
  template: `
    <div class="co-shell" [class.co-shell--collapsed]="effectiveCollapsed()" [class.co-shell--mobile]="isMobile()">
      @if (isMobile() && mobileDrawerOpen()) {
        <div class="co-shell-backdrop" (click)="closeMobileDrawer()"></div>
      }

      <aside
        class="co-shell-sidebar"
        [class.co-shell-sidebar--open]="mobileDrawerOpen()"
        [attr.aria-label]="navAriaLabel()"
      >
        <div class="co-shell-brand">
          <ng-content select="[coShellBrand]" />
          @if (!isMobile()) {
            <button
              mat-icon-button
              type="button"
              [attr.aria-label]="collapsed() ? expandLabel() : collapseLabel()"
              (click)="toggleCollapse()"
            >
              <co-icon [icon]="collapsed() ? 'chevron_right' : 'chevron_left'" />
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
              (click)="onNavSelect()"
            >
              <co-icon [icon]="item.icon" size="1.25rem" />
              @if (!effectiveCollapsed()) {
                <span class="co-shell-nav-label">{{ item.label }}</span>
                @if (item.badge !== undefined && item.badge !== null) {
                  <span class="co-shell-nav-badge">{{ item.badge }}</span>
                }
              }
            </a>
          }
        </nav>

        <div class="co-shell-sidebar-footer">
          <ng-content select="[coShellSidebarFooter]" />
        </div>
      </aside>

      <div class="co-shell-body">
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
        <main class="co-shell-content">
          <ng-content />
        </main>
      </div>
    </div>
  `,
  styles: [
    `
      .co-shell {
        display: flex;
        min-height: 100vh;
        background: var(--co-bg, #f8f9fa);
        color: var(--co-text-primary, #1d1d1b);
      }
      .co-shell-sidebar {
        width: 256px;
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        background: var(--co-surface-layer-1, #ffffff);
        border-right: 1px solid var(--co-border-subtle, #e2e6ea);
        transition: width 180ms ease, transform 200ms ease;
      }
      .co-shell--collapsed .co-shell-sidebar {
        width: 68px;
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
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        min-height: 60px;
        border-bottom: 1px solid var(--co-border-subtle, #e2e6ea);
      }
      .co-shell-nav {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        padding: var(--co-space-3, 0.75rem);
        overflow-y: auto;
      }
      .co-shell-nav-item {
        display: flex;
        align-items: center;
        gap: var(--co-space-3, 0.75rem);
        padding: 0.625rem 0.75rem;
        border-radius: var(--co-radius-md, 8px);
        color: var(--co-text-secondary, #4a525a);
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.3;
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
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-shell-nav-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-variant-numeric: tabular-nums;
        line-height: 1.2;
        padding: 0.14rem 0.48rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-status-neutral-bg, #f3f4f6);
      }
      .co-shell-sidebar-footer {
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        border-top: 1px solid var(--co-border-subtle, #e2e6ea);
      }
      .co-shell-body {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .co-shell-topbar {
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
        padding: var(--co-space-5, 1.5rem);
      }
    `,
  ],
})
export class CoAppShell {
  private readonly breakpoints = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);

  readonly navItems = input<readonly AppShellNavItem[]>([]);
  readonly collapsed = input<boolean>(false);
  readonly navAriaLabel = input<string>('Main navigation');
  readonly menuAriaLabel = input<string>('Open menu');
  readonly expandLabel = input<string>('Expand sidebar');
  readonly collapseLabel = input<string>('Collapse sidebar');
  readonly collapsedChange = output<boolean>();

  protected readonly isMobile = signal<boolean>(false);
  protected readonly mobileDrawerOpen = signal<boolean>(false);
  protected readonly internalCollapsed = signal<boolean>(false);

  protected readonly effectiveCollapsed = computed(
    () => !this.isMobile() && (this.collapsed() || this.internalCollapsed()),
  );

  constructor() {
    this.breakpoints
      .observe('(max-width: 960px)')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
        this.isMobile.set(state.matches);
        if (!state.matches) {
          this.mobileDrawerOpen.set(false);
        }
      });
  }

  protected toggleCollapse(): void {
    const next = !this.effectiveCollapsed();
    this.internalCollapsed.set(next);
    this.collapsedChange.emit(next);
  }

  protected closeMobileDrawer(): void {
    this.mobileDrawerOpen.set(false);
  }

  protected onNavSelect(): void {
    if (this.isMobile()) {
      this.mobileDrawerOpen.set(false);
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
