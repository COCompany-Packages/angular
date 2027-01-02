# `@co-company/angular`

> **Language:** **English** | [Español](./README.es.md)

Modular standalone **Angular** component & utility library (Angular Package Format — partial compilation mode) for **C. O. Company** built with Angular Signals, `OnPush`, accessible ARIA semantics, runtime CSS/SCSS light & dark theming, **100 % TC39 Temporal API** (zero `Date`), and **zero direct `console.*` calls** (backed by `@co-company/logger/browser`).

- **Build & test runtime:** `Node.js >= 26.0.0`.
- **Angular compatibility:** `@angular/* >= 22.0.0 < 24.0.0`.
- **21 tree-shakeable APF entry points (root + 20 secondary):** import only the exact components or services you use.
- **Zero `co-company-*` selectors:** every component uses clean `co-*` selectors (`co-line-chart`, `co-pipeline`, `co-image`, `co-video-player`, etc.).

---

## Installation

```bash
npm install @co-company/angular @co-company/utils @co-company/logger
```

Optional peers (only install when needed):
- `@co-company/http` — if integrating with the HTTP client DI provider.
- `hls.js` / `shaka-player` — if using `createHlsJsAdapter()` or `createShakaAdapter()`.

### Browser Temporal Policy (Zero `Date`)
Native support: **Chrome/Edge 144+**, **Firefox 139+**, **Safari 27.3+**. For older browsers, load a standard Temporal polyfill in `main.ts` before `bootstrapApplication`:

```ts
if (!('Temporal' in globalThis)) {
  await import('temporal-polyfill/global');
}
```

---

## All 21 APF Entry Points (Root + 20 Secondary)

| Entry Point | Exports |
| --- | --- |
| `@co-company/angular` | `provideCoAngular`, DI tokens (`CO_THEME_CONFIG`, `CO_SEO_CONFIG`, `CO_FORM_ERROR_MESSAGES`, `CO_CLIPBOARD_NOTIFIER`, `CO_TABLE_PREFERENCES`, `CO_IMAGE_CONFIG`), color token utils, shared types |
| `@co-company/angular/components/charts` | `CoLineChart`, `CoAreaChart`, `CoBarChart`, `CoPieChart`, `CoHeatmapChart`, `CoHistogramChart`, `CoScatterChart`, `CoGaugeChart`, `CoSparkline`, `CoKpiCard`, `CoDataTable`, `CoChartFrame`, `downsampleLTTB` |
| `@co-company/angular/components/commands` | `CoCommandService`, `CoCommandTrigger`, `CoCommandPaletteDialog`, `provideCommands`, `CO_COMMANDS_INITIAL`, `CO_COMMANDS_CONFIG`, shortcut utilities |
| `@co-company/angular/components/context-menu` | `CoContextMenuService`, `CoContextMenuDirective`, `CoContextMenuOverlay`, `provideContextMenu`, `CO_CONTEXT_MENU_CONFIG`, `CO_CONTEXT_MENU_PERSISTENT`, text-editing utilities |
| `@co-company/angular/components/pipeline` | `CoPipeline` (`co-pipeline`) |
| `@co-company/angular/components/background-tasks` | `CoBackgroundTaskService`, `CoBackgroundTasksPanel` (`co-background-tasks-panel`) |
| `@co-company/angular/components/image` | `CoImage` (`co-image`), `provideCoImage`, `CO_IMAGE_CONFIG`, `IMAGE_ASPECT_RATIOS`, `ImageAspectRatio` |
| `@co-company/angular/components/media-card` | `CoMediaCard`, `CoMediaCardAvatar`, `CoMediaCardHeader`, `CoMediaCardMedia`, `CoMediaCardContent`, `CoMediaCardActions` |
| `@co-company/angular/components/audio` | `CoAudioPlayerComponent` (`co-audio-player`) |
| `@co-company/angular/components/video` | `CoVideoPlayerComponent` (`co-video-player`), `CoVideoPlaylistComponent` (`co-video-playlist`) |
| `@co-company/angular/media` | `MediaPlaybackCore`, `detectPlaybackModeAndCapabilities`, `NativeHtml5Adapter`, `WebRtcWhepAdapter`, `createHlsJsAdapter`, `createShakaAdapter`, `createMpegTsAdapter` |
| `@co-company/angular/forms` | `TemporalDateAdapter`, `provideTemporalDateAdapter`, `TEMPORAL_DATE_FORMATS`, `CoDatePicker`, `CoInput`, `CoSelect`, `CoToggle`, `CoCheckbox`, `CoCheckboxGroup`, `CoRadioGroup`, `CoTextarea`, `CoAutocomplete`, `CoInputChips`, `createControlErrorSignal` |
| `@co-company/angular/components/ui` | `CoIcon`, `CoFileIcon`, `CoBadge`, `CoCard`, `CoPageHeader`, `CoStatePanel`, `CoLoadingScreen`, `CoThemeToggle`, `CoBrandBadge`, `CoAppShell`, `CoUploadFile`, `CoAlert`, `CoAvatar`, `CoAvatarGroup`, `CoSkeleton`, `CoDrawer`, `CoSearchInput`, `CoSlider`, `CoCopyButton`, `CoChipFilter`, `CoTabs`, `CoAccordion`, `CoStepper`, `CoCommandPalette`, `CoColorPicker`, `CoProgressBar`, `CoMenu`, `CoMenuPanel`, `CoButton`, `CoButtonToggle`, `CoButtonGroup`, `CoList` |
| `@co-company/angular/components/table` | `CoTable`, `CoTableButton`, `CoTableToggle`, `CoConditionalTableCell`, `CoParallelCell`, `CoTableFilter`, `CoModalFilter` |
| `@co-company/angular/components/modals` | `CoConfirmModal`, `CoConfirmDialogService`, `CoUploadFileModal`, `CoDocumentViewer`, `CoDocumentViewerService` |
| `@co-company/angular/components/toast` | `CoSimpleToast`, `CoDetailedToast`, `CoToastService`, `CO_TOAST_CONFIG`, `provideCoToast` |
| `@co-company/angular/services` | `CoThemeService`, `CoClipboardService`, `CoSeoService`, `CoLoggerService`, `CO_LOGGER`, `CO_LOGGER_CONFIG`, `provideCoLogger`, `createRuntimeConfig` |
| `@co-company/angular/pipes` | `CoBytesPipe`, `CoDurationPipe`, `CoDateTimePipe` |
| `@co-company/angular/directives` | `CoColorDirective`, `CoCardHeader`, `CoCardFooter`, `CO_DEFAULT_FORM_ERROR_MESSAGES` |
| `@co-company/angular/guards` | `createAuthGuard`, `createGuestGuard`, `createRoleGuard` |
| `@co-company/angular/interceptors` | `extractHttpErrorMessage`, `createApiHeadersInterceptor`, `createUnauthorizedInterceptor` |

---

## 1. Application Bootstrap (Theming, Logger & Temporal Material Adapter)

> For the complete, exhaustive reference of `provideCoAngular()` (minimum config, every nested object, required vs. optional fields, defaults, and precedence rules), see **[Provider Guide (`docs/core/provider.md`)](./docs/core/provider.md)**.

```ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
import { provideTemporalDateAdapter } from '@co-company/angular/forms';
import { provideCoLogger } from '@co-company/angular/services';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({ theme: { defaultPreference: 'system', storageKey: 'my-app-theme' } }),
    provideCoLogger({ service: 'my-angular-app', level: 'info' }),
    provideTemporalDateAdapter(),
  ],
};
```

In `styles.css` (or `styles.scss`), import the runtime tokens and override any CSS custom property without rebuilding the library:

```css
@import '@co-company/angular/styles/tokens.css';

:root {
  --co-accent: #1d4ed8;
  --co-radius-lg: 14px;
}
```

---

## 2. Charts & Analytics (`@co-company/angular/components/charts`)

All 11 components are standalone, `OnPush`, Signal-driven, responsive SVG/HTML, keyboard/ARIA accessible, theme-aware (light & dark), and share unified inputs (`series`, `xAxis`, `yAxis`, `colors`, `tooltip`, `legend`, `loading`, `empty`, `error`).

- **`co-line-chart`**: Line & high-volume time-series chart with native `Temporal.Instant` X-axis formatting and automatic **LTTB downsampling** (`[maxPoints]="240"`).
- **`co-area-chart`**: Area chart (normal or `[stacked]="true"`).
- **`co-bar-chart`**: Grouped or stacked (`[stacked]="true"`) vertical bar chart.
- **`co-pie-chart`**: Pie or donut (`[donut]="true"`, `[innerRadiusRatio]="0.58"`, `centerLabel`).
- **`co-heatmap-chart`**: 2D matrix heatmap with scaled opacity and focusable cells.
- **`co-histogram-chart`**: Equal-width frequency histogram from raw numeric `values` and `binCount`.
- **`co-scatter-chart`**: Multi-series X/Y scatter plot.
- **`co-gauge-chart`**: Semicircular gauge (`role="meter"`) with `min`, `max`, `unit`, and `thresholds`.
- **`co-sparkline`**: Compact inline trend line with optional fill and end dot.
- **`co-kpi-card`**: KPI card with `label`, `value`, `delta`, `trend` (`'up' | 'down' | 'neutral'`), and optional inline `sparklineData`.
- **`co-data-table`**: Lightweight standalone accessible table with `aria-sort` column sorting, search filter, and pagination.

```html
<co-line-chart
  title="Requests per minute"
  [series]="trafficSeries()"
  [maxPoints]="200"
  [loading]="isLoading()"
  [error]="errorMsg()"
/>

<co-bar-chart title="Traffic by Device" [series]="deviceSeries()" [stacked]="true" />

<co-pie-chart title="Protocol Share" [series]="protocolSeries()" [donut]="true" centerLabel="Streams" />

<co-kpi-card
  label="Active Streams"
  value="1,284"
  delta="+14%"
  trend="up"
  [sparklineData]="[900, 1020, 1100, 1210, 1284]"
/>

<co-data-table
  title="Node Health"
  [columns]="columns"
  [rows]="rows()"
  [pageSize]="10"
/>
```

---

## 3. Visual Pipeline (`@co-company/angular/components/pipeline`)

Powered by `executeObservablePipeline` from `@co-company/utils/patterns`. Displays real-time sequential step progress (`pending`, `running`, `completed`, `error`, `skipped`), `Temporal`-measured durations, error banners, and retry from any failed step in `'horizontal'` or `'vertical'` layout.

```ts
import { Component, viewChild } from '@angular/core';
import { CoPipeline } from '@co-company/angular/components/pipeline';
import type { NamedPipelineStage } from '@co-company/utils/patterns';

@Component({
  standalone: true,
  imports: [CoPipeline],
  template: `
    <co-pipeline
      #pipe
      orientation="horizontal"
      [stages]="stages"
      [initialInput]="payload"
      (completed)="onDone($event)"
    />
    <button (click)="pipe.run()">Start Pipeline</button>
  `,
})
export class DeployWizardComponent {
  readonly stages: NamedPipelineStage<unknown, unknown>[] = [
    { id: 'validate', label: 'Validate config', run: (v) => v },
    { id: 'upload', label: 'Upload bundle', run: async (v) => v },
    { id: 'activate', label: 'Activate release', run: (v) => v },
  ];
  payload = { releaseId: 'rel_42' };
  onDone(result: unknown): void { /* handle completion */ }
}
```

---

## 4. Background Tasks (`@co-company/angular/components/background-tasks`)

`CoBackgroundTaskService` manages priority queues (`critical` > `high` > `normal` > `low`), limited concurrency (`setMaxConcurrency`), Web Worker execution via `workerFactory` (with automatic main-thread fallback), cancellation via `AbortController`, retries with exponential backoff, and reactive Angular Signals.

```ts
import { Component, inject } from '@angular/core';
import {
  CoBackgroundTaskService,
  CoBackgroundTasksPanel,
} from '@co-company/angular/components/background-tasks';

@Component({
  standalone: true,
  imports: [CoBackgroundTasksPanel],
  template: `
    <button (click)="startExport()">Export CSV</button>
    <co-background-tasks-panel title="Active Jobs" />
  `,
})
export class ExportComponent {
  private readonly tasks = inject(CoBackgroundTaskService);

  startExport(): void {
    this.tasks.setMaxConcurrency(2);
    const handle = this.tasks.enqueue<string>({
      name: 'Generate monthly report',
      priority: 'high',
      maxRetries: 2,
      run: async (ctx) => {
        ctx.reportProgress(50, 'Formatting rows…');
        // check ctx.signal.aborted for cooperative cancellation
        return 'report-2026.csv';
      },
    });
    // handle.snapshot() is a live Signal; handle.cancel() aborts the task
  }
}
```

---

## 5. Image (`@co-company/angular/components/image`)

Detects load errors via the `error` event, optional `timeoutMs`, and `img.decode()`. Falls back cleanly to `fallbackSrc`, and if both fail, fills the reserved frame with centered `fallbackText` while preserving `aspectRatio` (zero layout shift / CLS) and supporting `loading="lazy"`.

```html
<co-image
  [src]="channel.thumbnailUrl"
  [fallbackSrc]="channel.defaultCoverUrl"
  fallbackText="Preview unavailable"
  alt="Channel preview"
  aspectRatio="16 / 9"
  [timeoutMs]="4000"
  loading="lazy"
/>
```

---

## 6. Smart Audio & Video Players (`components/audio`, `components/video`, `media`)

Separates **`PlaybackMode`** (`vod` | `live` | `live-dvr`), **`PlaybackState`** (`idle` | `loading` | `ready` | `playing` | `paused` | `buffering` | `ended` | `error` | `reconnecting`), and **`PlaybackCapabilities`** (`canPause`, `canSeek`, `canGoLive`, `hasTimeline`, `hasDvrWindow`, etc.) so controls dynamically reflect real stream capabilities.

```html
<co-video-player
  [source]="{ src: 'https://live.example.com/channel/index.m3u8', protocol: 'hls', isLive: true }"
  mode="auto"
  [adapters]="[hlsAdapter]"
  title="Main Broadcast"
/>
```

---

## 7. Forms (Temporal Material), UI, Tables, Modals, Toasts, Services, Pipes, Guards & Interceptors

- **Forms (`@co-company/angular/forms`):** `CoDatePicker` (backed by `TemporalDateAdapter`), `CoInput`, `CoSelect`, `CoToggle`, `CoCheckbox`, `CoInputChips`, `createControlErrorSignal`.
- **UI (`@co-company/angular/components/ui`):** `CoAppShell`, `CoCard`, `CoPageHeader`, `CoBadge`, `CoBrandBadge` (`brandName` + logo/isologo), `CoIcon`, `CoStatePanel`, `CoLoadingScreen`, `CoThemeToggle`, `CoUploadFile`.
- **Services (`@co-company/angular/services`):** `CoThemeService` (light/dark/system with View Transitions), `CoLoggerService` (`CO_LOGGER`, `provideCoLogger`), `CoClipboardService`, `CoSeoService`, `createRuntimeConfig`.
- **Pipes (`@co-company/angular/pipes`):** `CoBytesPipe` (`1536 | coBytes` → `'1.5 KB'`), `CoDurationPipe` (`125 | coDuration` → `'02:05'`), `CoDateTimePipe` (`instant | coDateTime`).
- **Guards (`@co-company/angular/guards`):** `createAuthGuard`, `createGuestGuard`, `createRoleGuard`.
- **Interceptors (`@co-company/angular/interceptors`):** `createApiHeadersInterceptor`, `createUnauthorizedInterceptor`, `extractHttpErrorMessage`.

---

## Detailed Documentation (`docs/`)

Every component, directive, pipe, service, guard, interceptor, media adapter, and form control has a dedicated bilingual API guide with full inputs/outputs/models/slots/tokens tables and multiple concrete examples:

| Folder | Guides |
| --- | --- |
| **Architecture** | [THEMING_AND_MEDIA_ARCHITECTURE](./docs/THEMING_AND_MEDIA_ARCHITECTURE.md) |
| **`docs/core/`** | [provider](./docs/core/provider.md) · [tokens-and-providers](./docs/core/tokens-and-providers.md) · [services](./docs/core/services.md) · [directives](./docs/core/directives.md) · [pipes](./docs/core/pipes.md) · [guards](./docs/core/guards.md) · [interceptors](./docs/core/interceptors.md) |
| **`docs/ui/`** | [accordion](./docs/ui/accordion.md) · [alert](./docs/ui/alert.md) · [app-shell](./docs/ui/app-shell.md) · [avatar](./docs/ui/avatar.md) · [badge](./docs/ui/badge.md) · [brand-badge](./docs/ui/brand-badge.md) · [button](./docs/ui/button.md) · [card](./docs/ui/card.md) · [chip-filter](./docs/ui/chip-filter.md) · [color-picker](./docs/ui/color-picker.md) · [command-palette](./docs/ui/command-palette.md) · [copy-button](./docs/ui/copy-button.md) · [drawer](./docs/ui/drawer.md) · [file-icon](./docs/ui/file-icon.md) · [icon](./docs/ui/icon.md) · [list](./docs/ui/list.md) · [loading-screen](./docs/ui/loading-screen.md) · [menu](./docs/ui/menu.md) · [page-header](./docs/ui/page-header.md) · [progress-bar](./docs/ui/progress-bar.md) · [search-input](./docs/ui/search-input.md) · [skeleton](./docs/ui/skeleton.md) · [slider](./docs/ui/slider.md) · [state-panel](./docs/ui/state-panel.md) · [stepper](./docs/ui/stepper.md) · [tabs](./docs/ui/tabs.md) · [theme-toggle](./docs/ui/theme-toggle.md) · [upload-file](./docs/ui/upload-file.md) |
| **`docs/forms/`** | [temporal-date-adapter](./docs/forms/temporal-date-adapter.md) · [input](./docs/forms/input.md) · [textarea](./docs/forms/textarea.md) · [select](./docs/forms/select.md) · [autocomplete](./docs/forms/autocomplete.md) · [input-chips](./docs/forms/input-chips.md) · [date-picker](./docs/forms/date-picker.md) · [toggle](./docs/forms/toggle.md) · [checkbox](./docs/forms/checkbox.md) · [checkbox-group](./docs/forms/checkbox-group.md) · [radio-group](./docs/forms/radio-group.md) |
| **`docs/components/`** | [table](./docs/components/table.md) · [modals](./docs/components/modals.md) · [toast](./docs/components/toast.md) · [commands](./docs/components/commands.md) · [context-menu](./docs/components/context-menu.md) · [image](./docs/components/image.md) · [media-card](./docs/components/media-card.md) · [pipeline](./docs/components/pipeline.md) · [background-tasks](./docs/components/background-tasks.md) |
| **`docs/media/`** | [playback-core](./docs/media/playback-core.md) · [audio-player](./docs/media/audio-player.md) · [video-player](./docs/media/video-player.md) |
| **`docs/charts/`** | [chart-core](./docs/charts/chart-core.md) · [line-area-charts](./docs/charts/line-area-charts.md) · [bar-pie-charts](./docs/charts/bar-pie-charts.md) · [analytics-charts](./docs/charts/analytics-charts.md) |

---

## Scripts

```bash
npm run check:policy       # Enforce Node >= 26, Temporal-only, co-* selectors, bilingual docs
npm run typecheck          # Strict TypeScript check (library)
npm run typecheck:showcase # Strict TypeScript check (HMR showcase app)
npm run lint               # ESLint (no-console: error)
npm run build              # APF partial compilation (all 21 entry points)
npm test                   # Vitest component & service suite
npm run test:integration   # Verify 21 APF exports, styles, showcase & tarball
npm run docs:api           # Generate TypeDoc HTML documentation in docs/api/
```

---

## AI Agents (`AGENTS.md` / `CLAUDE.md`)

This package ships its own authoritative [`AGENTS.md`](./AGENTS.md) (and [`CLAUDE.md`](./CLAUDE.md)) inside the npm tarball so AI coding assistants (**Gemini, GPT/Codex, Claude, DeepSeek, Cursor, Copilot**) always use the exact verified selectors, inputs, outputs, services, and design tokens of the installed version.

Because most AI tools ignore `node_modules/` by default, add this pointer to your project's root `AGENTS.md` (and create a 1-line `CLAUDE.md` containing `@AGENTS.md` for native Claude Code support):

```markdown
## Corporate Libraries (`@co-company/*`)

Before writing or modifying code that uses `@co-company/angular`, ALWAYS read its bundled guide first:
- `node_modules/@co-company/angular/AGENTS.md`
```
