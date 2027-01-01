> **Language:** **English** | [Español](./theme-toggle.es.md) · [Package README](../../README.md)

# `CoThemeToggle`

```ts
import { CoThemeToggle } from '@co-company/angular/components/ui';
```

`CoThemeToggle` (`<co-theme-toggle>`) is a standalone icon-button component that switches the application between light and dark themes via `CoThemeService`. It pairs an accessible Material icon button and tooltip with animated circular View Transitions originating from the click point (or button center for keyboard activation).

**When to use it**

- Place it in your application topbar, `CoAppShell` `[coShellTopbarEnd]` slot, or settings bar for one-click light/dark switching.
- For a 3-state selector (`'system'`, `'light'`, `'dark'`), build a custom control backed directly by `CoThemeService.setPreference(...)`.

---

## API Reference

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-theme-toggle` |
| Standalone | Yes (`standalone: true`) |
| Change Detection | Default (does not explicitly set `ChangeDetectionStrategy.OnPush`) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Internal Imports | `MatButtonModule`, `MatTooltipModule`, `CoIcon` |
| Injected Service | `CoThemeService` (`@co-company/angular/services`, `providedIn: 'root'`) |
| Accessibility | `<button mat-icon-button type="button">` with synchronized `[attr.aria-label]` and `[matTooltip]` |

### Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `switchToLightLabel` | `string` | `'Switch to light theme'` | Tooltip and `aria-label` shown when the effective theme is `'dark'`. |
| `switchToDarkLabel` | `string` | `'Switch to dark theme'` | Tooltip and `aria-label` shown when the effective theme is `'light'`. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. Validates `hex`, `rgb`, `rgba`, `hsl`, `hsla`, or `oklch` values and applies scoped `--co-*` and `--mat-*` custom properties to the host element. |

### Outputs

None. Theme state changes are written directly to `CoThemeService`, which exposes reactive signals (`preference`, `effectiveTheme`, `isDark`).

### Content Projection (`ng-content`)

None. Renders `<co-icon [icon]="theme.isDark() ? 'light_mode' : 'dark_mode'" />` inside the Material icon button.

### Public Methods & Properties

None. `tooltipText` and `onToggle(event: MouseEvent)` are `protected`.

### Related DI Tokens & Provider Functions (`CoThemeService`)

`CoThemeToggle` relies on `CoThemeService` from `@co-company/angular/services`, which optionally reads `CO_THEME_CONFIG` from `@co-company/angular`.

| Symbol | Source | Type / Signature | Description |
| --- | --- | --- | --- |
| `CO_THEME_CONFIG` | `@co-company/angular` | `InjectionToken<CoThemeConfig>` | Configures storage key, transition CSS classes, and default preference. |
| `provideCoAngular` | `@co-company/angular` | `(options?: CoAngularProviderOptions) => EnvironmentProviders` | Convenience bootstrap helper accepting `theme: CoThemeConfig`. |
| `CoThemeConfig` | `@co-company/angular` | `{ readonly storageKey?: string; readonly transitionClass?: string; readonly fallbackClass?: string; readonly defaultPreference?: ThemePreference }` | Defaults: `storageKey: 'co-color-scheme'`, `transitionClass: 'co-theme-transitioning'`, `fallbackClass: 'co-theme-fallback-transition'`, `defaultPreference: 'system'`. |

### Behavior & Accessibility Details

1. **Dynamic icon & accessible label:** When `theme.isDark()` is `true`, the button displays `light_mode` and sets both `aria-label` and `matTooltip` to `switchToLightLabel()`. Otherwise it displays `dark_mode` with `switchToDarkLabel()`.
2. **Origin-aware View Transition:**
   - On pointer clicks, `onToggle` passes `{ x: event.clientX, y: event.clientY }` to `theme.toggle(origin)`.
   - On keyboard activation (where `event.clientX === 0 && event.clientY === 0`), it measures `event.currentTarget.getBoundingClientRect()` and passes the button center `{ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }`.
3. **System preference alignment:** `CoThemeService.toggle()` flips to the opposite effective theme; if the new target matches the OS `prefers-color-scheme`, the stored preference resets to `'system'` and the `localStorage` entry is removed.
4. **Reduced motion:** When `prefers-reduced-motion: reduce` matches, `CoThemeService` skips the circular View Transition and fallback transition class, committing the theme immediately.
5. **Cross-tab synchronization:** `CoThemeService` listens to the browser `storage` event for `storageKey` and updates all open tabs automatically.
6. **DOM updates:** Sets or removes `data-theme="light" | "dark"` on `document.documentElement` and updates `<meta name="color-scheme">` if present.

### CSS Custom Properties & Transition Classes

`CoThemeToggle` does not declare a component-scoped `styles` block. Styling inherits from Angular Material's icon button, `CoColorDirective`, and `@co-company/angular/styles/tokens.css`:

| Class / Property | Defined In | Purpose |
| --- | --- | --- |
| `:root.co-theme-transitioning::view-transition-new(root)` | `tokens.css` | Elevates the new root snapshot (`z-index: 9999`) during the circular View Transition. |
| `:root.co-theme-fallback-transition` | `tokens.css` | Smooth `280ms` color/background/border transition fallback for browsers without `document.startViewTransition`. |
| `--co-bg`, `--co-surface-layer-1`, `--co-text-primary`, `--co-accent` | `tokens.css` | Core runtime tokens using `light-dark()` that update immediately when `data-theme` or `color-scheme` changes. |

---

## Examples

### 1. Quick Start in `CoAppShell` Topbar

```ts
import { Component } from '@angular/core';
import { CoAppShell, CoThemeToggle } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CoAppShell, CoThemeToggle],
  template: `
    <co-app-shell [navItems]="navItems">
      <div coShellTopbarEnd>
        <co-theme-toggle />
      </div>
      <router-outlet />
    </co-app-shell>
  `,
})
export class LayoutComponent {
  readonly navItems = [{ label: 'Dashboard', route: '/dashboard', icon: 'home' }];
}
```

### 2. Localized Labels and Custom Storage Key via `provideCoAngular`

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      theme: {
        storageKey: 'acme-portal-theme',
        defaultPreference: 'system',
        transitionClass: 'co-theme-transitioning',
        fallbackClass: 'co-theme-fallback-transition',
      },
    }),
  ],
};
```

```html
<!-- header.component.html -->
<co-theme-toggle
  switchToLightLabel="Cambiar a tema claro"
  switchToDarkLabel="Cambiar a tema oscuro"
/>
```

### 3. Observing Theme State & Custom `[color]` Styling

```ts
import { Component, effect, inject, signal } from '@angular/core';
import { CoThemeToggle } from '@co-company/angular/components/ui';
import { CoThemeService } from '@co-company/angular/services';

@Component({
  selector: 'app-appearance-bar',
  standalone: true,
  imports: [CoThemeToggle],
  template: `
    <div class="appearance-bar">
      <span>Active theme: {{ theme.effectiveTheme() }}</span>
      <co-theme-toggle color="#0f766e" />
      @if (lastChangedAt(); as ts) {
        <small>Updated {{ ts.toString({ smallestUnit: 'second' }) }}</small>
      }
    </div>
  `,
})
export class AppearanceBarComponent {
  protected readonly theme = inject(CoThemeService);
  readonly lastChangedAt = signal<Temporal.Instant | null>(null);

  constructor() {
    effect(() => {
      // Track reactive theme changes without using legacy Date APIs
      this.theme.effectiveTheme();
      this.lastChangedAt.set(Temporal.Now.instant());
    });
  }
}
```

### 4. SSR and Zoneless Notes

- **SSR-Safe:** `CoThemeService` guards `localStorage`, `window.matchMedia`, `storage` listeners, and `startViewTransition` behind `isPlatformBrowser(PLATFORM_ID)`. During SSR, `effectiveTheme()` safely resolves from `defaultPreference` (default `'system'`, yielding `'light'`).
- **Zoneless Friendly:** Icon selection, tooltip text, and `aria-label` are derived from signals (`theme.isDark()` and `computed()`).
- **Important:** Import `@co-company/angular/styles/tokens.css` globally so `.co-theme-transitioning` and `.co-theme-fallback-transition` rules are active when toggling.
