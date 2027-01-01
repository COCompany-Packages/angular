> **Language:** **English** | [Español](./tokens-and-providers.es.md) · [Package README](../../README.md)

# Tokens, Providers, Color Utilities & Shared Types

Root entry point of `@co-company/angular` containing dependency-injection tokens, the `provideCoAngular()` bootstrap helper, SSR-safe per-component color utilities, and all shared TypeScript interfaces and union types used across the library.

## Import

```ts
import {
  // Provider helper, presets & DI tokens
  provideCoAngular,
  CO_LABELS_EN,
  CO_LABELS_ES,
  CO_THEME_CONFIG,
  CO_SEO_CONFIG,
  CO_FORM_ERROR_MESSAGES,
  CO_TABLE_PREFERENCES,
  CO_CLIPBOARD_NOTIFIER,
  CO_IMAGE_CONFIG,
  CO_TOAST_CONFIG,
  CO_LOCALE_CONFIG,
  CO_LABELS_CONFIG,
  CO_BRAND_CONFIG,
  CO_ICON_CONFIG,
  CO_TABLE_CONFIG,
  CO_UPLOAD_CONFIG,
  CO_CHARTS_CONFIG,
  CO_COLOR_PICKER_CONFIG,
  CO_MEDIA_CONFIG,
  // Color utilities
  CO_MANAGED_COLOR_VARS,
  isValidCssColor,
  normalizeCssColor,
  computeContrastColor,
  buildComponentColorVars,
  applyColorVarsToElement,
  propagateColorToOverlay,
  // Token/provider config interfaces
  type CoAngularProviderOptions,
  type CoThemeConfig,
  type CoSeoConfig,
  type CoTablePreferencesAdapter,
  type CoClipboardNotifier,
  type CoImageConfig,
  type CoLocaleConfig,
  type CoLabelsConfig,
  type CoBrandConfig,
  type CoIconConfig,
  type CoTableConfig,
  type CoUploadConfig,
  type CoChartsConfig,
  type CoColorPickerConfig,
  type CoMediaConfig,
  // Shared types & interfaces (UI, SEO, Toast, Modals, Forms, Tables, App Shell)
  type IconFontSet,
  type MaterialIcon,
  type BadgeVariant,
  type StatePanelMode,
  type CoBrandLogoVariant,
  type ThemePreference,
  type ThemeTransitionOrigin,
  type BreadcrumbItem,
  type SeoMetadata,
  type ToastVariant,
  type ToastAppearance,
  type ToastPosition,
  type CoToastConfig,
  type ToastAction,
  type SimpleToastData,
  type DetailedToastData,
  type ToastServiceDetail,
  type UploadableFileType,
  type UploadFileModalData,
  type ConfirmModalData,
  type DocumentViewerModalData,
  type HTMLInputTypeAttributeText,
  type ErrorMessagesFunction,
  type ErrorMessages,
  type SelectOptionsData,
  type TemporalRangeValue,
  type DateRangeText,
  type PickerTypes,
  type ColumnTableCell,
  type ComponentTable,
  type ColumnTableComponent,
  type ColumnTable,
  type ActionTable,
  type ServerSideConfig,
  type TableConfig,
  type AppShellNavItem,
} from '@co-company/angular';
```

> **Tree-shaking note:** Import components, forms, media players, services, directives, pipes, guards, and interceptors from their dedicated secondary entry points (e.g. `@co-company/angular/services`, `@co-company/angular/directives`) rather than expecting them in the root entry point.

## Overview & When to Use

Use `@co-company/angular` when you need to:

- **Configure library behavior globally at bootstrap** via `provideCoAngular(...)` or individual `InjectionToken` overrides (theme persistence, SEO defaults, global form validation messages, table page-size storage, and clipboard toast notifications).
- **Validate, normalize, and apply per-component accent colors** (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) in an SSR-safe manner, including accessible foreground contrast computation and CDK overlay propagation.
- **Share strongly typed contracts** across components, services, forms (TC39 `Temporal`-native), data tables, modals, toasts, and app-shell navigation.

Because this entry point contains only tokens, pure functions, and types, it has zero DOM assumptions at import time and is safe for Angular SSR and zoneless applications.

---

## API Reference

### DI Tokens (`const`)

| Token | Type | Default / Optional | Purpose |
| --- | --- | --- | --- |
| `CO_THEME_CONFIG` | `InjectionToken<CoThemeConfig>` | Optional (no factory) | Configures `CoThemeService` storage key, transition CSS classes, and default preference. |
| `CO_SEO_CONFIG` | `InjectionToken<CoSeoConfig>` | Optional (no factory) | Configures `CoSeoService` app name, public base URL for canonical links, and JSON-LD script element ID. |
| `CO_FORM_ERROR_MESSAGES` | `InjectionToken<ErrorMessages>` | Optional (no factory) | Overrides or extends default form validation messages globally across `CoFormControlBase` and `CoBooleanControlBase` controls. |
| `CO_TABLE_PREFERENCES` | `InjectionToken<CoTablePreferencesAdapter>` | Optional (no factory) | Persists and restores table page size preferences via a user-supplied adapter. |
| `CO_CLIPBOARD_NOTIFIER` | `InjectionToken<CoClipboardNotifier>` | Optional (no factory) | Receives `'success'` or `'error'` notifications from `CoClipboardService.copy()`. |
| `CO_IMAGE_CONFIG` | `InjectionToken<CoImageConfig>` | Optional (no factory) | Configures global defaults for `CoImage` (`fallbackSrc`, `fallbackText`, `aspectRatio`, `objectFit`, `optimized`, `loading`, `timeoutMs`, `protected`, `downloadAriaLabel`). Local component inputs always take precedence. |
| `CO_TOAST_CONFIG` | `InjectionToken<CoToastConfig>` | Optional (no factory) | Configures default toast appearance, position, durations, and labels (shared with `provideCoToast()`). |
| `CO_LOCALE_CONFIG` | `InjectionToken<CoLocaleConfig>` | Optional (no factory) | Configures default `locale`, `timeZone`, and `bytesDecimals` for `coDateTime` and `coBytes` pipes. |
| `CO_LABELS_CONFIG` | `InjectionToken<CoLabelsConfig>` | Optional (no factory) | Centralizes UI/i18n labels across components. Ready-to-use presets: `CO_LABELS_EN` and `CO_LABELS_ES`. |
| `CO_BRAND_CONFIG` | `InjectionToken<CoBrandConfig>` | Optional (no factory) | Configures default `brandName`, `logoUrl`, `isotypeUrl`, `logoAlt`, `prefix`, and `description` for `CoBrandBadge`. |
| `CO_ICON_CONFIG` | `InjectionToken<CoIconConfig>` | Optional (no factory) | Configures default `fontSet` and `defaultSize` for `CoIcon`. |
| `CO_TABLE_CONFIG` | `InjectionToken<CoTableConfig>` | Optional (no factory) | Configures default `defaultPageSize`, `pageSizeOptions`, `messageNoData`, `actionsAriaLabel`, `filterStorage`, and `filterColumns` for `CoTable` and `CoTableFilter`. |
| `CO_UPLOAD_CONFIG` | `InjectionToken<CoUploadConfig>` | Optional (no factory) | Configures default `maxSizeMb`, `allowPreview`, and `maxFiles` for `CoUploadFile` and `CoUploadFileModal`. |
| `CO_CHARTS_CONFIG` | `InjectionToken<CoChartsConfig>` | Optional (no factory) | Configures default `colors`, `legend`, `tooltip`, `maxPoints`, `loadingMessage`, and `emptyMessage` for all `co-*` chart components. |
| `CO_COLOR_PICKER_CONFIG` | `InjectionToken<CoColorPickerConfig>` | Optional (no factory) | Configures default `presets`, `variant`, `showHex`, `showPresets`, and `showEyedropper` for `CoColorPicker`. |
| `CO_MEDIA_CONFIG` | `InjectionToken<CoMediaConfig>` | Optional (no factory) | Configures global media `adapters`, `labels`, `playbackRates`, `liveOptions`, `livePosition`, `liveColor`, `posterUrl`, `controlsList`, `disablePictureInPicture`, and `disableRemotePlayback` for video/audio players. |

### Provider Function

| Function | Signature | Default | Returns | Description |
| --- | --- | --- | --- | --- |
| `provideCoAngular` | `(options?: CoAngularProviderOptions) => EnvironmentProviders` | `options = {}` | `EnvironmentProviders` | Convenience helper that registers each provided field of `CoAngularProviderOptions` (`theme`, `seo`, `formErrorMessages`, `tablePreferences`, `clipboardNotifier`, `image`) with `makeEnvironmentProviders`. Only truthy keys are added to the providers array. |

### Token & Provider Interfaces

#### `CoAngularProviderOptions`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `theme` | `readonly CoThemeConfig` | No | Provided via `CO_THEME_CONFIG`. |
| `image` | `readonly CoImageConfig` | No | Provided via `CO_IMAGE_CONFIG` (`fallbackSrc`, `fallbackText`, `aspectRatio`, `objectFit`, `optimized`, `loading`, `timeoutMs`, `protected`, `downloadAriaLabel`). |
| `toast` | `readonly CoToastConfig` | No | Provided via `CO_TOAST_CONFIG`. |
| `locale` | `readonly CoLocaleConfig` | No | Provided via `CO_LOCALE_CONFIG` (`locale`, `timeZone`, `bytesDecimals`). |
| `labels` | `readonly CoLabelsConfig` | No | Provided via `CO_LABELS_CONFIG` (supports `CO_LABELS_EN` and `CO_LABELS_ES` presets). |
| `brand` | `readonly CoBrandConfig` | No | Provided via `CO_BRAND_CONFIG`. |
| `icon` | `readonly CoIconConfig` | No | Provided via `CO_ICON_CONFIG`. |
| `table` | `readonly CoTableConfig` | No | Provided via `CO_TABLE_CONFIG`. |
| `upload` | `readonly CoUploadConfig` | No | Provided via `CO_UPLOAD_CONFIG`. |
| `charts` | `readonly CoChartsConfig` | No | Provided via `CO_CHARTS_CONFIG`. |
| `colorPicker` | `readonly CoColorPickerConfig` | No | Provided via `CO_COLOR_PICKER_CONFIG`. |
| `media` | `readonly CoMediaConfig` | No | Provided via `CO_MEDIA_CONFIG`. |
| `seo` | `readonly CoSeoConfig` | No | Provided via `CO_SEO_CONFIG`. |
| `formErrorMessages` | `readonly ErrorMessages` | No | Provided via `CO_FORM_ERROR_MESSAGES`. |
| `tablePreferences` | `readonly CoTablePreferencesAdapter` | No | Provided via `CO_TABLE_PREFERENCES`. |
| `clipboardNotifier` | `readonly CoClipboardNotifier` | No | Provided via `CO_CLIPBOARD_NOTIFIER`. |

#### `CoThemeConfig`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `storageKey` | `string` | No | `localStorage` key used by `CoThemeService` (service default: `'co-color-scheme'`). |
| `transitionClass` | `string` | No | Root class applied during View Transitions API theme switch (service default: `'co-theme-transitioning'`). |
| `fallbackClass` | `string` | No | Root class applied when View Transitions API is unavailable (service default: `'co-theme-fallback-transition'`). |
| `defaultPreference` | `ThemePreference` | No | Fallback preference when no stored value exists (service default: `'system'`). |

#### `CoSeoConfig`

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `appName` | `string` | Yes | Application name appended to page titles (service default when token omitted: `'C. O. Company'`). |
| `publicUrl` | `string` | No | Base origin used to build canonical and `og:url` links. Trailing slashes are stripped by `CoSeoService`. |
| `jsonLdScriptId` | `string` | No | DOM `id` for the `<script type="application/ld+json">` tag (service default: `'co-json-ld'`). |

#### `CoTablePreferencesAdapter`

| Method | Signature | Description |
| --- | --- | --- |
| `getPageSize` | `() => number \| undefined` | Returns the persisted page size, or `undefined` if none is stored. |
| `setPageSize` | `(size: number) => void` | Persists the selected page size. |

#### `CoClipboardNotifier`

| Method | Signature | Description |
| --- | --- | --- |
| `notify` | `(message: string, variant: ToastVariant) => void` | Called by `CoClipboardService` after copy succeeds (`'success'`) or fails (`'error'`). |

---

### Color Utilities

#### Constant: `CO_MANAGED_COLOR_VARS`

- **Type:** `readonly string[]`
- **Count:** `68` CSS custom properties (`26` `--co-*` library tokens + `42` `--mat-*` Angular Material M3 system & component tokens for Angular Material `>= 22`).
- **Semantic safety:** Error tokens (`--co-status-error`, `--mat-sys-error`) are intentionally excluded so invalid/error states always keep their semantic error color.

| Group | Managed CSS Custom Properties |
| --- | --- |
| Library core & accents (`--co-*`, 6) | `--co-accent`, `--co-accent-hover`, `--co-accent-subtle`, `--co-accent-contrast`, `--co-color-primary`, `--co-focus-ring` |
| Library component tokens (`--co-*`, 20) | `--co-btn-accent`, `--co-form-accent`, `--co-slider-accent`, `--co-progress-fill`, `--co-progress-buffer`, `--co-tabs-active-text`, `--co-tabs-active-bg`, `--co-tabs-indicator`, `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-stepper-accent`, `--co-cmd-accent`, `--co-search-border-focus`, `--co-list-marker-color`, `--co-bt-active-text`, `--co-player-accent`, `--co-player-accent-contrast`, `--co-chart-color-1`, `--co-chart-color-2` |
| Material M3 system tokens (`--mat-sys-*`, 4) | `--mat-sys-primary`, `--mat-sys-on-primary`, `--mat-sys-primary-container`, `--mat-sys-on-primary-container` |
| Material form-field & select (8) | `--mat-form-field-filled-focus-active-indicator-color`, `--mat-form-field-filled-focus-label-text-color`, `--mat-form-field-filled-caret-color`, `--mat-form-field-outlined-focus-outline-color`, `--mat-form-field-outlined-focus-label-text-color`, `--mat-form-field-outlined-caret-color`, `--mat-form-field-focus-select-arrow-color`, `--mat-select-focused-arrow-color` |
| Material checkbox (7) | `--mat-checkbox-selected-icon-color`, `--mat-checkbox-selected-hover-icon-color`, `--mat-checkbox-selected-focus-icon-color`, `--mat-checkbox-selected-checkmark-color`, `--mat-checkbox-selected-focus-state-layer-color`, `--mat-checkbox-selected-hover-state-layer-color`, `--mat-checkbox-selected-pressed-state-layer-color` |
| Material radio (5) | `--mat-radio-selected-icon-color`, `--mat-radio-selected-hover-icon-color`, `--mat-radio-selected-focus-icon-color`, `--mat-radio-selected-pressed-icon-color`, `--mat-radio-checked-ripple-color` |
| Material slide-toggle (12) | `--mat-slide-toggle-selected-track-color`, `--mat-slide-toggle-selected-hover-track-color`, `--mat-slide-toggle-selected-focus-track-color`, `--mat-slide-toggle-selected-pressed-track-color`, `--mat-slide-toggle-selected-handle-color`, `--mat-slide-toggle-selected-hover-handle-color`, `--mat-slide-toggle-selected-focus-handle-color`, `--mat-slide-toggle-selected-pressed-handle-color`, `--mat-slide-toggle-selected-icon-color`, `--mat-slide-toggle-selected-hover-state-layer-color`, `--mat-slide-toggle-selected-focus-state-layer-color`, `--mat-slide-toggle-selected-pressed-state-layer-color` |
| Material option, datepicker & ripple (6) | `--mat-option-selected-state-label-text-color`, `--mat-datepicker-calendar-date-selected-state-background-color`, `--mat-datepicker-calendar-date-selected-state-text-color`, `--mat-datepicker-calendar-date-in-range-state-background-color`, `--mat-datepicker-calendar-date-today-outline-color`, `--mat-ripple-color` |

#### Color Utility Functions

| Function | Signature | Returns | Behavior & Notes |
| --- | --- | --- | --- |
| `isValidCssColor` | `(raw: string \| null \| undefined) => boolean` | `boolean` | SSR-safe validator accepting `hex` (3/4/6/8 digits), `rgb`/`rgba`, `hsl`/`hsla`, and `oklch` (modern and legacy separators). Rejects empty values, `;`, `{`, `}`, `<`, `>`, and `url(`. When `CSS.supports` is available, performs a final `CSS.supports('color', trimmed)` check. |
| `normalizeCssColor` | `(raw: string \| null \| undefined) => string \| null` | `string \| null` | Returns `raw.trim()` if `isValidCssColor(raw)` is `true`; otherwise returns `null`. |
| `computeContrastColor` | `(color: string) => '#1d1d1b' \| '#f6f6f6'` | `'#1d1d1b' \| '#f6f6f6'` | For `hex`, `rgb`/`rgba`, and `hsl`/`hsla`, computes sRGB relative luminance and returns `'#1d1d1b'` if `> 0.34`, else `'#f6f6f6'`. For `oklch`, returns `'#1d1d1b'` if lightness `>= 0.64`, else `'#f6f6f6'`. Falls back to `'#f6f6f6'` if unrecognized. |
| `buildComponentColorVars` | `(rawColor: string \| null \| undefined) => Readonly<Record<string, string>>` | `Readonly<Record<string, string>>` | Returns `{}` for empty/invalid colors (allowing fallback to the global theme). For valid colors, builds all 68 tokens using `color-mix()` and `light-dark()` derived values (see table below). |
| `applyColorVarsToElement` | `(el: HTMLElement \| null \| undefined, rawColor: string \| null \| undefined) => boolean` | `boolean` | SSR-safe no-op returning `false` when `el` or `el.style` is unavailable. When color is empty/invalid, removes every property in `CO_MANAGED_COLOR_VARS`, removes `data-co-color`, and returns `false`. Otherwise sets all 68 properties, sets `data-co-color` to the normalized accent, and returns `true`. |
| `propagateColorToOverlay` | `(doc: Document \| null \| undefined, panelClass: string, rawColor: string \| null \| undefined) => void` | `void` | Queries `doc.querySelector<HTMLElement>(\`.${panelClass}\`)` and delegates to `applyColorVarsToElement(target, rawColor)`. Used for CDK overlay panes (`MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`, `MatDialog`). Safe no-op if `doc`, `panelClass`, or matching element is missing. |

Derived values produced by `buildComponentColorVars(rawColor)`:

| Derived Token Variable | Formula |
| --- | --- |
| `contrast` | `computeContrastColor(c)` (`'#1d1d1b'` or `'#f6f6f6'`) |
| `hover` | `color-mix(in srgb, ${c} 85%, light-dark(#000000, #ffffff))` |
| `subtle` | `color-mix(in srgb, ${c} 16%, transparent)` |
| `buffer` | `color-mix(in srgb, ${c} 28%, transparent)` |
| `chart2` | `color-mix(in srgb, ${c} 62%, light-dark(#ffffff, #e2e8f0))` |
| `--co-focus-ring` | `0 0 0 2px ${c}` |

---

### Shared Union Types (`type`)

| Type | Definition | Notes |
| --- | --- | --- |
| `IconFontSet` | `'material-icons' \| 'material-icons-outlined' \| 'material-icons-round' \| 'material-icons-sharp' \| 'material-icons-two-tone' \| (string & {})` | Material icon font families with open string autocomplete. |
| `MaterialIcon` | Curated union of 53 Material icon names (`'add'`, `'arrow_back'`, `'arrow_forward'`, `'calendar_today'`, `'check'`, `'check_circle'`, `'chevron_left'`, `'chevron_right'`, `'close'`, `'closed_caption'`, `'cloud_upload'`, `'content_copy'`, `'dark_mode'`, `'delete'`, `'description'`, `'download'`, `'edit'`, `'error'`, `'error_outline'`, `'expand_less'`, `'expand_more'`, `'filter_list'`, `'forward_10'`, `'fullscreen'`, `'fullscreen_exit'`, `'graphic_eq'`, `'home'`, `'inbox'`, `'info'`, `'light_mode'`, `'live_tv'`, `'menu'`, `'more_vert'`, `'open_in_new'`, `'pause'`, `'play_arrow'`, `'radio'`, `'refresh'`, `'replay_10'`, `'search'`, `'settings'`, `'speed'`, `'stop'`, `'subtitles'`, `'tune'`, `'upload_file'`, `'visibility'`, `'visibility_off'`, `'volume_down'`, `'volume_mute'`, `'volume_off'`, `'volume_up'`, `'warning'`) plus `(string & {})` | Autocomplete-friendly icon name type. |
| `BadgeVariant` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'` | Visual variants for status badges. |
| `StatePanelMode` | `'loading' \| 'empty' \| 'error'` | Display mode for state panels. |
| `CoBrandLogoVariant` | `'horizontal' \| 'lockup' \| 'isotype'` | Brand logo layout variants. |
| `ThemePreference` | `'system' \| 'light' \| 'dark'` | User-selected theme preference. |
| `ToastVariant` | `'info' \| 'success' \| 'warning' \| 'error'` | Semantic toast severity. |
| `ToastAppearance` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` | Visual toast style. |
| `UploadableFileType` | Large union of MIME types, wildcards (`'*/*'`, `'image/*'`, `'audio/*'`, `'video/*'`, `'text/*'`, `'font/*'`), and extensions across PDF/publishing, Office, spreadsheets, presentations, images, design/graphics, audio, video, streaming/subtitles, archives/packages, plain text/docs, structured data/config, source code, databases/backups, security/certificates, email/calendar, fonts, CAD/3D, and executables/binaries, plus `(string & {})`. | Used in `UploadFileModalData.accept`. |
| `HTMLInputTypeAttributeText` | `'text' \| 'email' \| 'password' \| 'number' \| 'tel' \| 'url'` | Allowed HTML input types for text inputs. |
| `ErrorMessagesFunction` | `(errors: ValidationErrors) => string` | Dynamic formatter for Angular `ValidationErrors`. |
| `ErrorMessages` | `Record<string, string \| ErrorMessagesFunction>` | Map of validator error keys to static strings or formatter functions. |
| `PickerTypes` | `'date:single' \| 'date:range' \| 'time'` | Picker mode selector for Temporal date/time controls. |
| `ColumnTable<T>` | `{ [K in keyof T]?: ColumnTableCell<T> \| ColumnTableComponent<T> } & { [computedKey: string]: ColumnTableCell<T> \| ColumnTableComponent<T> \| undefined }` | Maps model keys or computed column keys to cell/component column definitions. |

---

### Shared Interfaces (`interface`)

#### Theme, Navigation & SEO

| Interface | Properties |
| --- | --- |
| `ThemeTransitionOrigin` | `readonly x: number`, `readonly y: number` |
| `BreadcrumbItem` | `readonly label: string`, `readonly path?: string` |
| `SeoMetadata` | `readonly title: string`, `readonly description: string`, `readonly path?: string`, `readonly noIndex?: boolean`, `readonly jsonLd?: Record<string, unknown>` |
| `AppShellNavItem` | `readonly id?: string` (defaults to `route` or `label`), `readonly label: string`, `readonly isSection?: boolean`, `readonly route?: string`, `readonly fragment?: string`, `readonly queryParams?: Readonly<Record<string, string \| number \| boolean>>`, `readonly icon?: MaterialIcon` (ignored when `isSection` is `true`), `readonly exact?: boolean`, `readonly badge?: string \| number \| null`, `readonly children?: readonly AppShellNavItem[]`, `readonly expanded?: boolean` |

#### Toast System

| Interface | Properties |
| --- | --- |
| `ToastPosition` | `readonly horizontal: MatSnackBarHorizontalPosition`, `readonly vertical: MatSnackBarVerticalPosition` |
| `CoToastConfig` | `readonly appearance?: ToastAppearance`, `readonly position?: ToastPosition`, `readonly durationMs?: number` (default: `5000`), `readonly detailedDurationMs?: number` (default: `6000`), `readonly closeAriaLabel?: string`, `readonly sourcePrefix?: string` (default: `'Source:'`) |
| `ToastAction` | `readonly label: string`, `readonly callback: () => void` |
| `SimpleToastData` | `readonly message: string`, `readonly variant: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly closeAriaLabel?: string` |
| `DetailedToastData` | `readonly title: string`, `readonly message: string`, `readonly source?: string`, `readonly variant: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly expandable: boolean`, `readonly actions?: readonly ToastAction[]`, `readonly closeAriaLabel?: string`, `readonly sourcePrefix?: string` |
| `ToastServiceDetail` | `readonly title: string`, `readonly message: string`, `readonly source?: string`, `readonly variant?: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly position?: ToastPosition`, `readonly expandable?: boolean`, `readonly actions?: readonly ToastAction[]`, `readonly persistent?: boolean` |

#### Modals

| Interface | Properties |
| --- | --- |
| `UploadFileModalData` | `readonly title?: string`, `readonly accept: readonly UploadableFileType[]`, `readonly maxSizeMb?: number`, `readonly multiple?: boolean`, `readonly maxFiles?: number \| null`, `readonly allowPreview?: boolean`, `readonly color?: string \| null` |
| `ConfirmModalData` | `readonly title: string`, `readonly message: string`, `readonly confirmText?: string`, `readonly cancelText?: string`, `readonly destructive?: boolean`, `readonly color?: string \| null` |
| `DocumentViewerModalData` | `readonly title: string`, `readonly filename: string`, `readonly mimeType?: string \| null`, `readonly blob?: Blob`, `readonly loadBlob?: () => Promise<Blob>`, `readonly color?: string \| null` |

#### Forms (Temporal-native)

| Interface | Properties |
| --- | --- |
| `SelectOptionsData<T = string \| number>` | `readonly value: T`, `readonly label: string` |
| `TemporalRangeValue` | `readonly start: Temporal.PlainDateTime \| null`, `readonly end: Temporal.PlainDateTime \| null` |
| `DateRangeText` | `readonly start: string`, `readonly end: string` |

#### Data Tables

| Interface | Properties |
| --- | --- |
| `ColumnTableCell<T>` | `readonly header: string`, `readonly cell: (element: T) => string \| number` |
| `ComponentTable<T>` | `readonly type: Type<unknown>`, `readonly inputs: (element: T) => Record<string, unknown>` |
| `ColumnTableComponent<T>` | `readonly header: string`, `readonly component: ComponentTable<T>` |
| `ActionTable<T>` | `readonly name: string \| ((element: T) => string)`, `readonly icon: MaterialIcon \| ((element: T) => MaterialIcon)`, `readonly action: (element: T) => void`, `readonly disabled?: (element: T) => boolean`, `readonly hidden?: (element: T) => boolean` |
| `ServerSideConfig` | `readonly totalItems: number`, `readonly pageIndex?: number`, `readonly loading?: boolean` |
| `TableConfig<T extends object = Record<string, unknown>>` | `readonly data: readonly T[]`, `readonly sizeOptions?: readonly number[]`, `readonly pageSize?: number`, `readonly columns?: ColumnTable<T>`, `readonly actions?: readonly ActionTable<T>[]`, `readonly messageNoData?: string`, `readonly messageLoading?: string`, `readonly actionsAriaLabel?: string`, `readonly selectAllAriaLabel?: string`, `readonly selectRowAriaLabel?: string`, `readonly footer?: (ComponentTable<readonly T[]> & { readonly clearBg?: boolean }) \| string`, `readonly stickyLastRow?: boolean`, `readonly tableLayout?: boolean`, `readonly trackBy?: (index: number, item: T) => unknown`, `readonly server?: ServerSideConfig`, `readonly sortedServer?: boolean`, `readonly ariaLabel?: string`, `readonly rowClickable?: boolean`, `readonly visibleRows?: number`, `readonly tableMaxHeight?: number`, `readonly selectable?: boolean` |

---

## Examples

### 1. Quick Start: Bootstrap Configuration with `provideCoAngular()`

Configure theme persistence, SEO defaults, global form error messages, table page-size persistence, and clipboard toast notifications in `app.config.ts`.

```ts
// app.config.ts
import { type ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  provideCoAngular,
  type CoTablePreferencesAdapter,
  type ToastVariant,
} from '@co-company/angular';
import { routes } from './app.routes';

const localTablePreferences: CoTablePreferencesAdapter = {
  getPageSize(): number | undefined {
    if (typeof localStorage === 'undefined') return undefined;
    const raw = localStorage.getItem('acme.table.pageSize');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  },
  setPageSize(size: number): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem('acme.table.pageSize', String(size));
  },
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideCoAngular({
      theme: {
        storageKey: 'acme-theme',
        defaultPreference: 'system',
        transitionClass: 'acme-theme-wipe',
        fallbackClass: 'acme-theme-fade',
      },
      seo: {
        appName: 'Acme Operations',
        publicUrl: 'https://ops.acme.example/',
        jsonLdScriptId: 'acme-json-ld',
      },
      formErrorMessages: {
        required: 'Please complete this field.',
        email: 'Enter a valid corporate email address.',
        minlength: (errs) => `Enter at least ${errs['requiredLength']} characters.`,
        pattern: 'Value does not match the expected format.',
      },
      tablePreferences: localTablePreferences,
      clipboardNotifier: {
        notify(message: string, variant: ToastVariant) {
          console.info(`[clipboard:${variant}] ${message}`);
        },
      },
    }),
  ],
};
```

### 2. Custom Color Validation, Contrast & Overlay Propagation

Safely validate untrusted brand colors (e.g. from tenant configuration), compute readable foreground contrast, apply all 68 tokens to a host element, and mirror them into a CDK overlay pane.

```ts
import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, inject, input } from '@angular/core';
import {
  applyColorVarsToElement,
  buildComponentColorVars,
  computeContrastColor,
  isValidCssColor,
  normalizeCssColor,
  propagateColorToOverlay,
} from '@co-company/angular';

@Component({
  selector: 'app-tenant-banner',
  standalone: true,
  template: `
    <section class="banner">
      <button type="button" (click)="applyTenantColor(brandColor())">
        Apply tenant accent
      </button>
      <button type="button" (click)="resetAccent()">
        Reset to global theme
      </button>
    </section>
  `,
})
export class TenantBannerComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);

  readonly brandColor = input<string>('oklch(0.68 0.19 250)');

  applyTenantColor(rawInput: string): void {
    // Reject unsafe payloads such as "red; background: url(javascript:...)"
    if (!isValidCssColor(rawInput)) {
      console.warn('Rejected invalid CSS color:', rawInput);
      applyColorVarsToElement(this.host.nativeElement, null);
      return;
    }

    const normalized = normalizeCssColor(rawInput)!;
    const foreground = computeContrastColor(normalized);
    const vars = buildComponentColorVars(normalized);

    console.debug(`Applying ${Object.keys(vars).length} vars (contrast: ${foreground})`);

    // Updates host element and sets data-co-color="<normalized>"
    applyColorVarsToElement(this.host.nativeElement, normalized);

    // Mirror onto an open Material overlay panel if present
    propagateColorToOverlay(this.doc, 'tenant-select-panel', normalized);
  }

  resetAccent(): void {
    // Clears all CO_MANAGED_COLOR_VARS and removes data-co-color
    applyColorVarsToElement(this.host.nativeElement, undefined);
    propagateColorToOverlay(this.doc, 'tenant-select-panel', null);
  }
}
```

### 3. Temporal-Native Form, Table & Navigation Contracts

Use the shared interfaces across feature modules to guarantee consistent typing with TC39 `Temporal` values (never legacy `Date`).

```ts
// invoices.models.ts
import type {
  AppShellNavItem,
  TableConfig,
  TemporalRangeValue,
} from '@co-company/angular';

export interface InvoiceRow {
  readonly id: string;
  readonly customer: string;
  readonly issuedAt: Temporal.PlainDateTime;
  readonly amountCents: number;
}

export const defaultInvoiceWindow: TemporalRangeValue = {
  start: Temporal.Now.plainDateTimeISO().subtract({ days: 30 }),
  end: Temporal.Now.plainDateTimeISO(),
};

export function createInvoiceTableConfig(rows: readonly InvoiceRow[]): TableConfig<InvoiceRow> {
  return {
    data: rows,
    pageSize: 25,
    sizeOptions: [10, 25, 50],
    selectable: true,
    ariaLabel: 'Invoices table',
    trackBy: (_index, item) => item.id,
    columns: {
      id: { header: 'Invoice #', cell: (row) => row.id },
      customer: { header: 'Customer', cell: (row) => row.customer },
      issuedAt: {
        header: 'Issued',
        cell: (row) => row.issuedAt.toPlainDate().toString(),
      },
      amountCents: {
        header: 'Amount (USD)',
        cell: (row) => `$${(row.amountCents / 100).toFixed(2)}`,
      },
    },
    actions: [
      {
        name: 'Copy ID',
        icon: 'content_copy',
        action: (row) => console.info('Copy invoice', row.id),
      },
    ],
  };
}

export const operationsNav: readonly AppShellNavItem[] = [
  { label: 'Billing', isSection: true },
  {
    id: 'invoices',
    label: 'Invoices',
    route: '/billing/invoices',
    icon: 'description',
    badge: 4,
    queryParams: { window: 'last-30d' },
  },
];
```

### 4. Overriding Individual DI Tokens per Route (Composition)

For micro-frontends or lazy-loaded routes that need distinct `CO_FORM_ERROR_MESSAGES` or `CO_SEO_CONFIG` without replacing the root `provideCoAngular()` setup, provide individual tokens directly on a route.

```ts
import type { Routes } from '@angular/router';
import { CO_FORM_ERROR_MESSAGES, CO_SEO_CONFIG } from '@co-company/angular';

export const billingRoutes: Routes = [
  {
    path: 'billing',
    providers: [
      {
        provide: CO_SEO_CONFIG,
        useValue: {
          appName: 'Acme Billing',
          publicUrl: 'https://billing.acme.example',
        },
      },
      {
        provide: CO_FORM_ERROR_MESSAGES,
        useValue: {
          required: 'Required for invoice compliance.',
          min: (errs) => `Minimum billable amount is ${errs['min']}.`,
        },
      },
    ],
    loadComponent: () =>
      import('./billing-shell.component').then((m) => m.BillingShellComponent),
  },
];
```

---

## SSR, Zoneless & Theming Notes

- **SSR safety:** `isValidCssColor()` guards `typeof CSS !== 'undefined' && typeof CSS.supports === 'function'`. `applyColorVarsToElement()` and `propagateColorToOverlay()` safely no-op when DOM nodes or `style` are unavailable on the server.
- **Light / dark mode:** `buildComponentColorVars()` uses CSS `light-dark()` inside `color-mix()` so hover and secondary chart colors automatically adapt when the document switches between light and dark themes.
- **Semantic errors preserved:** `CO_MANAGED_COLOR_VARS` intentionally excludes `--co-status-error` and `--mat-sys-error` so custom brand colors never mask validation or error states.
