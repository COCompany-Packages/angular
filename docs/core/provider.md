> **Language:** **English** | [Español](./provider.es.md) · [Package README](../../README.md) · [Tokens & Utilities](./tokens-and-providers.md)

# Complete Guide to `provideCoAngular()`

Exhaustive reference for the root `@co-company/angular` provider `provideCoAngular(options?)`: minimum accepted configuration, required vs. optional properties at every nesting level, valid literal values, defaults, precedence rules, and which components/services consume each option.

---

## 1. Minimum Accepted Configuration

```ts
import { provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular(), // or provideCoAngular({})
  ],
};
```

- **`options` parameter:** **Optional** (defaults to `{}`).
- **All 18 top-level properties are optional.** Only tokens for keys you explicitly provide are registered in Angular's injector.
- **Tree-shaking preserved:** configuring any key (e.g. `image`, `labels`, `media`) does **not** pull components or secondary entry points into your main bundle.
- **Strict precedence rule:**
  1. **Local component input** (including explicit `""`, `null`, or `false`) → **always wins**.
  2. **Provider value** from `provideCoAngular(...)` (or a route-level DI token override).
  3. **Built-in component/service/pipe default**.

---

## 2. Top-Level Properties Overview (`CoAngularProviderOptions`)

| Property | Type | Required | DI Token Registered | Primary Purpose |
| --- | --- | --- | --- | --- |
| `theme` | `CoThemeConfig` | No | `CO_THEME_CONFIG` | Light/dark theme persistence and transition classes. |
| `seo` | `CoSeoConfig` | No | `CO_SEO_CONFIG` | App name, canonical public URL, and JSON-LD script ID. |
| `formErrorMessages` | `ErrorMessages` | No | `CO_FORM_ERROR_MESSAGES` | Global form validation error messages. |
| `tablePreferences` | `CoTablePreferencesAdapter` | No | `CO_TABLE_PREFERENCES` | Persistence adapter for table `pageSize`. |
| `clipboardNotifier` | `CoClipboardNotifier` | No | `CO_CLIPBOARD_NOTIFIER` | Notification callback for `CoClipboardService.copy()`. |
| `image` | `CoImageConfig` | No | `CO_IMAGE_CONFIG` | Global fallbacks, `aspectRatio`, `objectFit`, optimization, and protection for `co-image`. |
| `toast` | `CoToastConfig` | No | `CO_TOAST_CONFIG` | Default toast appearance, position, durations, and labels. |
| `locale` | `CoLocaleConfig` | No | `CO_LOCALE_CONFIG` | Default BCP 47 locale, IANA time zone, and byte decimals for pipes. |
| `labels` | `CoLabelsConfig` | No | `CO_LABELS_CONFIG` | Centralized UI/i18n label dictionary (`CO_LABELS_EN` & `CO_LABELS_ES` presets included). |
| `brand` | `CoBrandConfig` | No | `CO_BRAND_CONFIG` | Default brand metadata for `co-brand-badge`. |
| `icon` | `CoIconConfig` | No | `CO_ICON_CONFIG` | Default icon font set and size for `co-icon`. |
| `table` | `CoTableConfig` | No | `CO_TABLE_CONFIG` | Default table pagination, empty message, and filter modal settings. |
| `upload` | `CoUploadConfig` | No | `CO_UPLOAD_CONFIG` | Default max file size, preview flag, and max file count. |
| `charts` | `CoChartsConfig` | No | `CO_CHARTS_CONFIG` | Default chart palette, legend, tooltip, downsampling, and state messages. |
| `colorPicker` | `CoColorPickerConfig` | No | `CO_COLOR_PICKER_CONFIG` | Default presets, variant, and controls for `co-color-picker`. |
| `media` | `CoMediaConfig` | No | `CO_MEDIA_CONFIG` | Global streaming adapters, labels, playback rates, and LIVE defaults for media players. |
| `appShell` | `CoAppShellConfig` | No | `CO_APP_SHELL_CONFIG` | Default collapse toggle placement, hover-expand behavior, and overflow/scrollbar controls for `co-app-shell`. |
| `modal` | `CoModalGlobalConfig` | No | `CO_MODAL_CONFIG` | Global size, padding, position, `overflow`, `hideScrollbar`, blur, and closable defaults for `CoModalService` / `<co-modal-shell>`. |

---

## 3. Deep Reference per Property (Including Nested Objects)

### 3.1 `theme` (`CoThemeConfig`)

Configures `CoThemeService` (`@co-company/angular/services`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `storageKey` | `string` | No | `'co-color-scheme'` | `localStorage` key used to persist user preference. |
| `transitionClass` | `string` | No | `'co-theme-transitioning'` | Root CSS class applied during View Transitions API switches. |
| `fallbackClass` | `string` | No | `'co-theme-fallback-transition'` | Fallback CSS class when View Transitions API is unavailable. |
| `defaultPreference` | `'system' \| 'light' \| 'dark'` | No | `'system'` | Initial theme preference when no stored value exists. |

---

### 3.2 `seo` (`CoSeoConfig`)

Configures `CoSeoService` (`@co-company/angular/services`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `appName` | `string` | **Yes** *(when `seo` is provided)* | `'C. O. Company'` *(only when `seo` is omitted)* | Application name appended to page titles. |
| `publicUrl` | `string` | No | `undefined` | Base origin (e.g. `'https://app.example.com'`) used for canonical and `og:url` links. |
| `jsonLdScriptId` | `string` | No | `'co-json-ld'` | DOM `id` of the managed `<script type="application/ld+json">` tag. |

---

### 3.3 `formErrorMessages` (`ErrorMessages`)

Configures global validation error messages across all controls extending `CoFormControlBase` and `CoBooleanControlBase` (`co-input`, `co-select`, `co-autocomplete`, `co-textarea`, `co-date-picker`, `co-checkbox`, `co-checkbox-group`, `co-radio-group`, `co-toggle`, `co-input-chips`, `co-color-picker`, `co-slider`).

- **Type:** `Record<string, string | ((errors: ValidationErrors) => string)>`
- **Required:** No.
- **Common validator keys** (custom keys are also supported): `required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern`.

---

### 3.4 `tablePreferences` (`CoTablePreferencesAdapter`)

Adapter used by `CoTable` to persist and restore the user's selected `pageSize`.

| Method | Signature | Required | Description |
| --- | --- | --- | --- |
| `getPageSize` | `() => number \| undefined` | **Yes** *(when `tablePreferences` is provided)* | Returns the persisted page size or `undefined`. |
| `setPageSize` | `(size: number) => void` | **Yes** *(when `tablePreferences` is provided)* | Persists the newly selected page size. |

---

### 3.5 `clipboardNotifier` (`CoClipboardNotifier`)

Callback invoked by `CoClipboardService.copy()`.

| Method | Signature | Required | Description |
| --- | --- | --- | --- |
| `notify` | `(message: string, variant: ToastVariant) => void` | **Yes** *(when `clipboardNotifier` is provided)* | Receives the feedback text and severity (`'info' \| 'success' \| 'warning' \| 'error'`). |

---

### 3.6 `image` (`CoImageConfig`)

Configures global defaults for `co-image` (`CoImage`). Explicit component inputs always take strict precedence.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fallbackSrc` | `string \| null` | No | `''` | Secondary image URL when `src` fails or is empty. Passing `[fallbackSrc]="null"` or `""` locally suppresses it. |
| `fallbackText` | `string` | No | `alt` or `'Image unavailable'` | Text shown when both `src` and `fallbackSrc` fail. |
| `aspectRatio` | `'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'` | No | `'auto'` | Static CSS `aspect-ratio` preset for `.co-img-frame`. |
| `objectFit` | `'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'` | No | `'cover'` | CSS `object-fit` mode. |
| `optimized` | `boolean` | No | `true` | Enables `NgOptimizedImage` for eligible URLs (automatically bypassed for `data:` / `blob:`). |
| `loading` | `'lazy' \| 'eager' \| 'auto'` | No | `'lazy'` | Native browser loading strategy. |
| `timeoutMs` | `number \| null` | No | `null` | Optional load timeout in ms before triggering fallback (`null` = disabled). |
| `protected` | `boolean` | No | `false` | Enables browser-side deterrence preset (blocks context menu, drag, selection, and long-press). |
| `downloadAriaLabel` | `string` | No | `'Download image'` | Accessible label for the floating download button (falls back to `labels.image.downloadAriaLabel`). |

---

### 3.7 `toast` (`CoToastConfig`)

Configures `CoToastService` (`@co-company/angular/components/toast`). Shares the exact same `CO_TOAST_CONFIG` token instance as `provideCoToast()`.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `appearance` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` | No | `'accent-left'` | Default visual style for all toasts. |
| `position` | `ToastPosition` *(nested object)* | No | `{ horizontal: 'end', vertical: 'top' }` | Default viewport anchor. |
| `durationMs` | `number` | No | `5000` | Default duration (ms) for simple toasts. |
| `detailedDurationMs` | `number` | No | `6000` | Default duration (ms) for detailed toasts. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Default close button `aria-label`. |
| `sourcePrefix` | `string` | No | `'Source:'` | Prefix displayed before `source` in detailed toasts. |

#### Nested Object `toast.position` (`ToastPosition`)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `horizontal` | `'start' \| 'center' \| 'end' \| 'left' \| 'right'` | **Yes** *(when `toast.position` is provided)* | Horizontal `MatSnackBar` alignment. |
| `vertical` | `'top' \| 'bottom'` | **Yes** *(when `toast.position` is provided)* | Vertical `MatSnackBar` alignment. |

---

### 3.8 `locale` (`CoLocaleConfig`)

Configures `coDateTime` and `coBytes` pipes (`@co-company/angular/pipes`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `locale` | `string` | No | `'en-US'` | BCP 47 locale tag (e.g. `'en-US'`, `'es-CO'`). |
| `timeZone` | `string` | No | Runtime default | IANA time zone identifier (e.g. `'UTC'`, `'America/Bogota'`). |
| `bytesDecimals` | `number` | No | `1` | Default decimal places for `coBytes`. |

---

### 3.9 `labels` (`CoLabelsConfig`)

Centralizes visible labels and ARIA attributes across the library. **Every nested section and every leaf key is optional.**

Built-in presets exported from `@co-company/angular`:
- `CO_LABELS_EN` (English)
- `CO_LABELS_ES` (Spanish)

#### All Nested Objects Inside `labels` (`CoLabelsConfig`)

1. **`labels.common`** *(optional — also acts as secondary fallback for component-specific groups)*:
   `confirm`, `cancel`, `close`, `clear`, `apply`, `retry`, `loading`, `empty`, `error`, `back`, `next`, `finish`, `optional`, `search`, `noResults`, `selectAll` (all `string | undefined`).
2. **`labels.modal`** *(optional — `CoConfirmModal`)*: `confirmText`, `cancelText`.
3. **`labels.documentViewer`** *(optional — `CoDocumentViewer`)*: `open`, `download`, `close`, `loading`, `errorTitle`, `zoomIn`, `zoomOut`, `resetZoom`, `fitToScreen`.
4. **`labels.themeToggle`** *(optional — `CoThemeToggle`)*: `switchToLight`, `switchToDark`.
5. **`labels.copyButton`** *(optional — `CoCopyButton`)*: `label`, `copiedLabel`, `notifyMessage`.
6. **`labels.searchInput`** *(optional — `CoSearchInput`)*: `placeholder`, `ariaLabel`, `clearAriaLabel`.
7. **`labels.statePanel`** *(optional — `CoStatePanel`)*: `loading`, `empty`, `error`.
8. **`labels.loadingScreen`** *(optional — `CoLoadingScreen`)*: `label`.
9. **`labels.pageHeader`** *(optional — `CoPageHeader`)*: `rootLabel`, `rootPath`, `navAriaLabel`.
10. **`labels.alert`** *(optional — `CoAlert`)*: `showDetails`, `hideDetails`, `closeAriaLabel`.
11. **`labels.drawer`** *(optional — `CoDrawer`)*: `closeAriaLabel`.
12. **`labels.chipFilter`** *(optional — `CoChipFilter`)*: `clearLabel`.
13. **`labels.stepper`** *(optional — `CoStepper`)*: `backLabel`, `nextLabel`, `finishLabel`, `optionalLabel`.
14. **`labels.upload`** *(optional — `CoUploadFile`, `CoUploadFileModal`)*: `title`, `dropzone`, `confirm`, `cancel`, `preview`, `success`, `failed`, `uploading`.
15. **`labels.table`** *(optional — `CoTable`, `CoTableFilter`)*: `noData`, `actionsAriaLabel`, `filtersTitle`, `filterButton`, `clear`, `cancel`, `apply`.
16. **`labels.forms`** *(optional — `CoAutocomplete`, `CoCheckboxGroup`, `CoDatePicker`)*: `noResults`, `clearAriaLabel`, `selectAll`, `rangeStart`, `rangeEnd`.
17. **`labels.charts`** *(optional — `CoChartFrame`, `CoDataTable`, `CoPieChart`)*: `loading`, `empty`, `searchPlaceholder`, `centerLabel`.
18. **`labels.pipeline`** *(optional — `CoPipeline`)*: `retry`, `ariaLabel`.
19. **`labels.backgroundTasks`** *(optional — `CoBackgroundTasksPanel`)*: `title`, `empty`.
20. **`labels.image`** *(optional — `CoImage`)*: `downloadAriaLabel`.
21. **`labels.appShell`** *(optional — `CoAppShell`)*: `expand`, `collapse`, `menuAriaLabel`, `navAriaLabel`.

---

### 3.10 `brand` (`CoBrandConfig`)

Configures `co-brand-badge` (`CoBrandBadge`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `brandName` | `string` | No | `'Brand'` | Display wordmark and `aria-label`. |
| `logoUrl` | `string` | No | `''` | Horizontal/lockup logo image URL. |
| `isotypeUrl` | `string` | No | `''` | Compact isotype URL (falls back to `logoUrl`). |
| `logoAlt` | `string` | No | `brandName` | Accessible alt text for the logo image. |
| `prefix` | `string` | No | `''` | Optional prefix label (e.g. `'Operated by'`). |
| `description` | `string` | No | `''` | Short description shown when `[showDescription]="true"`. |

---

### 3.11 `icon` (`CoIconConfig`)

Configures `co-icon` (`CoIcon`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fontSet` | `'material-icons' \| 'material-icons-outlined' \| 'material-icons-round' \| 'material-icons-sharp' \| 'material-icons-two-tone' \| string` | No | `'material-icons-outlined'` | Default Material icon font family. |
| `defaultSize` | `string` | No | `'1.25rem'` | Default CSS width/height/font-size. |

---

### 3.12 `table` (`CoTableConfig`)

Configures `co-table` (`CoTable`) and `co-table-filter` (`CoTableFilter`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultPageSize` | `number` | No | `pageSizeOptions[0]` or `10` | Fallback page size when neither `config.pageSize` nor `tablePreferences` provides one. |
| `pageSizeOptions` | `readonly number[]` | No | `[10, 25, 50]` | Default paginator options. |
| `messageNoData` | `string` | No | `labels.table.noData` or `'No data available'` | Default empty-state text. |
| `actionsAriaLabel` | `string` | No | `labels.table.actionsAriaLabel` or `'Row actions'` | Default row-actions menu `aria-label`. |
| `filterStorage` | `'session' \| 'local'` | No | `'session'` | Storage backend for `co-table-filter` when `storageKey` is set. |
| `filterColumns` | `'auto' \| 1 \| 2` | No | `'auto'` | Modal grid layout for `co-table-filter`. |

---

### 3.13 `upload` (`CoUploadConfig`)

Configures `co-upload-file` (`CoUploadFile`) and `CoUploadFileModal`.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `maxSizeMb` | `number` | No | `10` | Default maximum file size in megabytes. |
| `allowPreview` | `boolean` | No | `false` *(`co-upload-file`)* / `true` *(`CoUploadFileModal`)* | Default preview button visibility. |
| `maxFiles` | `number \| null` | No | `null` | Default maximum number of files when `multiple` is `true` (`null` = unlimited). |

---

### 3.14 `charts` (`CoChartsConfig`)

Configures `CoChartFrame`, `CoLineChart`, `CoAreaChart`, `CoBarChart`, `CoPieChart`, `CoHeatmapChart`, `CoScatterChart`, and `CoDataTable`.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `colors` | `readonly string[]` | No | Built-in `--co-chart-color-*` palette | Global series color palette. |
| `legend` | `{ readonly visible?: boolean; readonly position?: 'top' \| 'bottom' }` *(nested object)* | No | `{ visible: true, position: 'top' }` *(pie: `'bottom'`)* | Default legend visibility and placement. |
| `tooltip` | `boolean` | No | `true` | Global interactive tooltip toggle. |
| `maxPoints` | `number` | No | `240` | Default LTTB downsampling cap for line/area charts. |
| `loadingMessage` | `string` | No | `labels.charts.loading` or `'Loading chart data…'` | Default loading message. |
| `emptyMessage` | `string` | No | `labels.charts.empty` or `'No data available.'` | Default empty-state message. |

#### Nested Object `charts.legend`

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `visible` | `boolean` | No | `true` | Shows or hides the legend. |
| `position` | `'top' \| 'bottom'` | No | `'top'` *(pie: `'bottom'`)* | Legend placement inside `co-chart-frame`. |

---

### 3.15 `colorPicker` (`CoColorPickerConfig`)

Configures `co-color-picker` (`CoColorPicker`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `presets` | `readonly string[]` | No | Built-in 12-color palette | Default HEX swatch presets. |
| `variant` | `'pill' \| 'field'` | No | `'pill'` | Default trigger presentation. |
| `showHex` | `boolean` | No | `true` | Displays the HEX label in `'pill'` mode. |
| `showPresets` | `boolean` | No | `true` | Displays quick swatch presets inside the popover. |
| `showEyedropper` | `boolean` | No | `true` | Displays the EyeDropper button when supported by the browser. |

---

### 3.16 `media` (`CoMediaConfig`)

Configures `CoVideoPlayerComponent`, `CoVideoPlaylistComponent`, and `CoAudioPlayerComponent`.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `adapters` | `readonly unknown[]` *(`MediaProtocolAdapter[]`)* | No | Native HTML5 adapter | Global streaming adapters (e.g. HLS, DASH/Shaka, WebRTC, MPEG-TS). |
| `labels` | `Readonly<Record<string, string \| undefined>>` *(compatible with `CoPlayerLabels`)* | No | `{}` | Global player labels shallow-merged with local `[labels]`. |
| `playbackRates` | `readonly number[]` | No | `[0.75, 1, 1.25, 1.5, 2]` | Global playback speed presets. |
| `liveOptions` | `CoMediaLiveOptionsConfig` *(nested object)* | No | Internal `MediaPlaybackCore` defaults | Live stream reconnection and DVR window defaults. |
| `livePosition` | `'top-right' \| 'top-left' \| 'bottom-controls'` | No | `'top-right'` | Default LIVE badge placement in `co-video-player`. |
| `liveColor` | `string \| null` | No | `null` | Default CSS color for the LIVE badge and Go Live indicator. |
| `posterUrl` | `string` | No | `''` | Default poster URL for `co-video-player`. |
| `controlsList` | `string \| null` | No | `null` | Default HTML `controlsList` attribute (e.g. `'nodownload'`). |
| `disablePictureInPicture` | `boolean` | No | `false` | Disables Picture-in-Picture in `co-video-player`. |
| `disableRemotePlayback` | `boolean` | No | `false` | Adds `disableRemotePlayback` to `<video>`. |

#### Nested Object `media.liveOptions` (`CoMediaLiveOptionsConfig`)

| Property | Type | Required | Description |
| --- | --- | --- | --- |
| `autoReconnect` | `boolean` | No | Automatically reconnects when a LIVE stream drops. |
| `maxReconnectAttempts` | `number` | No | Maximum consecutive reconnect attempts. |
| `reconnectBaseDelayMs` | `number` | No | Base exponential-backoff delay in milliseconds. |
| `liveEdgeThresholdSeconds` | `number` | No | Tolerance in seconds for considering playback at the live edge. |
| `minDvrWindowSeconds` | `number` | No | Minimum seekable window in seconds to classify a stream as `live-dvr`. |

#### Supported Keys in `media.labels` (`CoPlayerLabels` — all optional)

`live`, `liveDvr`, `buffering`, `reconnecting`, `play`, `pause`, `pauseDisabled`, `stop`, `rewind`, `forward`, `previous`, `next`, `shuffle`, `repeat`, `goLive`, `mute`, `unmute`, `volume`, `playbackSpeed`, `subtitlesEnable`, `subtitlesDisable`, `subtitlesUnavailable`, `quality`, `fullscreenEnter`, `fullscreenExit`, `expandToBar`, `collapseToCard`, `pinBar`, `unpinBar`, `playlist`, `playlistEmpty`, `played`, `moveUp`, `moveDown`, `removeItem`, `position`.

---

### 3.17 `appShell` (`CoAppShellConfig`)

Configures global defaults for `co-app-shell` (`CoAppShell`).

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `collapseButtonPosition` | `'topbar' \| 'sidebar'` | No | `'topbar'` | Default placement of the sidebar collapse toggle button. |
| `expandOnHover` | `boolean` | No | `false` | Temporarily expands a collapsed sidebar on pointer hover on desktop. |
| `hoverExpandMode` | `'overlay' \| 'push'` | No | `'overlay'` | Hover expansion mode: floating overlay or pushing main content. |
| `hoverDelayMs` | `number` | No | `60` | Open/close hover delay in milliseconds. |
| `hideFooterWhenCollapsed` | `boolean` | No | `false` | Automatically hides the sidebar footer when collapsed. |
| `navOverflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'y'` | Axis overflow mode for the sidebar navigation list. |
| `contentOverflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'y'` | Axis overflow mode for the main shell content area. |
| `navHideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Visually hides scrollbars on the sidebar while keeping scrolling functional. |
| `contentHideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Visually hides scrollbars on the content area while keeping scrolling functional. |
| `stickyTopbar` | `boolean` | No | `true` | Keeps the topbar sticky during scroll. |
| `persistNavState` | `boolean` | No | `false` | Persists collapsed/submenu states in `sessionStorage`. |

---

### 3.18 `modal` (`CoModalGlobalConfig`)

Configures global defaults for `CoModalService`, `CoModalHost`, and `<co-modal-shell>` (`@co-company/angular/components/modals`). Shares the same `CO_MODAL_CONFIG` token as `provideCoModal()`.

| Property | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `defaultSize` | `'auto' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | No | `'auto'` | Responsive preset width when neither `size` nor `width` is passed to `open()`. |
| `padding` | `'none' \| 'compact' \| 'normal'` | No | `'normal'` | Inner body padding preset. |
| `position` | `'center' \| 'top'` | No | `'center'` | Vertical placement in the viewport. |
| `scrollable` | `'auto' \| 'never'` | No | `'auto'` | `'auto'` scrolls body only when exceeding `maxHeight`; `'never'` disables scrolling. |
| `overflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'auto'` | Granular axis overflow mode (overrides `scrollable` when set). |
| `hideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Visually hides scrollbars on X, Y, or both axes while keeping scrolling functional. |
| `backdropBlur` | `boolean` | No | `true` | Enables subtle backdrop blur behind modals. |
| `closable` | `boolean` | No | `true` | Allows closing via backdrop click, Escape key, or header close button. |
| `maxHeight` | `string` | No | `'92dvh'` | CSS max-height of the modal container. |

---

## 4. Full Example in `app.config.ts`

```ts
import { type ApplicationConfig } from '@angular/core';
import { CO_LABELS_EN, provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      theme: { storageKey: 'my-app-theme', defaultPreference: 'system' },
      seo: { appName: 'My Platform', publicUrl: 'https://myplatform.example' },
      locale: { locale: 'en-US', timeZone: 'UTC', bytesDecimals: 2 },
      labels: {
        ...CO_LABELS_EN,
        table: { ...CO_LABELS_EN.table, noData: 'No matching records.' },
      },
      brand: { brandName: 'My Platform', prefix: 'Powered by', logoUrl: '/assets/logo.svg' },
      icon: { fontSet: 'material-icons-outlined', defaultSize: '1.25rem' },
      toast: {
        appearance: 'soft',
        position: { horizontal: 'end', vertical: 'top' },
        durationMs: 4000,
      },
      image: {
        fallbackSrc: '/assets/placeholder.webp',
        fallbackText: 'Image unavailable',
        aspectRatio: 'auto',
        objectFit: 'cover',
        loading: 'lazy',
      },
      table: { defaultPageSize: 25, pageSizeOptions: [10, 25, 50, 100], filterStorage: 'session' },
      upload: { maxSizeMb: 50, allowPreview: true, maxFiles: 10 },
      charts: {
        colors: ['#1652cc', '#15803d', '#b45309', '#c91d26'],
        legend: { visible: true, position: 'bottom' },
        tooltip: true,
        maxPoints: 300,
      },
      colorPicker: { variant: 'pill', showHex: true, showPresets: true },
      media: {
        livePosition: 'top-right',
        liveColor: '#e11d48',
        playbackRates: [0.75, 1, 1.25, 1.5, 2],
        liveOptions: { autoReconnect: true, maxReconnectAttempts: 5, reconnectBaseDelayMs: 1000 },
        labels: { live: 'LIVE', play: 'Play', pause: 'Pause' },
      },
      appShell: {
        collapseButtonPosition: 'topbar',
        navOverflow: 'both',
        contentOverflow: 'both',
        navHideScrollbar: 'both',
        contentHideScrollbar: 'both',
      },
      modal: {
        defaultSize: 'auto',
        overflow: 'both',
        hideScrollbar: 'both',
        backdropBlur: true,
      },
    }),
  ],
};
```
