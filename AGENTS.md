# AGENTS.md — `@co-company/angular`

Authoritative machine-readable guide for AI coding agents consuming or maintaining **`@co-company/angular`**, the standalone Angular component, form, media, chart, and utility library by **C. O. Company**.

---

## 1. Package Identity & Hard Constraints

- **Package:** `@co-company/angular` (Angular Package Format — partial compilation mode, `"sideEffects": false`).
- **Angular version:** `@angular/* >= 22.0.0 < 24.0.0` (Standalone components, Angular Signals, `OnPush`, zoneless-compatible, Signal Forms `[formField]` + Reactive Forms + Template-driven Forms).
- **Runtime:** `Node.js >= 26.0.0`.
- **Package manager:** **Yarn** in C. O. Company consumer apps (`yarn add ...`). Never mix lockfiles.
- **TC39 Temporal API ONLY — ZERO legacy `Date`:**
  - Never use `new Date()`, `Date.now()`, `Date.parse()`, `Date.UTC()`, `instanceof Date`, `NativeDateAdapter`, `.toISOString()`, `.getTime()`, or `: Date`.
  - Always use `Temporal.Instant`, `Temporal.PlainDate`, `Temporal.PlainDateTime`, `Temporal.ZonedDateTime`, `Temporal.Duration`, and `provideTemporalDateAdapter()` / `TemporalDateAdapter`.
  - For browsers without native Temporal (native in Chrome/Edge 144+, Firefox 139+, Safari 27.3+), load a Temporal polyfill in `main.ts` before `bootstrapApplication`:
    ```ts
    if (!('Temporal' in globalThis)) {
      await import('temporal-polyfill/global');
    }
    ```
- **Zero direct `console.*` calls:** Always log via `CO_LOGGER` or `CoLoggerService` from `@co-company/angular/services` (backed by `@co-company/logger/browser`).
- **Selector policy:** Every component uses `co-[name]` and every attribute directive uses `[coDirective]`. Zero `co-company-*` selectors exist.
- **Peer dependencies:**
  - **Required:** `@angular/cdk`, `@angular/common`, `@angular/core`, `@angular/forms`, `@angular/material`, `@angular/platform-browser`, `@angular/router` (`>=22.0.0 <24.0.0`), `rxjs` (`^7.8.0`), `@co-company/logger`, `@co-company/utils`.
  - **Optional:** `@co-company/http`, `hls.js` (`>=1.5.0`), `shaka-player` (`>=4.10.0`), `mpegts.js` (`>=1.7.0`).

---

## 2. Installation & Bootstrap Setup

### Install

```bash
yarn add @co-company/angular @co-company/utils @co-company/logger
```

Install optional media peers only when needed:

```bash
yarn add hls.js            # for createHlsJsAdapter()
yarn add shaka-player      # for createShakaAdapter() (MPEG-DASH / Multi-DRM)
yarn add mpegts.js         # for createMpegTsAdapter() (MPEG-TS / FLV)
yarn add @co-company/http  # optional HTTP client integration
```

### Application Config (`app.config.ts`)

`provideCoAngular(options?)` registers only the DI tokens you specify (all 18 options are optional; tree-shaking is preserved). Strict precedence: **local component input > `provideCoAngular(...)` / DI token > built-in default**.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideCoAngular, CO_LABELS_EN } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';
import { provideCoLogger } from '@co-company/angular/services';
import {
  createApiHeadersInterceptor,
  createUnauthorizedInterceptor,
} from '@co-company/angular/interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        createApiHeadersInterceptor({ apiPrefix: '/api', csrfCookieName: 'XSRF-TOKEN' }),
        createUnauthorizedInterceptor({ loginRoute: '/auth/login' }),
      ]),
    ),
    provideCoAngular({
      theme: { defaultPreference: 'system', storageKey: 'my-app-theme' },
      seo: { appName: 'My App', publicUrl: 'https://app.example.com' },
      locale: { locale: 'en-US', timeZone: 'UTC', bytesDecimals: 1 },
      labels: CO_LABELS_EN, // or CO_LABELS_ES, or partial overrides
      brand: { brandName: 'My App', logoUrl: '/assets/logo.svg', isotypeUrl: '/assets/icon.svg' },
      icon: { fontSet: 'material-icons-outlined', defaultSize: '1.125rem' },
      toast: {
        appearance: 'accent-left',
        position: { horizontal: 'end', vertical: 'top' },
        durationMs: 5000,
        detailedDurationMs: 6000,
      },
      modal: {
        defaultSize: 'auto',
        padding: 'normal',
        position: 'center',
        scrollable: 'auto',
        overflow: 'y',
        hideScrollbar: 'none',
        backdropBlur: true,
        closable: true,
        maxHeight: '92dvh',
      },
      appShell: {
        collapseButtonPosition: 'topbar',
        expandOnHover: false,
        hoverExpandMode: 'overlay',
        navOverflow: 'y',
        contentOverflow: 'y',
        navHideScrollbar: 'none',
        contentHideScrollbar: 'none',
        stickyTopbar: true,
        persistNavState: true,
      },
      image: { aspectRatio: 'auto', objectFit: 'cover', optimized: true, loading: 'lazy' },
      table: { defaultPageSize: 10, pageSizeOptions: [10, 25, 50], filterStorage: 'session', filterColumns: 'auto' },
      upload: { maxSizeMb: 10, allowPreview: true, maxFiles: null },
      charts: { tooltip: true, maxPoints: 240, legend: { visible: true, position: 'bottom' } },
      colorPicker: { variant: 'pill', showHex: true, showPresets: true, showEyedropper: true },
      media: { playbackRates: [0.75, 1, 1.25, 1.5, 2], livePosition: 'top-right' },
      // Also supported: formErrorMessages, tablePreferences, clipboardNotifier
    }),
    provideCoLogger({ service: 'my-angular-app', level: 'info' }),
    provideTemporalDateAdapter(),
  ],
};
```

### Global Styles (`styles.css` or `styles.scss`)

Import `@co-company/angular/styles/tokens.css` once globally. It provides all `--co-*` semantic and component tokens, Angular Material 3 (`--mat-sys-*`) synchronization, theme View Transitions, modal/toast overlay resets, and unified sleek arrow-free scrollbars.

```css
/* styles.css */
@import '@co-company/angular/styles/tokens.css';

:root {
  --co-accent: light-dark(#1652cc, #5b93ff);
  --co-radius-lg: 10px;
}
```

Optional SCSS helpers (`@co-company/angular/styles/theming` → `styles/_theming.scss`):

```scss
@use '@co-company/angular/styles/theming' as co;

:root {
  @include co.theme((
    radius-md: 6px,
    scrollbar-size: 6px,
  ));
  @include co.adaptive-theme((
    accent: (#1652cc, #5b93ff),
  ));
}
@include co.dark-theme((
  surface-layer-1: #252522,
));
```

---

## 3. Complete Entry Points & Exports Reference (21 APF Entry Points + Styles)

Always import from the narrowest secondary entry point to preserve tree-shaking.

> **Universal `[color]` input:** Almost every component attaches `CoColorDirective` via `hostDirectives` (marked `(+color)` below), allowing per-instance runtime accent color override (`hex`, `rgb`, `hsl`, `oklch`) with automatic contrast calculation and CDK overlay propagation.

### 3.1 `@co-company/angular` (Root — Tokens, Providers, Color Utils, Shared Types)

- **Provider:** `provideCoAngular(options?: CoAngularProviderOptions)`
- **Label Presets:** `CO_LABELS_EN`, `CO_LABELS_ES`
- **DI Tokens:**
  `CO_THEME_CONFIG`, `CO_SEO_CONFIG`, `CO_FORM_ERROR_MESSAGES`, `CO_TABLE_PREFERENCES`, `CO_CLIPBOARD_NOTIFIER`, `CO_IMAGE_CONFIG`, `CO_TOAST_CONFIG`, `CO_LOCALE_CONFIG`, `CO_LABELS_CONFIG`, `CO_BRAND_CONFIG`, `CO_ICON_CONFIG`, `CO_TABLE_CONFIG`, `CO_UPLOAD_CONFIG`, `CO_CHARTS_CONFIG`, `CO_COLOR_PICKER_CONFIG`, `CO_MEDIA_CONFIG`, `CO_MODAL_CONFIG`, `CO_APP_SHELL_CONFIG`.
- **Color Utilities:** `CO_MANAGED_COLOR_VARS`, `isValidCssColor`, `normalizeCssColor`, `computeContrastColor`, `buildComponentColorVars`, `applyColorVarsToElement`, `propagateColorToOverlay`.
- **Key Types:** `AppShellNavItem`, `CoAppShellConfig`, `CoModalGlobalConfig`, `CoModalSize`, `CoModalPadding`, `CoModalPosition`, `CoModalScrollable`, `CoOverflowMode`, `CoHideScrollbarMode`, `ConfirmModalData`, `AlertModalData`, `PromptModalData`, `UploadFileModalData`, `DocumentViewerModalData`, `TableConfig`, `ColumnTable`, `ActionTable`, `ServerSideConfig`, `CoToastConfig`, `ToastVariant`, `ToastAppearance`, `ToastPosition`, `ToastServiceDetail`, `ThemePreference`, `ThemeTransitionOrigin`, `BreadcrumbItem`, `SeoMetadata`, `MaterialIcon`, `IconFontSet`, `BadgeVariant`, `StatePanelMode`, `CoBrandLogoVariant`, `UploadableFileType`, `SelectOptionsData`, `TemporalRangeValue`, `DateRangeText`, `PickerTypes`, `ErrorMessages`, `HTMLInputTypeAttributeText`.

### 3.2 `@co-company/angular/components/ui`

| Export | Selector | Key Inputs (`*` = required) / `[(model)]` | Outputs / Slots |
| --- | --- | --- | --- |
| `CoAppShell` (+color) | `co-app-shell` | `navItems`, `collapsed`, `collapsible`, `collapseButtonPosition` (`'topbar' \| 'sidebar'`), `expandOnHover`, `hoverExpandMode` (`'overlay' \| 'push'`), `hoverDelayMs`, `hideFooterWhenCollapsed`, `navOverflow`, `contentOverflow`, `navHideScrollbar`, `contentHideScrollbar`, `showTopbar`, `stickyTopbar`, `accordionNav`, `persistNavState`, `navStorageKey`, `autoRestoreLastRoute`, label/icon overrides | Outputs: `collapsedChange`, `activeRouteChange`. Slots: `[coShellBrand]`, `[coShellSidebarFooter]`, `[coShellSidebarFooterCollapsed]`, `[coShellTopbarStart]`, `[coShellTopbarEnd]`, default `<main>` content |
| `CoCard` (+color) | `co-card` | `elevated`, `flush` | Slots: `[coCardHeader]`, default body, `[coCardFooter]` |
| `CoPageHeader` (+color) | `co-page-header` | `name*`, `subtitle`, `routes`, `rootPath`, `rootLabel`, `navAriaLabel` | Default slot (right-aligned actions) |
| `CoStatePanel` (+color) | `co-state-panel` | `mode*` (`'loading' \| 'empty' \| 'error'`), `title`, `description`, `icon`, `actionLabel`, `loadingLabel`, `emptyLabel`, `errorLabel` | Output: `action` |
| `CoLoadingScreen` (+color) | `co-loading-screen` | `label`, `diameter` | — |
| `CoThemeToggle` (+color) | `co-theme-toggle` | `switchToLightLabel`, `switchToDarkLabel` | Toggles `CoThemeService` from click origin |
| `CoBrandBadge` (+color) | `co-brand-badge` | `brandName`, `logoUrl`, `isotypeUrl`, `logoAlt`, `useCustomSlot`, `prefix`, `variant` (`'horizontal' \| 'lockup' \| 'isotype'`), `showDescription`, `description`, `compact` | Slot: `[coBrandLogo]` |
| `CoIcon` | `co-icon` | `icon*`, `color`, `size`, `fontSet`, `ariaLabel` | — |
| `CoFileIcon` | `co-file-icon` | `filename`, `mimeType`, `size`, `ariaLabel` | Helpers: `CO_FILE_ACCEPT_PRESETS`, `resolveFileTypeInfo()` |
| `CoBadge` (+color) | `co-badge` | `text*`, `variant` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'`), `shape` (`'pill' \| 'rounded' \| 'square'`), `size` (`'sm' \| 'md'`), `bordered`, `monospace`, `interactive`, `icon`, `pulse` | — |
| `CoButton` (+color) | `co-button` | `variant` (`'solid' \| 'outline' \| 'soft' \| 'ghost' \| 'danger'`), `size` (`'sm' \| 'md' \| 'lg'`), `type`, `icon`, `iconPosition`, `iconOnly`, `loading`, `disabled`, `fullWidth`, `shape` (`'default' \| 'rounded' \| 'pill' \| 'circle'`), `rounded`, `ariaLabel`, `badge`, `badgeVariant`, `badgeColor`, `badgeShape`, `badgeBordered`, `shortcut` | Output: `clicked` |
| `CoButtonToggle` (+color) | `co-button-toggle` | `options`, `multiple`, `allowDeselect`, `label`, `pressedLabel`, `icon`, `pressedIcon`, `variant` (`'segmented' \| 'outline'`), `size`, `fullWidth`, `disabled`, `ariaLabel`, `[(value)]`, `[(values)]`, `[(pressed)]` | Implements `ControlValueAccessor` |
| `CoButtonGroup` (+color) | `co-button-group` | `orientation` (`'horizontal' \| 'vertical'`), `attached`, `fullWidth`, `ariaLabel` | Default slot |
| `CoAlert` (+color) | `co-alert` | `variant` (`'info' \| 'success' \| 'warning' \| 'error' \| 'neutral' \| 'accent'`), `mode` (`'simple' \| 'detailed'`), `title`, `message`, `details`, `icon`, `actionLabel`, `secondaryActionLabel`, `dismissible`, `[(dismissed)]` | Outputs: `actionClick`, `secondaryActionClick`, `closed` |
| `CoAvatar` (+color) | `co-avatar` | `name`, `src`, `size` (`'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`), `presence` (`'online' \| 'away' \| 'busy' \| 'offline' \| null`), `ariaLabel` | — |
| `CoAvatarGroup` (+color) | `co-avatar-group` | `items`, `max`, `size`, `ariaLabel` | — |
| `CoSkeleton` (+color) | `co-skeleton` | `variant` (`'text' \| 'circle' \| 'rect' \| 'card' \| 'table-row'`), `lines`, `width`, `height`, `animated`, `ariaLabel` | — |
| `CoDrawer` (+color) | `co-drawer` | `[(open)]`, `title`, `subtitle`, `position` (`'right' \| 'left'`), `width`, `closeOnBackdrop`, `closeOnEscape`, `closeAriaLabel` | Output: `closed`. Slots: `[coDrawerHeader]`, default body, `[coDrawerFooter]` |
| `CoSearchInput` (+color) | `co-search-input` | `[(value)]`, `placeholder`, `ariaLabel`, `clearAriaLabel`, `debounceMs`, `loading`, `disabled`, `shortcutHint`, `focusKey` | Outputs: `searchChange`, `submitted` |
| `CoCopyButton` (+color) | `co-copy-button` | `value*`, `displayText`, `variant` (`'button' \| 'field'`), `label`, `copiedLabel`, `showLabel`, `feedbackDurationMs`, `notifyMessage` | Output: `copiedChange` |
| `CoChipFilter` (+color) | `co-chip-filter` | `options`, `multiple`, `showClear`, `clearLabel`, `ariaLabel`, `[(selected)]` | Output: `selectionChange` |
| `CoTabs` (+color) | `co-tabs` | `tabs`, `variant` (`'underline' \| 'pill'`), `ariaLabel`, `[(activeTabId)]` | Output: `tabChange` |
| `CoAccordion` (+color) | `co-accordion` | `items`, `multiple`, `[(expandedIds)]` | Output: `expandedChange` |
| `CoStepper` (+color) | `co-stepper` | `steps`, `orientation` (`'horizontal' \| 'vertical'`), `linear`, `showNavigation`, `backLabel`, `nextLabel`, `finishLabel`, `optionalLabel`, `ariaLabel`, `[(activeStepIndex)]` | Outputs: `stepChange`, `finished` |
| `CoCommandPalette` (+color) | `co-command-palette` | `commands`, `placeholder`, `emptyMessage`, `ariaLabel`, `enableGlobalShortcut`, `[(open)]` | Output: `commandSelect` |
| `CoColorPicker` (+color) | `co-color-picker` | Extends `CoFormControlBase<string>`. `variant` (`'pill' \| 'field'`), `size`, `shape`, `presets`, `showHex`, `showPresets`, `showEyedropper`, `hint`, `ariaLabel` | Also re-exported from `/forms` |
| `CoSlider` (+color) | `co-slider` | Extends `CoFormControlBase<number>`. `min`, `max`, `step`, `unit`, `showValue`, `size`, `layout` (`'stacked' \| 'inline'`), `trackWidth`, `hint`, `ariaLabel` | Also re-exported from `/forms` |
| `CoProgressBar` (+color) | `co-progress-bar` | `value`, `max`, `bufferValue`, `mode` (`'determinate' \| 'indeterminate' \| 'buffer'`), `variant` (`'primary' \| 'info' \| 'success' \| 'warning' \| 'error'`), `size`, `label`, `valueLabel`, `showValue`, `striped`, `animated`, `ariaLabel` | Also re-exported from `/forms` |
| `CoMenu` (+color) | `co-menu` | `items*`, `triggerIcon`, `triggerLabel`, `triggerVariant` (`'icon' \| 'outline' \| 'ghost' \| 'solid'`), `size`, `triggerAriaLabel`, `align` (`'start' \| 'end'`), `position` (`'below' \| 'above'`), `minWidth`, `disabled`, `closeOnSelect` | Outputs: `itemSelect`, `openedChange` |
| `CoMenuPanel` (+color) | `co-menu-panel` | `items*`, `ariaLabel`, `preserveFocus`, `submenuFlipLeft` | Outputs: `itemSelect`, `requestClose` |
| `CoList` (+color) | `co-list` | `items*`, `marker`, `icon`, `markerColor`, `start`, `variant` (`'plain' \| 'divided' \| 'bordered' \| 'card'`), `density` (`'compact' \| 'comfortable' \| 'relaxed'`), `interactive`, `ariaLabel` | Output: `itemClick` |
| `CoUploadFile` (+color) | `co-upload-file` | `accept*`, `maxSizeMb`, `multiple`, `maxFiles`, `showConfirmButton`, `dropzoneLabel`, `confirmLabel`, `acceptLabel`, `allowPreview`, `previewLabel`, `uploadStates`, `successLabel`, `failedLabel`, `uploadingLabel` | Outputs: `filesConfirmed`, `filesChange`, `filePreview`, `uploadResult`. Helper: `getUploadFileKey(file)` |

### 3.3 `@co-company/angular/components/modals`

- **Services & Providers:**
  - `CoModalService`:
    - Signals: `openCount`, `hasOpenModals`.
    - `open<TComponent, TData, TResult>(component, config?: CoModalConfig): CoModalRef<TResult, TComponent>`
    - `openTemplate<TData, TResult>(template, config?: CoModalConfig): CoModalRef<TResult, null>`
    - `confirm(data: ConfirmModalData): Promise<boolean>`
    - `alert(data: AlertModalData): Promise<void>`
    - `prompt(data: PromptModalData): Promise<string | null>`
    - `upload(data?: UploadFileModalData): Promise<File[] | undefined>`
    - `viewDocument(data: DocumentViewerModalData): CoModalRef<void, CoDocumentViewer>`
    - `closeAll(): void`
  - `provideCoModal(config: CoModalGlobalConfig)`
  - `CoConfirmDialogService` (`confirm(data)`) — backwards-compatible wrapper over `CoModalService.confirm()`.
  - `CoDocumentViewerService` (`open(data)`, `download(blob, filename)`).
- **Modal Handle & Tokens:**
  - `CoModalRef<TResult, TComponent>`: `componentInstance`, `title`, `subtitle`, `busy`, `afterClosed$`, `afterClosed(): Promise<TResult | undefined>`, `close(result?, { force? })`, `setBusy(bool)`, `updateTitle(title, subtitle?)`, `updateSize(sizeOrWidth, height?)`.
  - `CO_MODAL_DATA`, `CO_MODAL_REF`, `CO_MODAL_SIZE_WIDTHS`.
- **Components:**
  - `CoModalShell` (`co-modal-shell`, +color): Inputs `title`, `subtitle`, `icon`, `showCloseButton`, `customHeader`, `padding` (`'none' \| 'compact' \| 'normal'`), `scrollable` (`'auto' \| 'never'`), `overflow` (`'none' \| 'x' \| 'y' \| 'both' \| 'auto'`), `hideScrollbar` (`'none' \| 'x' \| 'y' \| 'both'`), `busy`, `closeAriaLabel`. Output: `closed`. Slots: `[coModalHeader]`, default body, `[coModalFooter]`.
  - `CoModalHost` (`co-modal-host`) — internal dynamic host mounted by `CoModalService`.
  - `CoConfirmModal` (`co-confirm-modal`, +color), `CoAlertModal` (`co-alert-modal`, +color), `CoPromptModal` (`co-prompt-modal`, +color), `CoUploadFileModal` (`co-upload-file-modal`, +color).
  - `CoDocumentViewer` (`co-document-viewer`, +color): previews PDF, images (with zoom/pan/wheel/double-click), DOCX, XLSX (multi-sheet), CSV, plain text/code, video (`co-video-player`), and audio (`co-audio-player`) from a `Blob` or async `loadBlob: () => Promise<Blob>`.

### 3.4 `@co-company/angular/forms`

All value controls extend `CoFormControlBase<T>` and boolean controls (`CoToggle`, `CoCheckbox`) extend `CoBooleanControlBase`, giving every control **5 unified binding modes**:
1. `[control]="myFormControl"`
2. `formControlName="field"` / `[formControl]="myFormControl"`
3. `[(ngModel)]="val"`
4. Standalone `[(value)]` (or `[(checked)]`)
5. Angular 22 Signal Forms `[formField]="myForm.field"`

> **Rule:** Never combine two binding modes (e.g. `[control]` + `formControlName`) on the same element; dev mode throws an explicit conflict error.

- **Shared Base Inputs (all form controls):** `label`, `name`, `control`, `[(value)]` (or `[(checked)]`), `disabled`, `readonly`, `required`, `invalid`, `touched`, `errors`, `errorMessages`, `color`. Output: `touch`.
- **Temporal Adapter:** `TemporalDateAdapter`, `provideTemporalDateAdapter(formats?)`, `TEMPORAL_DATE_FORMATS`.
- **Helpers:** `createControlErrorSignal(controlSignal, customMessagesSignal)`, `DEFAULT_FORM_ERROR_MESSAGES`, `CoFormControlBase`, `CoBooleanControlBase`.
- **Components:**
  - `CoInput` (`co-input`, +color): `fieldName`, `placeHolder`, `type` (`'text' \| 'email' \| 'password' \| 'number' \| 'tel' \| 'url'`), `autocomplete`, `enterkeyhint`, `hint`, `submitOnEnter`, `min`, `max`, `maxLength`.
  - `CoTextarea` (`co-textarea`, +color): `placeHolder`, `rows`, `maxRows`, `autoResize`, `maxLength`, `hint`.
  - `CoSelect<T>` (`co-select`, +color): `options*`, `isMultiple`, `hint`. Output: `selectionChange`.
  - `CoAutocomplete<T>` (`co-autocomplete`, +color): `options`, `placeHolder`, `prefixIcon`, `clearable`, `allowFreeText`, `loading`, `hint`, `noResultsLabel`, `clearAriaLabel`, `filterFn`. Outputs: `searchChange`, `optionSelect`.
  - `CoDatePicker` (`co-date-picker`, +color): `type` (`'date:single' \| 'date:range' \| 'time'`), `namesRange`, `interval`, `hint`, `icon`, `disablePast`, `disableFuture`. Value is `Temporal.PlainDateTime | TemporalRangeValue | null`.
  - `CoInputChips` (`co-input-chips`, +color): `placeHolder`, `hint`, `allowDuplicates`, `maxItems`, `separatorKeys`.
  - `CoToggle` (`co-toggle`, +color): `labelPosition` (`'before' \| 'after'`). Output: `toggleChange`.
  - `CoCheckbox` (`co-checkbox`, +color): boolean checkbox.
  - `CoCheckboxGroup<T>` (`co-checkbox-group`, +color): `options*`, `variant` (`'standard' \| 'cards'`), `orientation` (`'vertical' \| 'horizontal'`), `showSelectAll`, `selectAllLabel`, `maxSelected`, `hint`. Output: `selectionChange`.
  - `CoRadioGroup<T>` (`co-radio-group`, +color): `options*`, `variant` (`'standard' \| 'cards'`), `orientation` (`'vertical' \| 'horizontal'`), `hint`.
  - Re-exported from `/components/ui`: `CoColorPicker`, `CoSlider`, `CoProgressBar`.

### 3.5 `@co-company/angular/components/table`

- `CoTable<T>` (`co-table`, +color): Inputs `config*` (`TableConfig<T>`), `displayedColumns`. Outputs: `rowClick`, `pageChange`, `sortChange`, `selectionChange`. Supports client/server pagination, sorting, multi-select (`selectable`), dynamic cell components (`ComponentTable<T>`), row menus (`actions`), and `CO_TABLE_PREFERENCES`.
- `CoTableFilter<T>` (`co-table-filter`, +color): Inputs `controls*` (`ModalFilterControl[]`: `'input' | 'select' | 'checkbox' | 'date'`), `currentValues`, `title`, `label`, `columns` (`'auto' | 1 | 2`), `clearLabel`, `cancelLabel`, `applyLabel`, `showActiveCount`, `storageKey`, `storage` (`'session' | 'local'`), `emitOnRestore`. Output: `filterChange`. Methods: `open()`, `reset(emit?)`. Signals: `values`, `activeCount`.
- `CoModalFilter` (`co-modal-filter`, +color): Modal opened by `CoTableFilter`.
- Cell helper components: `CoTableButton` (`co-table-button`, input `data*`), `CoTableToggle` (`co-table-toggle`, input `data*`), `CoConditionalTableCell` (`co-conditional-table-cell`, input `data*`), `CoParallelCell` (`co-parallel-cell`, inputs `label`, `element`, `initComponent`, `lastComponent`).

### 3.6 `@co-company/angular/components/toast`

- `CoToastService`:
  - `simple(message, variant?, position?, durationMs?, appearance?, options?)`
  - `detailed(config: ToastServiceDetail)` (supports `title`, `message`, `source`, `variant`, `appearance`, `position`, `expandable`, `actions` up to 5, `persistent`, `tokens`, `panelClass`).
- `provideCoToast(config: CoToastConfig)` / `CO_TOAST_CONFIG`.
- Components: `CoSimpleToast` (`co-simple-toast`, +color), `CoDetailedToast` (`co-detailed-toast`, +color).
- Appearances: `'accent-left' | 'soft' | 'minimal' | 'solid'`.

### 3.7 `@co-company/angular/components/charts`

All 11 chart components are standalone, `OnPush`, Signal-driven, responsive SVG/HTML, light/dark-aware, and support `(+color)` + `CO_CHARTS_CONFIG`:
- `CoLineChart` (`co-line-chart`): `series`, `maxPoints` (LTTB downsampling), `showPoints`, `xAxis`, `yAxis`, `colors`, `tooltip`, `legend`, `title`, `subtitle`, `loading`, `empty`, `error`. Native `Temporal.Instant` / `Temporal.PlainDate` X-axis.
- `CoAreaChart` (`co-area-chart`): same + `stacked`.
- `CoBarChart` (`co-bar-chart`): `series`, `stacked`, `xAxis`, `yAxis`, `colors`, `tooltip`, `legend`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoPieChart` (`co-pie-chart`): `series`, `donut`, `innerRadiusRatio`, `centerLabel`, `centerValue`, `colors`, `tooltip`, `legend`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoHeatmapChart` (`co-heatmap-chart`): `cells`, `baseColor`, `tooltip`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoHistogramChart` (`co-histogram-chart`): `values`, `binCount`, `tooltip`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoScatterChart` (`co-scatter-chart`): `series`, `xAxis`, `yAxis`, `colors`, `tooltip`, `legend`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoGaugeChart` (`co-gauge-chart`): `value`, `min`, `max`, `unit`, `thresholds`, `title`, `subtitle`, `loading`, `empty`, `error`.
- `CoSparkline` (`co-sparkline`): `data`, `width`, `height`, `fill`, `showEndDot`, `ariaLabel`.
- `CoKpiCard` (`co-kpi-card`): `label*`, `value`, `subtitle`, `delta`, `trend` (`'up' | 'down' | 'neutral'`), `sparklineData`, `sparklineColor`, `loading`, `error`.
- `CoDataTable` (`co-data-table`): lightweight analytics table (`rows`, `columns`, `searchable`, `searchPlaceholder`, `pageSize`, `title`, `subtitle`, `loading`, `empty`, `error`).
- `CoChartFrame` (`co-chart-frame`) + utilities `downsampleLTTB`, `DEFAULT_CO_CHART_COLORS`, `resolveChartColor`, `formatChartXValue`, `toNumericX`, `computeNumericTicks`.

### 3.8 `@co-company/angular/components/video`, `.../components/audio`, & `.../media`

- **`@co-company/angular/media`:**
  - `MediaPlaybackCore`, `detectPlaybackModeAndCapabilities`, `createIdleCapabilities`.
  - Format registry & YouTube helpers: `SUPPORTED_MEDIA_FORMATS`, `detectMediaFormat`, `getBrowserPlayability`, `describeMediaError`, `parseYouTubeUrl`, `buildYouTubeEmbedUrl`.
  - Protocol adapters: `NativeHtml5Adapter` (MP4/WebM/MKV/MOV/OGG/MP3/AAC/WAV/FLAC/Opus/Icecast/Safari HLS/Blob), `WebRtcWhepAdapter` (zero-dep WHEP live), `createHlsJsAdapter`, `createShakaAdapter` (MPEG-DASH & Multi-DRM), `createMpegTsAdapter` (MPEG-TS & FLV).
  - Separates `PlaybackMode` (`'vod' | 'live' | 'live-dvr'`), `PlaybackState`, and `PlaybackCapabilities`.
- **`@co-company/angular/components/video`:**
  - `CoVideoPlayerComponent` (`co-video-player`, +color): Inputs `source`, `sources` (fallback chain), `mode` (`'auto' | 'vod' | 'live' | 'live-dvr'`), `title`, `showTitle`, `livePosition` (`'top-right' | 'top-left' | 'bottom-controls'`), `liveColor`, `posterUrl`, `autoplay`, `showControls`, `fullViewport`, `volume`, `muted`, `disablePictureInPicture`, `disableRemotePlayback`, `controlsList`, `blurred`, `showDisabledPause`, `reconnectKey`, `labels`, `liveOptions`, `adapters`, `playbackRates`, playlist controls. Outputs: `mediaEvent`, `stateChange`, `modeChange`, `capabilitiesChange`, `playbackError`, `protocolChange`, `streamDropped`, `autoMuted`, `playingChange`, `shuffleToggle`, `previousClick`, `nextClick`, `repeatCycle`, `queueToggle`. Automatically embeds privacy-enhanced YouTube iframe (`youtube-nocookie.com`) when a YouTube URL is passed. Slot: `[coPlayerOverlay]`.
  - `CoVideoPlaylistComponent` (`co-video-playlist`, +color): Multi-item video/live playlist with `[(items)]`, `[(activeItemId)]`, `[(repeatMode)]`, `[(shuffleActive)]`, `[(queueLayout)]`, `[(queueOpen)]`, `liveConnectivityCheck`, add/file-upload/reorder/remove controls. Outputs: `itemChange`, `orderChange`, `filesAdded`, `liveSkipped`.
- **`@co-company/angular/components/audio`:**
  - `CoAudioPlayerComponent` (`co-audio-player`, +color): Card & docked bottom-bar layouts (`[(layout)]`, `[(docked)]`), interactive decoded PCM waveform / live wave (`waveform`, `waveformBars`), built-in queue (`playlistMode`, `[(playlist)]`, `[(activeTrackId)]`, `[(playlistOpen)]`), `source`, `sources`, `mode`, `title`, `subtitle`, `artworkUrl`, `liveColor`, `adapters`, `liveOptions`, `playbackRates`, `labels`. Outputs: `mediaEvent`, `stateChange`, `modeChange`, `capabilitiesChange`, `playbackError`, `protocolChange`, `streamDropped`, `playingChange`, `previousTrack`, `nextTrack`, `shuffleChange`, `repeatModeChange`, `trackChange`, `playlistOrderChange`, `filesAdded`. Slots: `[coPlayerHeader]`, `[coPlayerArtwork]`, `[coPlayerMeta]`, `[coPlayerActions]`.

### 3.9 `@co-company/angular/components/image` & `.../components/media-card`

- **`@co-company/angular/components/image`:**
  - `CoImage` (`co-image`, +color): Zero-CLS image with `NgOptimizedImage` (when `aspectRatio !== 'auto'` and URL is non-`data:`/non-`blob:`), progressive fallback (`src` → `fallbackSrc` → `fallbackText`), `timeoutMs`, `objectFit`, `objectPosition`, `priority`, `downloadable` + `downloadFilename`, and opt-in browser deterrence (`protected`, `blockContextMenu`, `blockDrag`, `blockSelection`, `blockLongPress`). Note: `protected` takes strict precedence over `downloadable`. Outputs: `stageChange`, `loadFailed`, `downloadRequested`.
  - `provideCoImage(config)`, `CO_IMAGE_CONFIG`, `IMAGE_ASPECT_RATIOS`.
- **`@co-company/angular/components/media-card`:**
  - `CoMediaCard` (`co-media-card`, +color): `variant` (`'full' | 'media' | 'overlay' | 'horizontal'`), `elevated`, `loading`, `overlayPosition`, `mediaPosition`, `actionsAlign`, avatar/title/subtitle/description/image inputs, typed `actions`. Outputs: `actionClick`, `imageStageChange`, `imageError`, `imageDownload`.
  - Slot directives: `CoMediaCardAvatar` (`[coMediaCardAvatar]`), `CoMediaCardHeader` (`[coMediaCardHeader]`), `CoMediaCardMedia` (`[coMediaCardMedia]`), `CoMediaCardContent` (`[coMediaCardContent]`), `CoMediaCardActions` (`[coMediaCardActions]`).

### 3.10 `@co-company/angular/components/commands` & `.../components/context-menu`

- **`@co-company/angular/components/commands`:**
  - `provideCommands(commands, config?)`, `CO_COMMANDS_INITIAL`, `CO_COMMANDS_CONFIG`.
  - `CoCommandService`: `register(cmd, opts?)`, `registerMany(cmds, opts?)`, `unregister(id)`, `execute(id, triggeredBy?)`, `cancelOperation(id)`, `openPalette(opts?)`, `togglePalette(opts?)`, `formatShortcut(sc)`, `isMac()`, `isEnabled(cmd)`, `isRunning(id)`. Signals: `commands`, `activeOperationIds`, `conflicts`. Supports `modal`, `navigate`, `cancel`, and `callback` actions, cross-platform `mod` (`Cmd`/`Ctrl`), modal-scope precedence, and browser-reserved shortcut rejection.
  - `CoCommandTrigger` (`co-command-trigger`, +color) and `CoCommandPaletteDialog` (`co-command-palette-dialog`, +color).
  - Shortcut utilities: `parseShortcut`, `matchesKeyboardEvent`, `formatShortcutForOs`, `isReservedBrowserShortcut`, `isEditableEventTarget`, `detectMacPlatform`, `BROWSER_RESERVED_SHORTCUTS`.
- **`@co-company/angular/components/context-menu`:**
  - `provideContextMenu(config?, persistentItems?)`, `CO_CONTEXT_MENU_CONFIG`, `CO_CONTEXT_MENU_PERSISTENT`.
  - `CoContextMenuDirective` (`[coContextMenu]`): Inputs `coContextMenu*`, `coContextMenuData`, `coContextMenuMode` (`'inherit' | 'replace'`), `coContextMenuDisabled`, `coContextMenuColor`.
  - `CoContextMenuService`: `registerElement()`, `registerPersistent()`, `resolveForTarget()`, `openAt()`, `close()`. Signals: `isOpen`, `clipboardNotice`. Blocks native context menu ONLY when at least one item applies; `Shift + right-click` bypasses to native menu.
  - `CoContextMenuOverlay` (`co-context-menu-overlay`, +color) + text-editing utilities.

### 3.11 `@co-company/angular/components/pipeline` & `.../components/background-tasks`

- **`@co-company/angular/components/pipeline`:**
  - `CoPipeline` (`co-pipeline`, +color): Inputs `stages*` (`NamedPipelineStage[]` from `@co-company/utils/patterns`), `initialInput`, `orientation` (`'horizontal' | 'vertical'`), `allowRetry`, `retryLabel`, `ariaLabel`. Outputs: `stepChange`, `completed`. Methods: `run(overrideInput?)`, `retryFrom(stepIndex)`. Signals: `steps`, `running`, `completedCount`, `progressPercent`.
- **`@co-company/angular/components/background-tasks`:**
  - `CoBackgroundTaskService`: Priority queue (`'critical' > 'high' > 'normal' > 'low'`), `setMaxConcurrency(n)`, `enqueue(opts)` (supports `workerFactory` Web Workers with main-thread `run` fallback, retries with exponential backoff, `timeoutMs`, `AbortController`), `cancel(id)`, `cancelAll()`, `retry(id)`, `clearFinished()`. Signals: `maxConcurrency`, `tasks`, `runningCount`, `queuedCount`, `completedCount`, `failedCount`.
  - `CoBackgroundTasksPanel` (`co-background-tasks-panel`, +color): Inputs `title`, `tasks`, `emptyMessage`, `showActions`.

### 3.12 `@co-company/angular/services`, `/directives`, `/pipes`, `/guards`, `/interceptors`

- **`@co-company/angular/services`:**
  - `CoThemeService`: `preference`, `effectiveTheme`, `isDark`, `setPreference(pref, origin?, { persist? })`, `toggle(origin?)`. Uses View Transitions API with circular reveal + automatic fallback + `storage` cross-tab sync.
  - `CoLoggerService`, `CO_LOGGER`, `CO_LOGGER_CONFIG`, `provideCoLogger(config?)`.
  - `CoClipboardService`: `copy(text, { successMessage?, errorMessage? }): Promise<boolean>`.
  - `CoSeoService`: `update(data: SeoMetadata)`.
  - `createRuntimeConfig<T>(name, defaults)`: SSR-safe `TransferState` runtime config factory.
- **`@co-company/angular/directives`:**
  - `CoColorDirective` (`[coColor]`): Input `color`. Signals: `resolvedColor`, `contrastColor`.
  - `CoCardHeader` (`[coCardHeader]`), `CoCardFooter` (`[coCardFooter]`).
  - `CoFormControlBase`, `CoBooleanControlBase`, `CO_DEFAULT_FORM_ERROR_MESSAGES`.
- **`@co-company/angular/pipes`:**
  - `CoBytesPipe` (`coBytes`): `1536 | coBytes` → `'1.5 KB'` (respects `CO_LOCALE_CONFIG.bytesDecimals`).
  - `CoDurationPipe` (`coDuration`): `secondsOrTemporalDuration | coDuration` → `'02:05'`.
  - `CoDateTimePipe` (`coDateTime`): `temporalValue | coDateTime:includeTime:locale:timeZone` (respects `CO_LOCALE_CONFIG`).
- **`@co-company/angular/guards`:**
  - `createAuthGuard(opts)`, `createGuestGuard(opts)`, `createRoleGuard(allowedRoles, opts)`.
- **`@co-company/angular/interceptors`:**
  - `createApiHeadersInterceptor(opts)` (attaches `withCredentials`, `X-Correlation-Id`, POST `Idempotency-Key`, double-submit CSRF header, optional tenant header).
  - `createUnauthorizedInterceptor(opts)` (401 browser redirect with `?returnUrl=` & exclude patterns).
  - `extractHttpErrorMessage(err, opts?)`.

---

## 4. Canonical Usage Patterns

### 4.1 AppShell Layout & Scrollbar Control

```html
<co-app-shell
  [navItems]="navItems"
  collapseButtonPosition="topbar"
  [expandOnHover]="true"
  hoverExpandMode="overlay"
  navOverflow="y"
  contentOverflow="y"
  navHideScrollbar="y"
>
  <co-brand-badge coShellBrand variant="horizontal" />
  <div coShellTopbarEnd>
    <co-command-trigger />
    <co-theme-toggle />
  </div>
  <router-outlet />
  <div coShellSidebarFooter>v1.9</div>
</co-app-shell>
```

Scrollbar utility classes and attributes (from `tokens.css`) are also available for custom containers:
- Overflow axes: `.co-scroll-none`, `.co-scroll-x`, `.co-scroll-y`, `.co-scroll-both`, `.co-scroll-styled`.
- Hide scrollbar visually while keeping scroll functional: `.co-scrollbar-hide`, `.co-scrollbar-hide-x`, `.co-scrollbar-hide-y`, or `data-hide-scrollbar="none|x|y|both"`.

### 4.2 Custom Modals via `CoModalService`

```ts
private readonly modals = inject(CoModalService);

// 1. Open standalone component with automatic CoModalShell chrome, inputs, and guards
async openEditUser(user: User): Promise<void> {
  const ref = this.modals.open<EditUserForm, { user: User }, User>(EditUserForm, {
    title: 'Edit user',
    subtitle: user.email,
    icon: 'edit',
    size: 'md', // 'auto' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
    data: { user },
    inputs: { readOnlyEmail: true },
    overflow: 'y',
    hideScrollbar: 'none',
    beforeClose: async (result) => result !== undefined || confirm('Discard changes?'),
  });
  const updated = await ref.afterClosed();
}

// 2. Built-in dialogs
const ok = await this.modals.confirm({ title: 'Delete item?', message: 'Cannot be undone.', destructive: true });
await this.modals.alert({ title: 'Done', message: 'Settings saved.', variant: 'success' });
const name = await this.modals.prompt({ title: 'Rename', label: 'Name', required: true });
const files = await this.modals.upload({ accept: ['.pdf', 'image/*'], multiple: true, maxSizeMb: 20 });
this.modals.viewDocument({ title: 'Invoice', filename: 'invoice.pdf', loadBlob: () => fetchBlob() });
```

Inside a custom modal component, inject `CO_MODAL_DATA` and `CoModalRef`:

```ts
readonly data = inject<{ user: User }>(CO_MODAL_DATA);
readonly modalRef = inject(CoModalRef<User>);
// modalRef.setBusy(true) blocks Escape/backdrop/close during async saves.
// modalRef.close(savedUser, { force: true }) closes immediately after save.
```

### 4.3 Forms & Validation (Temporal-Native)

```html
<!-- Works identically with [control], formControlName, [(ngModel)], [(value)], or Signal Forms [formField] -->
<co-input label="Email" type="email" formControlName="email" />
<co-select label="Role" [options]="roleOptions" formControlName="role" />
<co-date-picker label="Publish Window" type="date:range" formControlName="window" />
<co-checkbox label="Accept terms" formControlName="accepted" />
```

### 4.4 Media Players (VOD, Live, Live-DVR, Blob, YouTube)

```ts
readonly hlsAdapter = createHlsJsAdapter();
readonly webrtcAdapter = new WebRtcWhepAdapter({ includeVideo: true });
```

```html
<!-- HLS Live / DVR -->
<co-video-player
  [source]="{ src: 'https://live.example.com/stream.m3u8', protocol: 'hls', isLive: true }"
  mode="auto"
  [adapters]="[hlsAdapter, webrtcAdapter]"
  livePosition="top-right"
  title="Main Feed"
/>

<!-- YouTube (auto-detected, privacy-enhanced embed) -->
<co-video-player [source]="{ src: 'https://youtu.be/dQw4w9WgXcQ' }" />

<!-- Local Blob VOD -->
<co-video-player [source]="{ src: objectUrl, protocol: 'native', mimeType: 'video/mp4', isLive: false }" mode="vod" />

<!-- Audio Player with card/bar toggle & waveform -->
<co-audio-player
  [source]="{ src: '/assets/episode.mp3' }"
  [(layout)]="audioLayout"
  [allowLayoutToggle]="true"
  [allowDockToggle]="true"
  [waveform]="true"
  title="Episode 12"
/>
```

### 4.5 Table, Filter, Toast, ContextMenu & Drawer

```html
<co-table-filter [controls]="filterControls" storageKey="users-table" (filterChange)="onFilter($event)" />
<co-table [config]="tableConfig()" (pageChange)="onPage($event)" (sortChange)="onSort($event)" />

<div [coContextMenu]="rowMenuItems" [coContextMenuData]="row" coContextMenuMode="inherit">
  Right-click row
</div>

<co-drawer [(open)]="detailsOpen" title="Details" position="right" width="460px">
  <p>Drawer body</p>
  <div coDrawerFooter>
    <co-button variant="solid" (clicked)="detailsOpen.set(false)">Done</co-button>
  </div>
</co-drawer>
```

```ts
this.toast.simple('Saved', 'success');
this.toast.detailed({
  title: 'Export ready',
  message: 'Your CSV report finished generating.',
  variant: 'info',
  appearance: 'soft',
  actions: [{ label: 'Download', callback: () => this.download() }],
});
```

---

## 5. Design Tokens & Theming

`@co-company/angular` uses CSS `light-dark(...)` driven by `:root[data-theme='light' | 'dark']` (omitted in `'system'` mode), managed by `CoThemeService`.

- **Core semantic tokens:**
  - Surfaces & borders: `--co-bg`, `--co-surface-layer-1`, `--co-surface-layer-2`, `--co-surface-layer-3`, `--co-border-subtle`, `--co-border-strong`, `--co-backdrop`.
  - Text: `--co-text-primary`, `--co-text-secondary`, `--co-text-helper`.
  - Accent (reactively drives hover/subtle/Material primary via `color-mix`): `--co-accent`, `--co-accent-hover`, `--co-accent-subtle`, `--co-accent-contrast`, `--co-focus-ring`.
  - Statuses: `--co-status-{neutral|info|success|warning|error|live}` and `--co-status-*-bg`.
  - Typography & spacing: `--co-font-sans`, `--co-font-mono`, `--co-space-1`..`--co-space-7`, `--co-radius-sm|md|lg|pill`, `--co-shadow-sm|md|lg`.
  - Charts: `--co-chart-color-1`..`--co-chart-color-6`.
  - Scrollbars: `--co-scrollbar-size`, `--co-scrollbar-radius`, `--co-scrollbar-track`, `--co-scrollbar-thumb`, `--co-scrollbar-thumb-hover`.
- **Component-scoped token prefixes:** `--co-shell-*`, `--co-card-*`, `--co-media-card-*`, `--co-modal-*`, `--co-drawer-*`, `--co-toast-*`, `--co-table-*`, `--co-player-*`, `--co-btn-*`, `--co-bt-*`, `--co-form-*`, `--co-slider-*`, `--co-progress-*`, `--co-menu-*`, `--co-tabs-*`, `--co-accordion-*`, `--co-stepper-*`, `--co-chip-*`, `--co-alert-*`, `--co-avatar-*`, `--co-skeleton-*`, `--co-search-*`, `--co-copy-*`, `--co-cmd-*`, `--co-color-picker-*`, `--co-list-*`, `--co-img-*`.

---

## 6. AI Agent Rules & Common Pitfalls

1. **NEVER override internal `.co-*` CSS classes** or use `::ng-deep` to restyle library components. Customize appearance via `--co-*` CSS custom properties, `[color]` (`CoColorDirective`), or `provideCoAngular(...)` / component inputs.
2. **NEVER build duplicate UI primitives** (buttons, modals, drawers, toasts, tables, date pickers, file uploaders, video/audio players, charts, context menus, command palettes, avatars, skeletons, tabs, steppers, progress bars). Always check Section 3 and reuse the `@co-company/angular` component.
3. **NEVER import components from the root `@co-company/angular` entry point** — root exports only `provideCoAngular`, DI tokens, color utils, and shared types. Always import from the dedicated secondary entry point (e.g. `@co-company/angular/components/ui`, `@co-company/angular/forms`, `@co-company/angular/components/modals`).
4. **NEVER use legacy JavaScript `Date` or `NativeDateAdapter`.** Always use TC39 `Temporal` and `provideTemporalDateAdapter()`.
5. **NEVER use `console.log/warn/error`.** Inject `CO_LOGGER` or `CoLoggerService`.
6. **NEVER combine conflicting form bindings** (`[control]`, `formControlName`, `[(ngModel)]`, `[formField]`) on the same `@co-company/angular/forms` component.
7. **Always import `@co-company/angular/styles/tokens.css`** in the application's global stylesheet; without it, Material 3 tokens, modal/toast overlay resets, scrollbars, and theme transitions will be missing.
8. **Use `CoDocumentViewer` / `CoModalService.viewDocument(...)`** for previewing Blobs (PDF, images, DOCX, XLSX, CSV, code, audio, video) rather than writing custom `<iframe>` or Blob preview modals.
9. **For `co-image`:** `alt` is required (`input.required<string>()`). When both `protected` and `downloadable` are `true`, `protected` wins and hides the download button.
10. **For media players:** Pass optional protocol adapters (`createHlsJsAdapter()`, `createShakaAdapter()`, `createMpegTsAdapter()`, `new WebRtcWhepAdapter(...)`) either via `[adapters]` or globally in `provideCoAngular({ media: { adapters: [...] } })`.

---

## 7. Documentation Pointers

All user-facing guides are bilingual (English `.md` + Spanish `.es.md`) and shipped inside the package under `docs/`:

- **Overview:** `README.md` (`README.es.md`), `CHANGELOG.md`
- **Architecture:** `docs/THEMING_AND_MEDIA_ARCHITECTURE.md`
- **Core (`docs/core/`):** `provider.md`, `tokens-and-providers.md`, `services.md`, `directives.md`, `pipes.md`, `guards.md`, `interceptors.md`
- **UI (`docs/ui/`):** `app-shell.md`, `button.md`, `card.md`, `drawer.md`, `menu.md`, `tabs.md`, `accordion.md`, `stepper.md`, `alert.md`, `avatar.md`, `badge.md`, `brand-badge.md`, `chip-filter.md`, `color-picker.md`, `command-palette.md`, `copy-button.md`, `file-icon.md`, `icon.md`, `list.md`, `loading-screen.md`, `page-header.md`, `progress-bar.md`, `search-input.md`, `skeleton.md`, `slider.md`, `state-panel.md`, `theme-toggle.md`, `upload-file.md`
- **Forms (`docs/forms/`):** `temporal-date-adapter.md`, `input.md`, `textarea.md`, `select.md`, `autocomplete.md`, `input-chips.md`, `date-picker.md`, `toggle.md`, `checkbox.md`, `checkbox-group.md`, `radio-group.md`
- **Feature Components (`docs/components/`):** `modals.md`, `document-viewer.md`, `table.md`, `toast.md`, `commands.md`, `context-menu.md`, `image.md`, `media-card.md`, `pipeline.md`, `background-tasks.md`
- **Media (`docs/media/`):** `playback-core.md`, `audio-player.md`, `video-player.md`
- **Charts (`docs/charts/`):** `chart-core.md`, `line-area-charts.md`, `bar-pie-charts.md`, `analytics-charts.md`
