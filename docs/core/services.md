> **Language:** **English** | [Español](./services.es.md) · [Package README](../../README.md)

# Core Services & Logger Providers

Root-provided, SSR-safe Angular services and DI utilities for theme management, clipboard copying, SEO/JSON-LD metadata, server-to-client runtime configuration transfer, and structured browser logging.

## Import

```ts
import {
  CoThemeService,
  CoClipboardService,
  CoSeoService,
  CoLoggerService,
  createRuntimeConfig,
  provideCoLogger,
  CO_LOGGER_CONFIG,
  CO_LOGGER,
  type RuntimeConfigHandle,
} from '@co-company/angular/services';
```

## Overview & When to Use

Import from `@co-company/angular/services` when you need:

- **`CoThemeService`**: Reactive signal-based light/dark/system theme state with `localStorage` persistence, cross-tab synchronization (`storage` event), `prefers-color-scheme` tracking, View Transitions API circular reveal animation, reduced-motion respect, and automatic `<meta name="color-scheme">` + `data-theme` updates.
- **`CoClipboardService`**: Browser-safe async clipboard copy with hidden `<textarea>` + `document.execCommand('copy')` fallback and optional toast integration via `CO_CLIPBOARD_NOTIFIER`.
- **`CoSeoService`**: Updates document title, meta description, Open Graph tags, Twitter Card tags, `robots`, canonical `<link>`, and `<script type="application/ld+json">` structured data.
- **`createRuntimeConfig()`**: Creates a strongly typed token + `TransferState` key pair so SSR server configuration is safely serialized and hydrated on the browser without duplicate fetches or mismatches.
- **`CoLoggerService` / `provideCoLogger()` / `CO_LOGGER` / `CO_LOGGER_CONFIG`**: Angular DI wrapper around `@co-company/logger/browser` supporting runtime log-level changes, custom transports, silencing, and scoped child loggers.

All services use `@Injectable({ providedIn: 'root' })` and guard browser-only APIs with `isPlatformBrowser` / `isPlatformServer`.

---

## API Reference

### `CoThemeService`

`@Injectable({ providedIn: 'root' })`

#### Injected Tokens

- `DOCUMENT`
- `PLATFORM_ID`
- `ApplicationRef`
- `CO_THEME_CONFIG` (`optional: true`)

#### Configuration Defaults

| Option (`CoThemeConfig`) | Default Value | Description |
| --- | --- | --- |
| `storageKey` | `'co-color-scheme'` | `localStorage` key storing `'light'` or `'dark'`. `'system'` removes the key. |
| `transitionClass` | `'co-theme-transitioning'` | Class added to `document.documentElement` while a View Transition is active. |
| `fallbackClass` | `'co-theme-fallback-transition'` | Class added to `document.documentElement` for `320` ms when `startViewTransition` is unavailable. |
| `defaultPreference` | `'system'` | Initial preference when no valid value is found in `localStorage` (or during SSR). |

#### Signals & Properties

| Name | Type | Description |
| --- | --- | --- |
| `preference` | `Signal<ThemePreference>` | Readonly signal holding the user's explicit preference (`'system'`, `'light'`, or `'dark'`). |
| `effectiveTheme` | `Signal<'light' \| 'dark'>` | Computed resolved theme (`'light'` or `'dark'`), falling back to `prefers-color-scheme: dark` when `preference()` is `'system'`. |
| `isDark` | `Signal<boolean>` | Computed convenience boolean (`effectiveTheme() === 'dark'`). |

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `setPreference` | `(pref: ThemePreference, origin?: ThemeTransitionOrigin, options?: { readonly persist?: boolean }) => void` | Updates preference, persists to `localStorage` unless `options.persist === false`, updates `meta[name="color-scheme"]` and `document.documentElement`'s `data-theme` attribute (removed for `'system'`). Animates the transition when running in the browser, the effective theme changes, and `prefers-reduced-motion: reduce` is not active. |
| `toggle` | `(origin?: ThemeTransitionOrigin) => void` | Toggles between `'light'` and `'dark'`. If the target matches the current system color scheme, sets preference back to `'system'` instead of pinning an explicit override. |

#### Transition & DOM Behavior

- **View Transitions API:** If `document.startViewTransition` exists, expands a `circle(0px at x y)` → `circle(endRadius at x y)` `clipPath` animation on `::view-transition-new(root)` over `480` ms (`cubic-bezier(0.22, 1, 0.36, 1)`), defaulting `(x, y)` to the viewport center when `origin` is omitted. Calls `appRef.tick()` inside the transition callback (wrapped in a `try/catch`). If `startViewTransition` throws, removes `transitionClass` and commits immediately.
- **Fallback transition:** When `startViewTransition` is unavailable, adds `fallbackClass` for `320` ms around `commit()` (clearing any pending timer first).
- **Document updates:** Sets `<meta name="color-scheme" content="light dark | light | dark">` and sets or removes `data-theme` on `document.documentElement`.
- **Browser listeners:** Subscribes to `matchMedia('(prefers-color-scheme: dark)')` `change` events and `window` `storage` events matching `storageKey`.

> **Error handling:** `localStorage` read/write errors (e.g. private mode or blocked storage) are silently caught so the in-memory theme state continues working.

---

### `CoClipboardService`

`@Injectable({ providedIn: 'root' })`

#### Injected Tokens

- `PLATFORM_ID`
- `DOCUMENT`
- `CO_CLIPBOARD_NOTIFIER` (`optional: true`)

#### Methods

| Method | Signature | Default Options | Returns | Description |
| --- | --- | --- | --- | --- |
| `copy` | `(text: string, options?: { readonly successMessage?: string; readonly errorMessage?: string }) => Promise<boolean>` | `successMessage = 'Copied to clipboard'`, `errorMessage = 'Failed to copy to clipboard'` | `Promise<boolean>` | Returns `false` on SSR. In the browser, attempts `navigator.clipboard.writeText(text)`; if unavailable or rejected, falls back to a hidden readonly `<textarea>` and `document.execCommand('copy')`. Calls `notifier.notify(msg, 'success')` on success or `notifier.notify(msg, 'error')` if both methods fail. |

---

### `CoSeoService`

`@Injectable({ providedIn: 'root' })`

#### Injected Tokens

- `Title` (`@angular/platform-browser`)
- `Meta` (`@angular/platform-browser`)
- `DOCUMENT`
- `CO_SEO_CONFIG` (`optional: true`)

#### Configuration Defaults

| Option (`CoSeoConfig`) | Default Value | Description |
| --- | --- | --- |
| `appName` | `'C. O. Company'` | Appended as `` `${data.title} — ${appName}` `` unless `data.title.includes(appName)`. |
| `publicUrl` | `''` | Base URL with trailing slashes stripped. Canonical/`og:url` are only written when both `data.path` and `publicUrl` are non-empty. |
| `jsonLdScriptId` | `'co-json-ld'` | DOM `id` for the `<script type="application/ld+json">` element in `<head>`. |

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `update` | `(data: SeoMetadata) => void` | Updates document title, `meta[name="description"]`, `og:title`, `og:description`, `og:type` (`'website'`), `twitter:card` (`'summary_large_image'`), `twitter:title`, `twitter:description`, and `robots` (`'noindex, nofollow'` when `data.noIndex` is truthy, else `'index, follow'`). Conditionally updates `og:url` and `<link rel="canonical">`. Creates, updates, or removes the JSON-LD script depending on whether `data.jsonLd` is provided. |

---

### `createRuntimeConfig` & `RuntimeConfigHandle<T>`

#### Function

| Function | Signature | Returns | Description |
| --- | --- | --- | --- |
| `createRuntimeConfig` | `<T extends object>(name: string, defaults: T) => RuntimeConfigHandle<T>` | `RuntimeConfigHandle<T>` | Creates an `InjectionToken<T>` (`CO_RUNTIME_CONFIG_${name}`) and a `TransferState` `StateKey<T>` (`co.runtimeConfig.${name}`) for passing server-resolved configuration to the browser during SSR hydration. |

#### Interface: `RuntimeConfigHandle<T extends object>`

| Member | Type / Signature | Description |
| --- | --- | --- |
| `token` | `readonly InjectionToken<T>` | Generated injection token named `CO_RUNTIME_CONFIG_${name}`. |
| `stateKey` | `readonly StateKey<T>` | Generated `TransferState` key named `co.runtimeConfig.${name}`. |
| `defaults` | `readonly T` | Default configuration object shallow-merged under server/injected values. |
| `provideServer` | `(config: T) => Provider` | Returns `{ provide: token, useValue: config }` for server-side bootstrap providers. |
| `injectConfig` | `() => T` | Must run in an injection context. On the server (`isPlatformServer`), merges `{ ...defaults, ...(injected ?? {}) }`, writes it to `TransferState`, and returns it. In the browser, reads from `TransferState` if present (`{ ...defaults, ...transferred }`), otherwise falls back to `{ ...defaults, ...(injected ?? {}) }`. |

---

### Logging: `CO_LOGGER_CONFIG`, `CO_LOGGER`, `provideCoLogger`, `CoLoggerService`

#### DI Tokens (`const`)

| Token | Type | Default / Factory | Description |
| --- | --- | --- | --- |
| `CO_LOGGER_CONFIG` | `InjectionToken<BrowserLoggerConfig>` | Optional (no factory) | Optional configuration object passed to `createBrowserLogger()`. |
| `CO_LOGGER` | `InjectionToken<Logger>` | `providedIn: 'root'` factory | Resolves a shared `Logger` from `@co-company/logger/browser`, defaulting `{ service: 'angular-app', ...(config ?? {}) }`. |

#### Provider Function

| Function | Signature | Default | Returns | Description |
| --- | --- | --- | --- | --- |
| `provideCoLogger` | `(config?: BrowserLoggerConfig) => EnvironmentProviders` | `config = {}` | `EnvironmentProviders` | Registers `CO_LOGGER_CONFIG` and a custom `CO_LOGGER` factory merging `{ service: 'angular-app', ...config }`. |

#### Class: `CoLoggerService`

`@Injectable({ providedIn: 'root' })`

| Member | Signature / Type | Description |
| --- | --- | --- |
| `logger` | `readonly Logger` | Underlying `CO_LOGGER` instance injected from DI. |
| `trace` | `(message: string, meta?: Record<string, unknown>) => void` | Emits a `trace` log entry. |
| `debug` | `(message: string, meta?: Record<string, unknown>) => void` | Emits a `debug` log entry. |
| `info` | `(message: string, meta?: Record<string, unknown>) => void` | Emits an `info` log entry. |
| `warn` | `(message: string, meta?: Record<string, unknown>) => void` | Emits a `warn` log entry. |
| `error` | `(message: string, meta?: Record<string, unknown>) => void` | Emits an `error` log entry. |
| `fatal` | `(message: string, meta?: Record<string, unknown>) => void` | Emits a `fatal` log entry. |
| `setLevel` | `(level: LogLevelWithSilent) => void` | Changes the active log level (or `'silent'`) at runtime. |
| `setTransports` | `(transports: readonly LogTransport[]) => void` | Replaces the active log transport destinations. |
| `silence` | `() => void` | Silences all log output. |
| `child` | `(module: string, extra?: Record<string, unknown>) => Logger` | Returns a child logger scoped with `{ module, ...(extra ?? {}) }`. |

---

## Examples

### 1. Quick Start: Theme Toggle with Circular Reveal & Persistence

Pass click coordinates (`ThemeTransitionOrigin`) to `CoThemeService.toggle()` so the View Transitions API animates outward from the clicked button.

```ts
import { Component, inject } from '@angular/core';
import { CoThemeService } from '@co-company/angular/services';
import type { ThemePreference } from '@co-company/angular';

@Component({
  selector: 'app-theme-switch',
  standalone: true,
  template: `
    <div class="theme-controls">
      <button type="button" (click)="onToggle($event)">
        Active: {{ theme.effectiveTheme() }} ({{ theme.isDark() ? 'dark' : 'light' }})
      </button>
      <button type="button" (click)="previewTemporarily('dark')">
        Preview dark (no persist)
      </button>
      <button type="button" (click)="theme.setPreference('system')">
        Follow system ({{ theme.preference() }})
      </button>
    </div>
  `,
})
export class ThemeSwitchComponent {
  readonly theme = inject(CoThemeService);

  onToggle(event: MouseEvent): void {
    this.theme.toggle({ x: event.clientX, y: event.clientY });
  }

  previewTemporarily(pref: ThemePreference): void {
    this.theme.setPreference(pref, undefined, { persist: false });
  }
}
```

### 2. SSR-to-Browser Runtime Config with `createRuntimeConfig()`

Share configuration across server and browser entry files without leaking secrets or duplicating runtime fetches.

```ts
// runtime-config.ts
import { createRuntimeConfig } from '@co-company/angular/services';

export interface AppRuntimeConfig {
  readonly apiBaseUrl: string;
  readonly releaseTimestamp: string;
  readonly enableTelemetry: boolean;
}

export const appRuntimeConfig = createRuntimeConfig<AppRuntimeConfig>('APP', {
  apiBaseUrl: '/api',
  releaseTimestamp: Temporal.Now.instant().toString(),
  enableTelemetry: false,
});
```

```ts
// app.config.server.ts
import { mergeApplicationConfig, type ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { appRuntimeConfig } from './runtime-config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    appRuntimeConfig.provideServer({
      apiBaseUrl: process.env['PUBLIC_API_URL'] ?? 'https://api.acme.example',
      releaseTimestamp: Temporal.Now.instant().toString(),
      enableTelemetry: true,
    }),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
```

```ts
// api-client.service.ts
import { Injectable } from '@angular/core';
import { appRuntimeConfig } from './runtime-config';

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  // Automatically hydrates server values on the browser via TransferState
  private readonly runtime = appRuntimeConfig.injectConfig();

  get endpoint(): string {
    return this.runtime.apiBaseUrl;
  }
}
```

### 3. Clipboard Copy + SEO Metadata + Child Logger Composition

Combine `CoClipboardService`, `CoSeoService`, and `CoLoggerService` in a feature page with explicit error handling and TC39 `Temporal` timestamps.

```ts
import { Component, inject, OnInit } from '@angular/core';
import {
  CoClipboardService,
  CoLoggerService,
  CoSeoService,
} from '@co-company/angular/services';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  template: `
    <button type="button" (click)="shareReportLink()">Copy share link</button>
  `,
})
export class ReportDetailComponent implements OnInit {
  private readonly seo = inject(CoSeoService);
  private readonly clipboard = inject(CoClipboardService);
  private readonly log = inject(CoLoggerService).child('ReportDetailComponent', {
    feature: 'reports',
  });

  readonly reportUrl = 'https://ops.acme.example/reports/q4-summary';

  ngOnInit(): void {
    const publishedAt = Temporal.Now.zonedDateTimeISO('UTC').toString();

    this.seo.update({
      title: 'Q4 Summary Report',
      description: 'Operational metrics and SLA compliance summary for Q4.',
      path: '/reports/q4-summary',
      noIndex: false,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Report',
        name: 'Q4 Summary Report',
        datePublished: publishedAt,
      },
    });

    this.log.info('Updated report SEO metadata', { publishedAt });
  }

  async shareReportLink(): Promise<void> {
    const copied = await this.clipboard.copy(this.reportUrl, {
      successMessage: 'Report link copied!',
      errorMessage: 'Could not copy report link. Please copy it manually.',
    });

    if (!copied) {
      this.log.warn('Clipboard copy failed or unavailable', { url: this.reportUrl });
    }
  }
}
```

### 4. Configuring `provideCoLogger()` for Development vs. Production

```ts
// app.config.ts
import { type ApplicationConfig } from '@angular/core';
import { provideCoLogger } from '@co-company/angular/services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoLogger({
      service: 'acme-web-portal',
      level: 'info',
    }),
  ],
};
```

To silence logs dynamically (e.g. during tests or consent opt-out), inject `CoLoggerService` and call `loggerService.silence()` or `loggerService.setLevel('error')`.

---

## SSR & Zoneless Notes

- **Theme flicker prevention:** During SSR, `CoThemeService` defaults to `config.defaultPreference ?? 'system'` and skips `window` / `localStorage` listeners. In the browser, it immediately syncs `data-theme` and `meta[name="color-scheme"]`.
- **Zoneless change detection:** All `CoThemeService` state is exposed via Angular Signals (`preference`, `effectiveTheme`, `isDark`), so templates update automatically without `zone.js`.
- **Clipboard on SSR:** `CoClipboardService.copy()` checks `isPlatformBrowser()` and resolves immediately to `false` on the server without throwing or invoking `CO_CLIPBOARD_NOTIFIER`.
- **TransferState lifecycle:** Call `runtimeConfigHandle.injectConfig()` inside an Angular injection context (field initializer, constructor, or `runInInjectionContext`).
