import { BreakpointObserver } from '@angular/cdk/layout';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import {
  CO_APP_SHELL_CONFIG,
  CO_BRAND_CONFIG,
  CO_LABELS_CONFIG,
  CO_UPLOAD_CONFIG,
  type AppShellNavItem,
  type BreadcrumbItem,
  type CoBrandLogoVariant,
  type CoHideScrollbarMode,
  type CoOverflowMode,
  type MaterialIcon,
  type StatePanelMode,
  type UploadableFileType,
} from '@co-company/angular';
import { CoCardFooter, CoCardHeader, CoColorDirective } from '@co-company/angular/directives';
import { CoThemeService } from '@co-company/angular/services';
import { formatBytes } from '@co-company/utils';
import { CoBadge } from './badge.component';
import { CoButton } from './button.component';
import { CoFileIcon } from './file-icon.component';
import { CoIcon } from './icon.component';
import { CoProgressBar } from './progress-bar.component';

export { CoIcon } from './icon.component';
export {
  CO_FILE_ACCEPT_PRESETS,
  CoFileIcon,
  resolveFileTypeInfo,
  type FileTypeCategory,
  type FileTypeInfo,
} from './file-icon.component';
export { CoBadge, type CoBadgeShape, type CoBadgeSize } from './badge.component';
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
export {
  CoColorPicker,
  type CoColorPickerShape,
  type CoColorPickerSize,
  type CoColorPickerVariant,
} from './color-picker.component';
export {
  CoSlider,
  type CoSliderLayout,
  type CoSliderSize,
} from './slider.component';
export {
  CoProgressBar,
  type CoProgressMode,
  type CoProgressSize,
  type CoProgressVariant,
} from './progress-bar.component';
export { CoMenuPanel } from './menu-panel.component';
export {
  CoMenu,
  type CoMenuAlign,
  type CoMenuItem,
  type CoMenuPosition,
  type CoMenuTriggerVariant,
} from './menu.component';
export {
  CoButton,
  type CoButtonShape,
  type CoButtonSize,
  type CoButtonVariant,
} from './button.component';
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
  selector: 'co-card',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatCardModule],
  template: `
    <mat-card
      class="co-card"
      [class.co-card--elevated]="elevated()"
      [class.co-card--flush]="flush()"
      [appearance]="elevated() ? 'raised' : 'outlined'"
    >
      @if (headerSlot()) {
        <mat-card-header class="co-card-header">
          <ng-content select="[coCardHeader]" />
        </mat-card-header>
      }
      <mat-card-content class="co-card-content" [class.co-card-content--flush]="flush()">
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
        min-width: 0;
      }
      .co-card {
        height: 100%;
        min-width: 0;
        display: flex;
        flex-direction: column;
        background-color: var(--co-card-bg, var(--co-surface-layer-1, #ffffff));
        border: 1px solid var(--co-card-border, var(--co-border-subtle, #e2e6ea));
        border-radius: var(--co-card-radius, var(--co-radius-md, 8px));
        box-shadow: var(--co-card-shadow, none);
        color: var(--co-card-text, var(--co-text-primary, #1d1d1b));
        overflow: visible;
      }
      .co-card--flush {
        overflow: hidden;
      }
      .co-card--elevated {
        box-shadow: var(--co-card-shadow, var(--co-shadow-sm, 0 4px 16px rgba(0, 0, 0, 0.08)));
      }
      .co-card-header {
        padding: var(--co-card-header-padding, var(--co-space-4, 1rem) var(--co-space-5, 1.5rem));
        border-bottom: 1px solid var(--co-card-border, var(--co-border-subtle, #e2e6ea));
        border-top-left-radius: max(0px, calc(var(--co-card-radius, var(--co-radius-md, 8px)) - 1px));
        border-top-right-radius: max(0px, calc(var(--co-card-radius, var(--co-radius-md, 8px)) - 1px));
      }
      .co-card-content {
        flex: 1;
        min-width: 0;
        padding: var(--co-card-padding, var(--co-space-5, 1.5rem));
      }
      .co-card-content--flush,
      .co-card-content--flush:first-child,
      .co-card-content--flush:last-child {
        padding: 0;
        display: flex;
        flex-direction: column;
      }
      .co-card-footer {
        padding: var(--co-space-3, 0.75rem) var(--co-space-5, 1.5rem);
        border-top: 1px solid var(--co-card-border, var(--co-border-subtle, #e2e6ea));
        background-color: var(--co-card-footer-bg, var(--co-surface-layer-2, #f1f3f5));
        border-bottom-left-radius: max(0px, calc(var(--co-card-radius, var(--co-radius-md, 8px)) - 1px));
        border-bottom-right-radius: max(0px, calc(var(--co-card-radius, var(--co-radius-md, 8px)) - 1px));
      }
    `,
  ],
})
export class CoCard {
  readonly elevated = input<boolean>(false);
  /** Removes internal content padding so composite cards (e.g. `CoMediaCard`) can render edge-to-edge media. */
  readonly flush = input<boolean>(false);

  protected readonly headerSlot = contentChild(CoCardHeader);
  protected readonly footerSlot = contentChild(CoCardFooter);
}

@Component({
  selector: 'co-page-header',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [RouterLink, CoIcon],
  template: `
    <header class="co-page-header">
      <div class="co-header-main">
        @if (routes().length > 0) {
          <nav class="co-breadcrumbs" [attr.aria-label]="resolvedNavAriaLabel()">
            <a class="co-crumb-link" [routerLink]="resolvedRootPath()">{{ resolvedRootLabel() }}</a>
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
        display: inline-block;
        line-height: 1.25;
        color: var(--co-text-secondary, #4a525a);
        text-decoration: none;
      }
      .co-crumb-link:hover {
        text-decoration: underline;
      }
      .co-crumb-current {
        display: inline-block;
        line-height: 1.25;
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
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly name = input.required<string>();
  readonly subtitle = input<string>('');
  readonly routes = input<readonly BreadcrumbItem[]>([]);
  readonly rootPath = input<string | undefined>(undefined);
  readonly rootLabel = input<string | undefined>(undefined);
  readonly navAriaLabel = input<string | undefined>(undefined);

  protected readonly resolvedRootPath = computed(
    () => this.rootPath() ?? this.labels?.pageHeader?.rootPath ?? '/',
  );
  protected readonly resolvedRootLabel = computed(
    () => this.rootLabel() ?? this.labels?.pageHeader?.rootLabel ?? 'Home',
  );
  protected readonly resolvedNavAriaLabel = computed(
    () => this.navAriaLabel() ?? this.labels?.pageHeader?.navAriaLabel ?? 'Breadcrumb navigation',
  );

  protected resolvePath(path: string): string {
    if (path.startsWith('/')) {
      return path;
    }
    const base = this.resolvedRootPath().replace(/\/+$/, '');
    return `${base}/${path}`;
  }
}

@Component({
  selector: 'co-state-panel',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatProgressSpinnerModule, CoButton, CoIcon],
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
          <p class="co-state-title">{{ title() || resolvedLoadingLabel() }}</p>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
        }
        @case ('empty') {
          <co-icon [icon]="icon() || 'inbox'" size="2.25rem" color="var(--co-text-helper, #6b7280)" />
          <h3 class="co-state-title">{{ title() || resolvedEmptyLabel() }}</h3>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
          @if (actionLabel()) {
            <co-button variant="solid" (clicked)="action.emit()">
              {{ actionLabel() }}
            </co-button>
          }
        }
        @case ('error') {
          <co-icon [icon]="icon() || 'error_outline'" size="2.25rem" color="var(--co-status-error, #dc2626)" />
          <h3 class="co-state-title">{{ title() || resolvedErrorLabel() }}</h3>
          @if (description()) {
            <p class="co-state-desc">{{ description() }}</p>
          }
          @if (actionLabel()) {
            <co-button variant="outline" (clicked)="action.emit()">
              {{ actionLabel() }}
            </co-button>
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
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly mode = input.required<StatePanelMode>();
  readonly title = input<string>('');
  readonly description = input<string>('');
  readonly icon = input<MaterialIcon | null>(null);
  readonly actionLabel = input<string>('');
  readonly loadingLabel = input<string | undefined>(undefined);
  readonly emptyLabel = input<string | undefined>(undefined);
  readonly errorLabel = input<string | undefined>(undefined);
  readonly action = output<void>();

  protected readonly resolvedLoadingLabel = computed(
    () =>
      this.loadingLabel() ??
      this.labels?.statePanel?.loading ??
      this.labels?.common?.loading ??
      'Loading data…',
  );
  protected readonly resolvedEmptyLabel = computed(
    () =>
      this.emptyLabel() ??
      this.labels?.statePanel?.empty ??
      this.labels?.common?.empty ??
      'No items available',
  );
  protected readonly resolvedErrorLabel = computed(
    () =>
      this.errorLabel() ??
      this.labels?.statePanel?.error ??
      this.labels?.common?.error ??
      'Unable to load data',
  );
}

@Component({
  selector: 'co-loading-screen',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="co-loading-overlay" role="status" aria-live="polite">
      <mat-spinner [diameter]="diameter()" />
      @if (resolvedLabel()) {
        <p class="co-loading-label">{{ resolvedLabel() }}</p>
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
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly label = input<string | undefined>(undefined);
  readonly diameter = input<number>(40);

  protected readonly resolvedLabel = computed(
    () =>
      this.label() ??
      this.labels?.loadingScreen?.label ??
      this.labels?.common?.loading ??
      'Loading…',
  );
}

@Component({
  selector: 'co-theme-toggle',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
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
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly switchToLightLabel = input<string | undefined>(undefined);
  readonly switchToDarkLabel = input<string | undefined>(undefined);

  protected readonly tooltipText = computed(() =>
    this.theme.isDark()
      ? (this.switchToLightLabel() ??
        this.labels?.themeToggle?.switchToLight ??
        'Switch to light theme')
      : (this.switchToDarkLabel() ??
        this.labels?.themeToggle?.switchToDark ??
        'Switch to dark theme'),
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
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  template: `
    <div class="co-brand-badge" [class.compact]="compact()">
      @if (resolvedPrefix()) {
        <span class="co-parent-prefix">{{ resolvedPrefix() }}</span>
      }
      <div class="co-lockup" [attr.aria-label]="resolvedBrandName()">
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
        } @else if (variant() === 'lockup' && resolvedLogoUrl() && !resolvedIsotypeUrl()) {
          <img
            class="co-logo-img co-logo-img--lockup"
            [class.co-logo-img--compact]="compact()"
            [src]="resolvedLogoUrl()"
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
            {{ resolvedBrandName() }}
          </span>
        }
        <span class="co-sr-only">{{ resolvedBrandName() }}</span>
      </div>
      @if (showDescription() && resolvedDescription()) {
        <span class="co-parent-desc">{{ resolvedDescription() }}</span>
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
        align-items: var(--co-brand-align, flex-start);
        gap: var(--co-brand-stack-gap, 0.4rem);
        color: var(--co-text-secondary, currentColor);
      }
      .co-brand-badge.compact {
        gap: var(--co-brand-stack-gap, 0.2rem);
      }
      .co-parent-prefix {
        display: var(--co-brand-extra-display, block);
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
        display: inline-block;
        font-family: var(--co-font-sans, system-ui, sans-serif);
        font-size: 0.95rem;
        font-weight: 600;
        letter-spacing: 0.04em;
        line-height: 1.3;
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
        display: var(--co-brand-extra-display, block);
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
  private readonly brandConfig = inject(CO_BRAND_CONFIG, { optional: true });

  readonly brandName = input<string | undefined>(undefined);
  readonly logoUrl = input<string | undefined>(undefined);
  readonly isotypeUrl = input<string | undefined>(undefined);
  readonly logoAlt = input<string | undefined>(undefined);
  readonly useCustomSlot = input<boolean>(false);
  readonly prefix = input<string | undefined>(undefined);
  readonly variant = input<CoBrandLogoVariant>('horizontal');
  readonly showDescription = input<boolean>(false);
  readonly description = input<string | undefined>(undefined);
  readonly compact = input<boolean>(false);

  protected readonly resolvedBrandName = computed(
    () => this.brandName() ?? this.brandConfig?.brandName ?? 'Brand',
  );
  protected readonly resolvedLogoUrl = computed(
    () => this.logoUrl() ?? this.brandConfig?.logoUrl ?? '',
  );
  protected readonly resolvedIsotypeUrl = computed(
    () => this.isotypeUrl() ?? this.brandConfig?.isotypeUrl ?? '',
  );
  protected readonly resolvedPrefix = computed(
    () => this.prefix() ?? this.brandConfig?.prefix ?? '',
  );
  protected readonly resolvedDescription = computed(
    () => this.description() ?? this.brandConfig?.description ?? '',
  );

  protected readonly effectiveIsotypeUrl = computed(
    () => this.resolvedIsotypeUrl().trim() || this.resolvedLogoUrl().trim(),
  );

  protected readonly effectiveAlt = computed(
    () => (this.logoAlt() ?? this.brandConfig?.logoAlt ?? '').trim() || this.resolvedBrandName(),
  );

  protected readonly brandInitials = computed(() => {
    const words = this.resolvedBrandName()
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

interface ParsedNavUrl {
  readonly path: string;
  readonly fragment: string | null;
}

interface NavMatchResult {
  readonly itemKey: string;
  readonly ancestorKeys: readonly string[];
  readonly score: number;
}

function parseNavUrl(rawUrl: string): ParsedNavUrl {
  const [beforeHash, hash] = rawUrl.split('#');
  const [rawPath] = (beforeHash ?? '').split('?');
  const normalized = (rawPath ?? '/').replace(/\/+$/, '') || '/';
  return {
    path: normalized.startsWith('/') ? normalized : `/${normalized}`,
    fragment: hash ? decodeURIComponent(hash) : null,
  };
}

function resolveNavItemKey(item: AppShellNavItem, parentKey: string, index: number): string {
  if (item.id) return item.id;
  if (item.route) {
    return item.fragment ? `${item.route}#${item.fragment}` : item.route;
  }
  return `${parentKey}/${index}:${item.label}`;
}

function findBestNavMatch(
  items: readonly AppShellNavItem[],
  current: ParsedNavUrl,
  parentKey = '',
  ancestors: readonly string[] = [],
): NavMatchResult | null {
  let best: NavMatchResult | null = null;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const key = resolveNavItemKey(item, parentKey, i);

    if (item.route) {
      const target = parseNavUrl(item.route);
      const targetFragment = item.fragment ?? target.fragment;
      let score = 0;
      if (targetFragment) {
        if (current.path === target.path && current.fragment === targetFragment) {
          score = 1000 + target.path.length + targetFragment.length;
        }
      } else if (current.path === target.path) {
        score = 500 + target.path.length;
      } else if (!item.exact && target.path !== '/' && current.path.startsWith(`${target.path}/`)) {
        score = 100 + target.path.length;
      }

      if (score > 0 && (!best || score > best.score)) {
        best = { itemKey: key, ancestorKeys: ancestors, score };
      }
    }

    if (item.children && item.children.length > 0) {
      const childBest = findBestNavMatch(item.children, current, key, [...ancestors, key]);
      if (childBest && (!best || childBest.score > best.score)) {
        best = childBest;
      }
    }
  }
  return best;
}

function collectDefaultExpandedKeys(
  items: readonly AppShellNavItem[],
  parentKey = '',
  acc: string[] = [],
): string[] {
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i]!;
    const key = resolveNavItemKey(item, parentKey, i);
    if (item.children && item.children.length > 0) {
      if (item.expanded) acc.push(key);
      collectDefaultExpandedKeys(item.children, key, acc);
    }
  }
  return acc;
}

@Component({
  selector: 'co-app-shell',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatButtonModule, NgTemplateOutlet, RouterLink, CoIcon],
  template: `
    <div
      class="co-shell"
      [class.co-shell--collapsed]="visuallyCollapsed()"
      [class.co-shell--slot-collapsed]="slotCollapsed()"
      [class.co-shell--hover-overlay]="isHoverOverlay()"
      [class.co-shell--hide-footer-collapsed]="resolvedHideFooterWhenCollapsed()"
      [class.co-shell--mobile]="isMobile()"
    >
      @if (isMobile() && mobileDrawerOpen()) {
        <div class="co-shell-backdrop" (click)="closeMobileDrawer()"></div>
      }

      <div class="co-shell-sidebar-slot">
        <aside
          class="co-shell-sidebar"
          [class.co-shell-sidebar--open]="mobileDrawerOpen()"
          [attr.aria-label]="resolvedNavAriaLabel()"
          (mouseenter)="onSidebarMouseEnter()"
          (mouseleave)="onSidebarMouseLeave()"
        >
          <div
            class="co-shell-brand"
            [class.co-shell-brand--with-toggle]="
              !isMobile() && collapsible() && resolvedCollapseButtonPosition() === 'sidebar'
            "
          >
            <div class="co-shell-brand-slot">
              <ng-content select="[coShellBrand]" />
            </div>
            @if (!isMobile() && collapsible() && resolvedCollapseButtonPosition() === 'sidebar') {
              <button
                type="button"
                class="co-shell-collapse-btn"
                [attr.aria-label]="isPinnedCollapsed() ? resolvedExpandLabel() : resolvedCollapseLabel()"
                [attr.aria-expanded]="!visuallyCollapsed()"
                [attr.title]="isPinnedCollapsed() ? resolvedExpandLabel() : resolvedCollapseLabel()"
                (click)="toggleCollapse()"
              >
                <co-icon
                  [icon]="isPinnedCollapsed() ? expandIcon() : collapseIcon()"
                  size="1.15rem"
                />
              </button>
            }
          </div>

          <nav
            class="co-shell-nav"
            [attr.data-overflow]="resolvedNavOverflow()"
            [attr.data-hide-scrollbar]="resolvedNavHideScrollbar()"
          >
            <ng-template #navTree let-items="items" let-depth="depth" let-parentKey="parentKey">
              @for (item of items; track (item.id ?? item.route ?? item.label) + '-' + $index) {
                @let key = itemKey(item, parentKey, $index);
                @let hasChildren = (item.children?.length ?? 0) > 0;
                @let expanded = isGroupExpanded(key);
                @let isActive = isItemActive(key);
                @let hasActiveChild = isAncestorActive(key);

                @if (item.isSection) {
                  <div class="co-shell-nav-section" role="presentation">{{ item.label }}</div>
                } @else if (hasChildren) {
                  <div class="co-shell-nav-group" [class.co-shell-nav-group--open]="expanded">
                    @if (item.route) {
                      <div
                        class="co-shell-nav-parent-row"
                        [class.co-shell-nav-item--active]="isActive"
                        [class.co-shell-nav-item--ancestor-active]="!isActive && hasActiveChild"
                      >
                        <a
                          class="co-shell-nav-item co-shell-nav-item--split"
                          [class.co-shell-nav-item--nested]="depth > 0"
                          [routerLink]="item.route"
                          [fragment]="item.fragment"
                          [queryParams]="item.queryParams ?? null"
                          [attr.aria-current]="isActive ? 'page' : null"
                          [attr.title]="visuallyCollapsed() ? item.label : null"
                          (click)="onGroupRouteClick(key)"
                        >
                          @if (item.icon) {
                            <co-icon [icon]="item.icon" [size]="depth > 0 ? '1.05rem' : '1.2rem'" />
                          }
                          <span class="co-shell-nav-label">{{ item.label }}</span>
                          @if (item.badge !== undefined && item.badge !== null) {
                            <span class="co-shell-nav-badge">{{ item.badge }}</span>
                          }
                        </a>
                        <button
                          type="button"
                          class="co-shell-nav-chevron-btn"
                          [attr.aria-label]="'Toggle ' + item.label"
                          [attr.aria-expanded]="expanded"
                          (click)="toggleGroup(key, depth)"
                        >
                          <co-icon
                            class="co-shell-nav-chevron"
                            [class.co-shell-nav-chevron--open]="expanded"
                            icon="expand_more"
                            size="1.05rem"
                          />
                        </button>
                      </div>
                    } @else {
                      <button
                        type="button"
                        class="co-shell-nav-item co-shell-nav-item--group-btn"
                        [class.co-shell-nav-item--nested]="depth > 0"
                        [class.co-shell-nav-item--ancestor-active]="hasActiveChild"
                        [attr.aria-expanded]="expanded"
                        [attr.title]="visuallyCollapsed() ? item.label : null"
                        (click)="toggleGroup(key, depth)"
                      >
                        @if (item.icon) {
                          <co-icon [icon]="item.icon" [size]="depth > 0 ? '1.05rem' : '1.2rem'" />
                        }
                        <span class="co-shell-nav-label">{{ item.label }}</span>
                        @if (item.badge !== undefined && item.badge !== null) {
                          <span class="co-shell-nav-badge">{{ item.badge }}</span>
                        }
                        <co-icon
                          class="co-shell-nav-chevron"
                          [class.co-shell-nav-chevron--open]="expanded"
                          icon="expand_more"
                          size="1.05rem"
                        />
                      </button>
                    }

                    <div
                      class="co-shell-subnav-collapse"
                      [class.co-shell-subnav-collapse--open]="expanded && !visuallyCollapsed()"
                      [attr.aria-hidden]="!expanded || visuallyCollapsed()"
                    >
                      <div class="co-shell-subnav-inner">
                        <div class="co-shell-subnav-list">
                          <ng-container
                            *ngTemplateOutlet="
                              navTree;
                              context: { items: item.children, depth: depth + 1, parentKey: key }
                            "
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                } @else {
                  <a
                    class="co-shell-nav-item"
                    [class.co-shell-nav-item--nested]="depth > 0"
                    [class.co-shell-nav-item--active]="isActive"
                    [routerLink]="item.route ?? null"
                    [fragment]="item.fragment"
                    [queryParams]="item.queryParams ?? null"
                    [attr.aria-current]="isActive ? 'page' : null"
                    [attr.title]="visuallyCollapsed() ? item.label : null"
                    (click)="onNavSelect()"
                  >
                    @if (item.icon) {
                      <co-icon [icon]="item.icon" [size]="depth > 0 ? '1.05rem' : '1.2rem'" />
                    }
                    <span class="co-shell-nav-label">{{ item.label }}</span>
                    @if (item.badge !== undefined && item.badge !== null) {
                      <span class="co-shell-nav-badge">{{ item.badge }}</span>
                    }
                  </a>
                }
              }
            </ng-template>

            <ng-container
              *ngTemplateOutlet="navTree; context: { items: navItems(), depth: 0, parentKey: '' }"
            />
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
        [class.co-shell-body--scroll]="showTopbar() && !resolvedStickyTopbar()"
      >
        @if (showTopbar()) {
          <header class="co-shell-topbar">
            <div class="co-shell-topbar-start">
              @if (isMobile()) {
                <button
                  mat-icon-button
                  type="button"
                  [attr.aria-label]="resolvedMenuAriaLabel()"
                  (click)="mobileDrawerOpen.set(true)"
                >
                  <co-icon [icon]="menuIcon()" />
                </button>
              } @else if (collapsible() && resolvedCollapseButtonPosition() === 'topbar') {
                <button
                  type="button"
                  class="co-shell-collapse-btn"
                  [attr.aria-label]="isPinnedCollapsed() ? resolvedExpandLabel() : resolvedCollapseLabel()"
                  [attr.aria-expanded]="!visuallyCollapsed()"
                  [attr.title]="isPinnedCollapsed() ? resolvedExpandLabel() : resolvedCollapseLabel()"
                  (click)="toggleCollapse()"
                >
                  <co-icon
                    [icon]="isPinnedCollapsed() ? expandIcon() : collapseIcon()"
                    size="1.15rem"
                  />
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
            [attr.aria-label]="resolvedMenuAriaLabel()"
            (click)="mobileDrawerOpen.set(true)"
          >
            <co-icon [icon]="menuIcon()" size="1.25rem" />
          </button>
        }
        <main
          class="co-shell-content"
          [attr.data-overflow]="resolvedContentOverflow()"
          [attr.data-hide-scrollbar]="resolvedContentHideScrollbar()"
        >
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
        background: var(--co-shell-bg, var(--co-bg, #f8f9fa));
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
        background: var(--co-shell-sidebar-bg, var(--co-surface-layer-1, #ffffff));
        border-right: 1px solid var(--co-shell-sidebar-border, var(--co-border-subtle, #e2e6ea));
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
        height: var(--co-shell-topbar-height, 60px);
        flex-shrink: 0;
        padding: 0 0.75rem 0 1rem;
        border-bottom: 1px solid var(--co-shell-brand-border, var(--co-border-subtle, #e2e6ea));
        overflow: hidden;
        transition: padding 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-shell--collapsed .co-shell-brand {
        justify-content: center;
        gap: 0.25rem;
        padding: 0 0.45rem;
        --co-brand-lockup-gap: 0px;
        --co-brand-divider-width: 0px;
        --co-brand-divider-opacity: 0;
        --co-brand-text-max-width: 0px;
        --co-brand-text-opacity: 0;
        --co-brand-extra-display: none;
        --co-brand-stack-gap: 0px;
        --co-brand-align: center;
      }
      .co-shell--collapsed .co-shell-brand--with-toggle {
        flex-direction: column;
        height: auto;
        min-height: calc(var(--co-shell-topbar-height, 60px) + 12px);
        padding: 0.5rem 0.35rem 0.4rem;
        gap: 0.3rem;
      }
      .co-shell--collapsed .co-shell-brand--with-toggle .co-shell-brand-slot {
        flex: 0 0 auto;
        width: 100%;
        justify-content: center;
      }
      .co-shell--collapsed .co-shell-brand--with-toggle .co-shell-collapse-btn {
        width: 26px;
        height: 24px;
      }
      .co-shell--collapsed .co-shell-brand-slot {
        justify-content: center;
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
        overscroll-behavior: contain;
      }
      @supports not selector(::-webkit-scrollbar) {
        .co-shell-nav,
        .co-shell-content,
        .co-shell-body--scroll {
          scrollbar-width: thin;
          scrollbar-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent))
            var(--co-scrollbar-track, transparent);
        }
      }
      .co-shell-nav[data-hide-scrollbar='both'],
      .co-shell-content[data-hide-scrollbar='both'] {
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .co-shell-nav[data-hide-scrollbar='both']::-webkit-scrollbar,
      .co-shell-content[data-hide-scrollbar='both']::-webkit-scrollbar {
        display: none;
        width: 0;
        height: 0;
      }
      .co-shell-nav[data-hide-scrollbar='x']::-webkit-scrollbar:horizontal,
      .co-shell-content[data-hide-scrollbar='x']::-webkit-scrollbar:horizontal {
        display: none;
        height: 0;
      }
      .co-shell-nav[data-hide-scrollbar='y']::-webkit-scrollbar:vertical,
      .co-shell-content[data-hide-scrollbar='y']::-webkit-scrollbar:vertical {
        display: none;
        width: 0;
      }
      .co-shell-nav[data-overflow='none'],
      .co-shell-content[data-overflow='none'] {
        overflow-x: hidden;
        overflow-y: hidden;
      }
      .co-shell-nav[data-overflow='x'],
      .co-shell-content[data-overflow='x'] {
        overflow-x: auto;
        overflow-y: hidden;
      }
      .co-shell-nav[data-overflow='y'],
      .co-shell-nav[data-overflow='auto'],
      .co-shell-content[data-overflow='y'],
      .co-shell-content[data-overflow='auto'] {
        overflow-x: hidden;
        overflow-y: auto;
      }
      .co-shell-nav[data-overflow='both'],
      .co-shell-content[data-overflow='both'] {
        overflow-x: auto;
        overflow-y: auto;
      }
      .co-shell-nav::-webkit-scrollbar,
      .co-shell-content::-webkit-scrollbar,
      .co-shell-body--scroll::-webkit-scrollbar {
        width: var(--co-scrollbar-size, 6px);
        height: var(--co-scrollbar-size, 6px);
      }
      .co-shell-nav::-webkit-scrollbar-track,
      .co-shell-content::-webkit-scrollbar-track,
      .co-shell-body--scroll::-webkit-scrollbar-track {
        background: var(--co-scrollbar-track, transparent);
      }
      .co-shell-nav::-webkit-scrollbar-thumb,
      .co-shell-content::-webkit-scrollbar-thumb,
      .co-shell-body--scroll::-webkit-scrollbar-thumb {
        background-color: var(--co-scrollbar-thumb, color-mix(in srgb, var(--co-border-strong, #8a8a84) 65%, transparent));
        border-radius: var(--co-scrollbar-radius, 9999px);
      }
      .co-shell-nav::-webkit-scrollbar-thumb:hover,
      .co-shell-content::-webkit-scrollbar-thumb:hover,
      .co-shell-body--scroll::-webkit-scrollbar-thumb:hover {
        background-color: var(--co-scrollbar-thumb-hover, var(--co-text-secondary, #4a525a));
      }
      .co-shell-nav::-webkit-scrollbar-button,
      .co-shell-content::-webkit-scrollbar-button,
      .co-shell-body--scroll::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
      .co-shell-nav::-webkit-scrollbar-corner,
      .co-shell-content::-webkit-scrollbar-corner,
      .co-shell-body--scroll::-webkit-scrollbar-corner {
        background: transparent;
      }
      .co-shell-nav-section {
        flex-shrink: 0;
        min-height: 28px;
        display: flex;
        align-items: flex-end;
        padding: 0.75rem 1rem 0.25rem;
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--co-shell-section-color, var(--co-text-secondary, #4a525a));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-height: 36px;
        opacity: 1;
        user-select: none;
        transition:
          opacity 160ms ease,
          max-height 200ms ease,
          padding 200ms ease;
      }
      .co-shell--collapsed .co-shell-nav-section {
        min-height: 0;
        height: 1px;
        width: 24px;
        margin: 0.35rem auto;
        padding: 0;
        font-size: 0;
        color: transparent;
        background-color: var(--co-border-subtle, #deded9);
        opacity: 0.8;
        overflow: hidden;
      }
      .co-shell--collapsed .co-shell-nav-section:first-child {
        display: none;
      }
      .co-shell-nav-item {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        height: var(--co-shell-item-height, 40px);
        flex-shrink: 0;
        padding: 0 16px;
        border: 1px solid transparent;
        border-radius: var(--co-shell-item-radius, var(--co-radius-md, 8px));
        color: var(--co-shell-item-color, var(--co-text-secondary, #4a525a));
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.3;
        overflow: hidden;
        white-space: nowrap;
        transition:
          background 150ms ease,
          color 150ms ease,
          border-color 150ms ease,
          box-shadow 150ms ease;
      }
      .co-shell-nav-item co-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        line-height: 1;
      }
      .co-shell-nav-item:hover,
      .co-shell-nav-item:focus-visible {
        background: var(--co-shell-item-hover-bg, var(--co-surface-layer-2, #f1f3f5));
        color: var(--co-shell-item-hover-color, var(--co-text-primary, #1d1d1b));
        text-decoration: none;
      }
      .co-shell-nav-item--active {
        background: var(
          --co-shell-item-active-bg,
          color-mix(in srgb, var(--co-accent, #1652cc) 13%, var(--co-surface-layer-2, #ecece9))
        );
        color: var(--co-shell-item-active-color, var(--co-accent, #1652cc));
        border-color: var(--co-shell-item-active-border, transparent);
        box-shadow: var(--co-shell-item-active-shadow, none);
      }
      .co-shell-nav-item--ancestor-active {
        color: var(--co-shell-item-active-color, var(--co-accent, #1652cc));
      }
      .co-shell-nav-item--group-btn {
        appearance: none;
        width: 100%;
        border: 0;
        background: transparent;
        font-family: inherit;
        text-align: left;
        cursor: pointer;
      }
      .co-shell-nav-parent-row {
        display: flex;
        align-items: center;
        border-radius: var(--co-radius-md, 8px);
        transition: background 150ms ease, color 150ms ease;
      }
      .co-shell-nav-parent-row:hover {
        background: var(--co-surface-layer-2, #f1f3f5);
      }
      .co-shell-nav-item--split {
        flex: 1;
        min-width: 0;
        padding-right: 4px;
        background: transparent !important;
      }
      .co-shell-nav-chevron-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        margin-right: 6px;
        padding: 0;
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        background: transparent;
        color: inherit;
        cursor: pointer;
        flex-shrink: 0;
        transition: background 150ms ease, opacity 160ms ease;
      }
      .co-shell-nav-chevron-btn:hover {
        background: color-mix(in srgb, var(--co-text-primary, #1d1d1b) 8%, transparent);
      }
      .co-shell-nav-chevron {
        margin-left: 0.35rem;
        flex-shrink: 0;
        opacity: 0.72;
        transition:
          transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 160ms ease;
      }
      .co-shell-nav-chevron-btn .co-shell-nav-chevron {
        margin-left: 0;
      }
      .co-shell-nav-chevron--open {
        transform: rotate(180deg);
        opacity: 1;
      }
      .co-shell-nav-group {
        display: flex;
        flex-direction: column;
      }
      .co-shell-subnav-collapse {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        transition:
          grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1),
          opacity 180ms ease;
      }
      .co-shell-subnav-collapse--open {
        grid-template-rows: 1fr;
        opacity: 1;
      }
      .co-shell-subnav-inner {
        overflow: hidden;
      }
      .co-shell-subnav-list {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        margin: 0.18rem 0 0.2rem 1.35rem;
        padding-left: 0.55rem;
        border-left: 1px solid var(--co-border-subtle, #e2e6ea);
      }
      .co-shell-nav-item--nested {
        height: 34px;
        padding: 0 10px;
        font-size: 0.83rem;
        font-weight: 400;
      }
      .co-shell-nav-item--nested.co-shell-nav-item--active {
        font-weight: 500;
      }
      .co-shell-nav-label {
        display: block;
        flex: 1;
        min-width: 0;
        margin-left: 0.75rem;
        line-height: 1.35;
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
        box-sizing: border-box;
        display: inline-block;
        flex-shrink: 0;
        min-width: 22px;
        margin-left: 0.5rem;
        max-width: 64px;
        overflow: hidden;
        text-align: center;
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        line-height: 1.25;
        padding: 0.16rem 0.45rem;
        border-radius: var(--co-radius-pill, 9999px);
        background: var(--co-shell-badge-bg, var(--co-status-neutral-bg, #f3f4f6));
        color: var(--co-shell-badge-color, inherit);
        opacity: 1;
        transition:
          opacity 160ms ease,
          max-width 220ms cubic-bezier(0.22, 1, 0.36, 1),
          min-width 220ms cubic-bezier(0.22, 1, 0.36, 1),
          padding 220ms ease,
          margin-left 220ms ease;
      }
      .co-shell--collapsed .co-shell-nav {
        padding-inline: 0.5rem;
      }
      .co-shell--collapsed .co-shell-nav-parent-row {
        justify-content: center;
      }
      .co-shell--collapsed .co-shell-nav-item {
        width: 42px;
        height: 42px;
        padding: 0;
        margin-inline: auto;
        justify-content: center;
        gap: 0;
      }
      .co-shell--collapsed .co-shell-nav-item--split {
        flex: 0 0 42px;
        width: 42px;
        padding: 0;
        justify-content: center;
      }
      .co-shell--collapsed .co-shell-nav-label,
      .co-shell--collapsed .co-shell-nav-badge,
      .co-shell--collapsed .co-shell-nav-chevron,
      .co-shell--collapsed .co-shell-nav-chevron-btn {
        display: none;
      }
      .co-shell-sidebar-footer {
        flex-shrink: 0;
        padding: var(--co-space-3, 0.75rem) var(--co-space-4, 1rem);
        border-top: 1px solid var(--co-shell-footer-border, var(--co-border-subtle, #e2e6ea));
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
        --co-brand-extra-display: none;
        --co-brand-stack-gap: 0px;
        --co-brand-align: center;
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
        min-height: var(--co-shell-topbar-height, 60px);
        padding: 0.5rem var(--co-space-5, 1.5rem);
        background: var(--co-shell-topbar-bg, var(--co-surface-layer-1, #ffffff));
        border-bottom: 1px solid var(--co-shell-topbar-border, var(--co-border-subtle, #e2e6ea));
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
      @media (max-width: 768px) {
        .co-shell-topbar {
          gap: var(--co-space-2, 0.5rem);
          padding: 0.5rem var(--co-space-4, 1rem);
        }
        .co-shell-topbar-start {
          flex-wrap: nowrap;
        }
        .co-shell-topbar-end {
          width: 100%;
          justify-content: flex-start;
        }
        .co-shell-content {
          padding: var(--co-space-4, 1rem);
        }
      }
      @media (max-width: 480px) {
        .co-shell-topbar {
          padding: 0.5rem var(--co-space-3, 0.75rem);
        }
        .co-shell-content {
          padding: var(--co-space-3, 0.75rem);
        }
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
  private readonly router = inject(Router, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });
  private readonly appShellConfig = inject(CO_APP_SHELL_CONFIG, { optional: true });

  readonly navItems = input<readonly AppShellNavItem[]>([]);
  readonly collapsed = input<boolean>(false);
  /** Permite mostrar u ocultar el botón de colapsar en escritorio. */
  readonly collapsible = input<boolean>(true);
  /** Ubica el botón de colapsar en el topbar (por defecto) o en el encabezado del sidebar. */
  readonly collapseButtonPosition = input<'sidebar' | 'topbar' | undefined>(undefined);
  /** Cuando está colapsado en escritorio, despliega el sidebar suavemente al acercar el mouse. */
  readonly expandOnHover = input<boolean | undefined>(undefined);
  /** 'overlay' despliega el sidebar sobre el contenido sin moverlo; 'push' empuja el contenido. */
  readonly hoverExpandMode = input<AppShellHoverMode | undefined>(undefined);
  /** Retardo en ms antes de desplegar/colapsar al pasar el mouse (evita parpadeos accidentales). */
  readonly hoverDelayMs = input<number | undefined>(undefined);
  /** Si es true, oculta el footer del sidebar cuando está colapsado (por defecto permanece visible). */
  readonly hideFooterWhenCollapsed = input<boolean | undefined>(undefined);
  /** Controla qué ejes muestran barra de desplazamiento en el sidebar (`'none' | 'x' | 'y' | 'both' | 'auto'`). */
  readonly navOverflow = input<CoOverflowMode | undefined>(undefined);
  /** Controla qué ejes muestran barra de desplazamiento en el área principal (`'none' | 'x' | 'y' | 'both' | 'auto'`). */
  readonly contentOverflow = input<CoOverflowMode | undefined>(undefined);
  /** Oculta visualmente la barra de scroll del sidebar manteniendo el desplazamiento funcional (`'none' | 'x' | 'y' | 'both'`). */
  readonly navHideScrollbar = input<CoHideScrollbarMode | undefined>(undefined);
  /** Oculta visualmente la barra de scroll del contenido manteniendo el desplazamiento funcional (`'none' | 'x' | 'y' | 'both'`). */
  readonly contentHideScrollbar = input<CoHideScrollbarMode | undefined>(undefined);
  /** Muestra u oculta la barra superior (navbar superior). Por defecto es true. */
  readonly showTopbar = input<boolean>(true);
  /** Fija la barra superior arriba mientras solo el contenido hace scroll. Por defecto es true. */
  readonly stickyTopbar = input<boolean | undefined>(undefined);
  /** Si es true, al abrir un grupo de navegación cierra los grupos hermanos de primer nivel. */
  readonly accordionNav = input<boolean>(false);
  /** Guarda automáticamente la última ruta visitada y grupos expandidos en sessionStorage (SSR-safe). */
  readonly persistNavState = input<boolean | undefined>(undefined);
  /** Clave de almacenamiento para el estado de navegación cuando `persistNavState` está activo. */
  readonly navStorageKey = input<string>('co-app-shell-nav');
  /** Si es true y el usuario entra a la raíz `'/'`, redirige automáticamente a la última ruta guardada. */
  readonly autoRestoreLastRoute = input<boolean>(false);
  readonly navAriaLabel = input<string | undefined>(undefined);
  readonly menuAriaLabel = input<string | undefined>(undefined);
  readonly expandLabel = input<string | undefined>(undefined);
  readonly collapseLabel = input<string | undefined>(undefined);

  protected readonly resolvedCollapseButtonPosition = computed<'sidebar' | 'topbar'>(
    () => this.collapseButtonPosition() ?? this.appShellConfig?.collapseButtonPosition ?? 'topbar',
  );
  protected readonly resolvedExpandOnHover = computed<boolean>(
    () => this.expandOnHover() ?? this.appShellConfig?.expandOnHover ?? false,
  );
  protected readonly resolvedHoverExpandMode = computed<AppShellHoverMode>(
    () => this.hoverExpandMode() ?? this.appShellConfig?.hoverExpandMode ?? 'overlay',
  );
  protected readonly resolvedHoverDelayMs = computed<number>(
    () => this.hoverDelayMs() ?? this.appShellConfig?.hoverDelayMs ?? 60,
  );
  protected readonly resolvedHideFooterWhenCollapsed = computed<boolean>(
    () => this.hideFooterWhenCollapsed() ?? this.appShellConfig?.hideFooterWhenCollapsed ?? false,
  );
  protected readonly resolvedNavOverflow = computed<CoOverflowMode>(
    () => this.navOverflow() ?? this.appShellConfig?.navOverflow ?? 'y',
  );
  protected readonly resolvedContentOverflow = computed<CoOverflowMode>(
    () => this.contentOverflow() ?? this.appShellConfig?.contentOverflow ?? 'y',
  );
  protected readonly resolvedNavHideScrollbar = computed<CoHideScrollbarMode>(
    () => this.navHideScrollbar() ?? this.appShellConfig?.navHideScrollbar ?? 'none',
  );
  protected readonly resolvedContentHideScrollbar = computed<CoHideScrollbarMode>(
    () => this.contentHideScrollbar() ?? this.appShellConfig?.contentHideScrollbar ?? 'none',
  );
  protected readonly resolvedStickyTopbar = computed<boolean>(
    () => this.stickyTopbar() ?? this.appShellConfig?.stickyTopbar ?? true,
  );
  protected readonly resolvedPersistNavState = computed<boolean>(
    () => this.persistNavState() ?? this.appShellConfig?.persistNavState ?? true,
  );

  protected readonly resolvedNavAriaLabel = computed(
    () => this.navAriaLabel() ?? this.labels?.appShell?.navAriaLabel ?? 'Main navigation',
  );
  protected readonly resolvedMenuAriaLabel = computed(
    () => this.menuAriaLabel() ?? this.labels?.appShell?.menuAriaLabel ?? 'Open menu',
  );
  protected readonly resolvedExpandLabel = computed(
    () => this.expandLabel() ?? this.labels?.appShell?.expand ?? 'Expand sidebar',
  );
  protected readonly resolvedCollapseLabel = computed(
    () => this.collapseLabel() ?? this.labels?.appShell?.collapse ?? 'Collapse sidebar',
  );
  /** Icono mostrado en el botón del sidebar cuando está colapsado. Por defecto `'chevron_right'`. */
  readonly expandIcon = input<MaterialIcon>('chevron_right');
  /** Icono mostrado en el botón del sidebar cuando está expandido. Por defecto `'chevron_left'`. */
  readonly collapseIcon = input<MaterialIcon>('chevron_left');
  /** Icono mostrado en el botón de menú en móvil. Por defecto `'menu'`. */
  readonly menuIcon = input<MaterialIcon>('menu');
  readonly collapsedChange = output<boolean>();
  readonly activeRouteChange = output<string>();

  protected readonly isMobile = signal<boolean>(false);
  protected readonly mobileDrawerOpen = signal<boolean>(false);
  protected readonly pinnedCollapsed = linkedSignal(() => this.collapsed());
  protected readonly hoverExpanded = signal<boolean>(false);
  protected readonly expandedGroupKeys = signal<ReadonlySet<string>>(new Set());

  /** Current normalized URL tracked by `CoAppShell`. */
  readonly activeUrl = signal<string>('/');
  /** Last route persisted in Web Storage (if any). */
  readonly lastSavedRoute = signal<string | null>(null);

  private enterTimer: ReturnType<typeof setTimeout> | null = null;
  private leaveTimer: ReturnType<typeof setTimeout> | null = null;
  private pointerInsideSidebar = false;
  private suppressHoverUntilLeave = false;
  private hydratedNavKey: string | null = null;

  protected readonly activeNavMatch = computed<NavMatchResult | null>(() => {
    const items = this.navItems();
    if (items.length === 0) return null;
    return findBestNavMatch(items, parseNavUrl(this.activeUrl()));
  });

  protected readonly isPinnedCollapsed = computed(
    () => !this.isMobile() && this.pinnedCollapsed(),
  );

  protected readonly isHoverExpanded = computed(
    () => this.isPinnedCollapsed() && this.resolvedExpandOnHover() && this.hoverExpanded(),
  );

  protected readonly visuallyCollapsed = computed(
    () => this.isPinnedCollapsed() && !this.isHoverExpanded(),
  );

  protected readonly slotCollapsed = computed(
    () =>
      this.isPinnedCollapsed() &&
      !(this.isHoverExpanded() && this.resolvedHoverExpandMode() === 'push'),
  );

  protected readonly isHoverOverlay = computed(
    () => this.isHoverExpanded() && this.resolvedHoverExpandMode() === 'overlay',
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

    if (this.router) {
      this.activeUrl.set(this.router.url || '/');
      this.router.events
        .pipe(
          filter((ev): ev is NavigationEnd => ev instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe((ev) => {
          const url = ev.urlAfterRedirects || ev.url || '/';
          this.activeUrl.set(url);
          this.syncActiveAncestors(url, true);
          this.activeRouteChange.emit(url);
        });
    }

    // Hydrate persisted groups + auto-expand active deep-link route on boot or navItems change
    effect(() => {
      const items = this.navItems();
      const key = this.navStorageKey();
      const persist = this.resolvedPersistNavState();
      const url = this.activeUrl();

      if (items.length === 0) return;

      if (this.hydratedNavKey !== key) {
        this.hydratedNavKey = key;
        const initial = new Set<string>(collectDefaultExpandedKeys(items));
        let restoredCollapsed: boolean | undefined;
        if (persist) {
          const saved = this.readNavState(key);
          if (saved) {
            for (const g of saved.expanded) initial.add(g);
            if (typeof saved.collapsed === 'boolean') {
              restoredCollapsed = saved.collapsed;
              this.pinnedCollapsed.set(saved.collapsed);
            }
            if (saved.lastRoute) {
              this.lastSavedRoute.set(saved.lastRoute);
            }
            if (
              untracked(() => this.autoRestoreLastRoute()) &&
              saved.lastRoute &&
              saved.lastRoute !== '/' &&
              parseNavUrl(url).path === '/' &&
              this.router
            ) {
              void this.router.navigateByUrl(saved.lastRoute);
            }
          }
        }
        const match = findBestNavMatch(items, parseNavUrl(url));
        if (match) {
          for (const anc of match.ancestorKeys) initial.add(anc);
        }
        this.expandedGroupKeys.set(initial);
        if (persist && url) {
          this.saveNavState(
            key,
            url,
            initial,
            restoredCollapsed ?? untracked(() => this.pinnedCollapsed()),
          );
        }
        return;
      }

      this.syncActiveAncestors(url, false);
    });

    effect(() => {
      const hoverEnabled = this.resolvedExpandOnHover();
      this.suppressHoverUntilLeave = false;
      if (!hoverEnabled) {
        this.clearHoverTimers();
        this.hoverExpanded.set(false);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.clearHoverTimers();
    });
  }

  protected itemKey(item: AppShellNavItem, parentKey: string, index: number): string {
    return resolveNavItemKey(item, parentKey, index);
  }

  protected isGroupExpanded(key: string): boolean {
    return this.expandedGroupKeys().has(key);
  }

  protected isItemActive(key: string): boolean {
    return this.activeNavMatch()?.itemKey === key;
  }

  protected isAncestorActive(key: string): boolean {
    return this.activeNavMatch()?.ancestorKeys.includes(key) ?? false;
  }

  protected toggleGroup(key: string, depth: number): void {
    const next = new Set(this.expandedGroupKeys());
    if (next.has(key)) {
      next.delete(key);
    } else {
      if (this.accordionNav() && depth === 0) {
        for (let i = 0; i < this.navItems().length; i += 1) {
          const topKey = resolveNavItemKey(this.navItems()[i]!, '', i);
          if (topKey !== key) next.delete(topKey);
        }
      }
      next.add(key);
    }
    this.expandedGroupKeys.set(next);
    if (this.resolvedPersistNavState()) {
      this.saveNavState(this.navStorageKey(), this.activeUrl(), next);
    }
  }

  protected onGroupRouteClick(key: string): void {
    if (!this.expandedGroupKeys().has(key)) {
      const next = new Set(this.expandedGroupKeys());
      next.add(key);
      this.expandedGroupKeys.set(next);
      if (this.persistNavState()) {
        this.saveNavState(this.navStorageKey(), this.activeUrl(), next);
      }
    }
    this.onNavSelect();
  }

  private syncActiveAncestors(url: string, persistRoute: boolean): void {
    const items = untracked(() => this.navItems());
    const match = findBestNavMatch(items, parseNavUrl(url));
    const currentExpanded = untracked(() => this.expandedGroupKeys());
    let nextExpanded = currentExpanded;
    if (match && match.ancestorKeys.length > 0) {
      let changed = false;
      const copy = new Set(currentExpanded);
      for (const anc of match.ancestorKeys) {
        if (!copy.has(anc)) {
          copy.add(anc);
          changed = true;
        }
      }
      if (changed) {
        nextExpanded = copy;
        this.expandedGroupKeys.set(copy);
      }
    }
    if (persistRoute && untracked(() => this.resolvedPersistNavState())) {
      this.saveNavState(untracked(() => this.navStorageKey()), url, nextExpanded);
    }
  }

  private readNavState(
    key: string,
  ): { lastRoute?: string; expanded: string[]; collapsed?: boolean } | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const raw = window.sessionStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        lastRoute?: unknown;
        expanded?: unknown;
        collapsed?: unknown;
      };
      return {
        lastRoute: typeof parsed.lastRoute === 'string' ? parsed.lastRoute : undefined,
        expanded: Array.isArray(parsed.expanded)
          ? parsed.expanded.filter((v): v is string => typeof v === 'string')
          : [],
        collapsed: typeof parsed.collapsed === 'boolean' ? parsed.collapsed : undefined,
      };
    } catch {
      return null;
    }
  }

  private saveNavState(
    key: string,
    route: string,
    expanded: ReadonlySet<string>,
    collapsed?: boolean,
  ): void {
    this.lastSavedRoute.set(route);
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const resolvedCollapsed =
        collapsed !== undefined ? collapsed : untracked(() => this.pinnedCollapsed());
      window.sessionStorage.setItem(
        key,
        JSON.stringify({
          lastRoute: route,
          expanded: [...expanded],
          collapsed: resolvedCollapsed,
        }),
      );
    } catch {
      // Ignore storage quota or restricted-mode errors.
    }
  }

  protected toggleCollapse(): void {
    this.clearHoverTimers();
    const next = !this.isPinnedCollapsed();
    this.pinnedCollapsed.set(next);
    this.hoverExpanded.set(false);
    // Solo suprime el re-despliegue por hover si el cursor está actualmente dentro del sidebar.
    this.suppressHoverUntilLeave = next && this.pointerInsideSidebar;
    if (this.resolvedPersistNavState()) {
      this.saveNavState(this.navStorageKey(), this.activeUrl(), this.expandedGroupKeys(), next);
    }
    this.collapsedChange.emit(next);
  }

  protected onSidebarMouseEnter(): void {
    this.pointerInsideSidebar = true;
    if (this.leaveTimer !== null) {
      clearTimeout(this.leaveTimer);
      this.leaveTimer = null;
    }
    if (!this.resolvedExpandOnHover() || !this.isPinnedCollapsed() || this.suppressHoverUntilLeave) {
      return;
    }
    const delay = Math.max(0, this.resolvedHoverDelayMs());
    if (delay === 0) {
      this.hoverExpanded.set(true);
      return;
    }
    if (this.enterTimer !== null) {
      clearTimeout(this.enterTimer);
    }
    this.enterTimer = setTimeout(() => {
      this.enterTimer = null;
      if (this.resolvedExpandOnHover() && this.isPinnedCollapsed()) {
        this.hoverExpanded.set(true);
      }
    }, delay);
  }

  protected onSidebarMouseLeave(): void {
    this.pointerInsideSidebar = false;
    if (this.enterTimer !== null) {
      clearTimeout(this.enterTimer);
      this.enterTimer = null;
    }
    this.suppressHoverUntilLeave = false;
    if (!this.hoverExpanded()) {
      return;
    }
    const baseDelay = Math.max(0, this.resolvedHoverDelayMs());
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
      return;
    }
    if (this.isPinnedCollapsed() && this.hoverExpanded()) {
      this.clearHoverTimers();
      this.hoverExpanded.set(false);
      this.suppressHoverUntilLeave = true;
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

export type CoUploadFileStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface CoUploadFileState {
  readonly progress: number;
  readonly status: CoUploadFileStatus;
  readonly error?: string | null;
}

export interface CoUploadSummary {
  readonly total: number;
  readonly succeeded: number;
  readonly failed: number;
  readonly pending: number;
  readonly allSettled: boolean;
  readonly allSucceeded: boolean;
}

export function getUploadFileKey(file: File): string {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

@Component({
  selector: 'co-upload-file',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [CoBadge, CoButton, CoFileIcon, CoIcon, CoProgressBar],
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
        <p class="co-dropzone-title">{{ resolvedDropzoneLabel() }}</p>
        <small class="co-dropzone-hint">
          {{ acceptedFormatsLabel() }} · Max {{ resolvedMaxSizeMb() }} MB
        </small>
      </div>

      @if (errorMessage()) {
        <p class="co-upload-error" role="alert">{{ errorMessage() }}</p>
      }

      @if (selectedFiles().length > 0) {
        <ul class="co-file-list">
          @for (file of selectedFiles(); track file.name + file.size + file.lastModified) {
            @let state = getFileState(file);
            <li
              class="co-file-item"
              [class.co-file-item--success]="state?.status === 'success'"
              [class.co-file-item--error]="state?.status === 'error'"
            >
              <div class="co-file-row">
                <co-file-icon [filename]="file.name" [mimeType]="file.type" size="1.75rem" />
                <span class="co-file-name">{{ file.name }}</span>
                <span class="co-file-size">{{ formatFileSize(file.size) }}</span>
                @if (state?.status === 'success') {
                  <co-icon
                    icon="check_circle"
                    size="1.1rem"
                    color="var(--co-status-success, #15803d)"
                    [ariaLabel]="resolvedSuccessLabel()"
                  />
                } @else if (state?.status === 'error') {
                  <co-icon
                    icon="error_outline"
                    size="1.1rem"
                    color="var(--co-status-error, #c91d26)"
                    [ariaLabel]="resolvedFailedLabel()"
                  />
                }
                @if (resolvedAllowPreview()) {
                  <co-button
                    variant="ghost"
                    size="sm"
                    icon="visibility"
                    [iconOnly]="true"
                    [rounded]="true"
                    [ariaLabel]="resolvedPreviewLabel() + ': ' + file.name"
                    (clicked)="previewFile(file)"
                  />
                }
                <co-button
                  variant="ghost"
                  size="sm"
                  icon="close"
                  [iconOnly]="true"
                  [rounded]="true"
                  [disabled]="state?.status === 'uploading'"
                  ariaLabel="Remove file"
                  (clicked)="removeFile($index)"
                />
              </div>

              @if (state) {
                <div class="co-file-progress">
                  <co-progress-bar
                    size="sm"
                    [value]="state.progress"
                    [variant]="
                      state.status === 'success'
                        ? 'success'
                        : state.status === 'error'
                          ? 'error'
                          : 'primary'
                    "
                    [striped]="state.status === 'uploading'"
                    [animated]="state.status === 'uploading'"
                    [showValue]="true"
                    [ariaLabel]="file.name"
                  />
                  @if (state.status === 'error' && state.error) {
                    <small class="co-file-error-text" role="alert">{{ state.error }}</small>
                  }
                </div>
              }
            </li>
          }
        </ul>
      }

      @if (showSummary()) {
        <div class="co-upload-summary" role="status" aria-live="polite">
          @if (uploadSummary().succeeded > 0) {
            <co-badge
              variant="success"
              icon="check_circle"
              [text]="uploadSummary().succeeded + ' ' + resolvedSuccessLabel()"
            />
          }
          @if (uploadSummary().failed > 0) {
            <co-badge
              variant="error"
              icon="error_outline"
              [text]="uploadSummary().failed + ' ' + resolvedFailedLabel()"
            />
          }
          @if (uploadSummary().pending > 0) {
            <co-badge
              variant="info"
              [text]="uploadSummary().pending + ' ' + resolvedUploadingLabel()"
            />
          }
        </div>
      }

      @if (showConfirmButton() && selectedFiles().length > 0) {
        <div class="co-upload-actions">
          <co-button variant="ghost" (clicked)="clearAll()">{{ resolvedClearLabel() }}</co-button>
          <co-button variant="solid" (clicked)="confirmUpload()">
            {{ resolvedConfirmLabel() }}
          </co-button>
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
        flex-direction: column;
        gap: 0.45rem;
        padding: 0.5rem 0.65rem;
        border: 1px solid var(--co-border-subtle, #e2e6ea);
        border-radius: var(--co-radius-sm, 6px);
        transition: border-color 160ms ease;
      }
      .co-file-item--success {
        border-color: color-mix(in srgb, var(--co-status-success, #15803d) 45%, var(--co-border-subtle, #e2e6ea));
      }
      .co-file-item--error {
        border-color: color-mix(in srgb, var(--co-status-error, #c91d26) 45%, var(--co-border-subtle, #e2e6ea));
      }
      .co-file-row {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        min-width: 0;
      }
      .co-file-progress {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
      }
      .co-file-error-text {
        font-size: 0.76rem;
        color: var(--co-status-error, #c91d26);
      }
      .co-upload-summary {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        padding-top: 0.15rem;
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
  private readonly uploadConfig = inject(CO_UPLOAD_CONFIG, { optional: true });
  private readonly labels = inject(CO_LABELS_CONFIG, { optional: true });

  readonly accept = input.required<readonly UploadableFileType[]>();
  readonly maxSizeMb = input<number | undefined>(undefined);
  readonly multiple = input<boolean>(false);
  readonly maxFiles = input<number | null | undefined>(undefined);
  readonly showConfirmButton = input<boolean>(true);
  readonly dropzoneLabel = input<string | undefined>(undefined);
  readonly confirmLabel = input<string | undefined>(undefined);
  /** Optional human-readable summary shown beneath the dropzone instead of listing every extension. */
  readonly acceptLabel = input<string>('');
  readonly allowPreview = input<boolean | undefined>(undefined);
  readonly previewLabel = input<string | undefined>(undefined);
  /**
   * Optional per-file upload state map keyed by `getUploadFileKey(file)` or `file.name`.
   * When omitted (`null`), progress bars and success/failure totals are completely hidden.
   */
  readonly uploadStates = input<Readonly<Record<string, CoUploadFileState>> | null>(null);
  readonly successLabel = input<string | undefined>(undefined);
  readonly failedLabel = input<string | undefined>(undefined);
  readonly uploadingLabel = input<string | undefined>(undefined);
  readonly filesConfirmed = output<File[]>();
  readonly filesChange = output<File[]>();
  readonly filePreview = output<File>();
  /** Emitted once when every selected file reaches a terminal state (`'success'` or `'error'`). */
  readonly uploadResult = output<CoUploadSummary>();

  readonly resolvedMaxSizeMb = computed<number>(
    () => this.maxSizeMb() ?? this.uploadConfig?.maxSizeMb ?? 10,
  );
  readonly resolvedMaxFiles = computed<number | null>(() => {
    const local = this.maxFiles();
    return local !== undefined ? local : (this.uploadConfig?.maxFiles ?? null);
  });
  readonly resolvedAllowPreview = computed<boolean>(
    () => this.allowPreview() ?? this.uploadConfig?.allowPreview ?? false,
  );
  protected readonly resolvedDropzoneLabel = computed(
    () =>
      this.dropzoneLabel() ??
      this.labels?.upload?.dropzone ??
      'Drag files here or click to select',
  );
  protected readonly resolvedConfirmLabel = computed(
    () =>
      this.confirmLabel() ??
      this.labels?.upload?.confirm ??
      this.labels?.common?.confirm ??
      'Confirm files',
  );
  protected readonly resolvedClearLabel = computed(
    () => this.labels?.common?.clear ?? 'Clear',
  );
  protected readonly resolvedPreviewLabel = computed(
    () => this.previewLabel() ?? this.labels?.upload?.preview ?? 'Preview file',
  );
  protected readonly resolvedSuccessLabel = computed(
    () => this.successLabel() ?? this.labels?.upload?.success ?? 'Succeeded',
  );
  protected readonly resolvedFailedLabel = computed(
    () => this.failedLabel() ?? this.labels?.upload?.failed ?? 'Failed',
  );
  protected readonly resolvedUploadingLabel = computed(
    () => this.uploadingLabel() ?? this.labels?.upload?.uploading ?? 'Uploading',
  );

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly selectedFiles = signal<File[]>([]);
  readonly isDragging = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  protected readonly uploadSummary = computed<CoUploadSummary>(() => {
    const states = this.uploadStates();
    const files = this.selectedFiles();
    if (!states || files.length === 0) {
      return {
        total: 0,
        succeeded: 0,
        failed: 0,
        pending: 0,
        allSettled: false,
        allSucceeded: false,
      };
    }
    let succeeded = 0;
    let failed = 0;
    let pending = 0;
    for (const file of files) {
      const state = this.resolveState(states, file);
      if (state?.status === 'success') succeeded += 1;
      else if (state?.status === 'error') failed += 1;
      else if (state?.status === 'uploading') pending += 1;
    }
    const tracked = succeeded + failed + pending;
    const allSettled = tracked > 0 && pending === 0 && succeeded + failed === files.length;
    return {
      total: files.length,
      succeeded,
      failed,
      pending,
      allSettled,
      allSucceeded: allSettled && failed === 0,
    };
  });

  protected readonly showSummary = computed(() => {
    if (this.uploadStates() === null) return false;
    const s = this.uploadSummary();
    return s.succeeded + s.failed + s.pending > 0;
  });

  private lastSettledSignature = '';

  constructor() {
    effect(() => {
      const summary = this.uploadSummary();
      const states = this.uploadStates();
      if (!states || !summary.allSettled) {
        this.lastSettledSignature = '';
        return;
      }
      const sig = this.selectedFiles()
        .map((f) => `${getUploadFileKey(f)}=${this.resolveState(states, f)?.status ?? ''}`)
        .join('|');
      if (sig === this.lastSettledSignature) return;
      this.lastSettledSignature = sig;
      this.uploadResult.emit(summary);
    });
  }

  protected getFileState(file: File): CoUploadFileState | null {
    const states = this.uploadStates();
    if (!states) return null;
    const state = this.resolveState(states, file);
    if (!state || state.status === 'idle') return null;
    return state;
  }

  private resolveState(
    states: Readonly<Record<string, CoUploadFileState>>,
    file: File,
  ): CoUploadFileState | null {
    return states[getUploadFileKey(file)] ?? states[file.name] ?? null;
  }

  protected readonly acceptString = computed(() => {
    const types = this.accept();
    return types.length > 0 ? types.join(',') : '*/*';
  });

  protected readonly acceptedFormatsLabel = computed(() => {
    const custom = this.acceptLabel().trim();
    if (custom) return custom;
    const types = this.accept();
    if (types.includes('*/*') || types.length === 0) {
      return 'All formats supported';
    }
    if (types.length > 10) {
      return `${types.slice(0, 8).join(', ')} +${types.length - 8} more`;
    }
    return types.join(', ');
  });

  protected readonly isDisabled = computed(() => {
    const count = this.selectedFiles().length;
    if (!this.multiple()) return count >= 1;
    const max = this.resolvedMaxFiles();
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

  protected previewFile(file: File): void {
    this.filePreview.emit(file);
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

    const maxMb = this.resolvedMaxSizeMb();
    const maxBytes = maxMb * 1024 * 1024;
    const allowedPatterns = this.accept().map((t) => t.trim().toLowerCase());
    const isWildcard = allowedPatterns.includes('*/*') || allowedPatterns.length === 0;
    const validFiles: File[] = [];

    for (const file of files) {
      if (file.size > maxBytes) {
        this.errorMessage.set(`"${file.name}" exceeds the ${maxMb} MB limit.`);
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

    const maxCount = this.resolvedMaxFiles();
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
