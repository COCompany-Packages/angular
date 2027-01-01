> **Language:** **English** | [Español](./progress-bar.es.md) · [Package README](../../README.md)

# `CoProgressBar`

```ts
import {
  CoProgressBar,
  type CoProgressMode,
  type CoProgressSize,
  type CoProgressVariant,
} from '@co-company/angular/components/ui';
```

`CoProgressBar` (`co-progress-bar`) is an accessible, GPU-accelerated linear progress indicator supporting `determinate`, `indeterminate`, and `buffer` modes, five semantic color variants, custom `[color]` overrides via `CoColorDirective`, optional animated diagonal stripes, header label + value readout, and full CSS custom property theming.

Use `CoProgressBar` for file uploads, background processing pipelines, media buffering indicators, quota meters, or unknown-duration loading states.

---

## Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-progress-bar` |
| Class | `CoProgressBar` |
| Standalone | `true` |
| Change Detection | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `[attr.title]="null"` (suppresses native browser tooltip) |
| Projected Content (`ng-content`) | None |
| Public Methods | None |
| Outputs | None |
| Source File | [`progress-bar.component.ts`](../../components/ui/progress-bar.component.ts) |

---

## API Reference

### `CoProgressBar` Inputs

| Input | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Current progress value, clamped to `[0, Math.max(1, max)]`. |
| `max` | `number` | `100` | Maximum value used for percentage calculation and `aria-valuemax`. Values `< 1` are safely clamped to `1`. |
| `bufferValue` | `number` | `0` | Secondary buffered value shown behind the main bar when `mode="buffer"`, clamped to `[0, Math.max(1, max)]`. |
| `mode` | `CoProgressMode` | `'determinate'` | Rendering mode: `'determinate'`, `'indeterminate'`, or `'buffer'`. |
| `variant` | `CoProgressVariant` | `'primary'` | Semantic fill palette: `'primary'`, `'info'`, `'success'`, `'warning'`, or `'error'`. |
| `size` | `CoProgressSize` | `'md'` | Track height preset: `'sm'` (`4px`), `'md'` (`8px`), or `'lg'` (`12px`). |
| `label` | `string` | `''` | Optional text displayed on the left side of the header row. Also serves as fallback `aria-label` when `ariaLabel` is empty. |
| `valueLabel` | `string` | `''` | Custom text shown on the right side of the header when `showValue` is `true` and `mode !== 'indeterminate'`. Defaults to `${Math.round(percent)}%`. |
| `showValue` | `boolean` | `false` | Displays `displayValue` in the header row when `mode !== 'indeterminate'`. |
| `striped` | `boolean` | `false` | Applies a diagonal translucent stripe gradient over determinate/buffer bars. |
| `animated` | `boolean` | `true` | Animates stripes horizontally when `striped` is `true` (ignored for unstriped and indeterminate bars). |
| `ariaLabel` | `string` | `''` | Explicit `aria-label` for `role="progressbar"`. Resolution order: `ariaLabel \|\| label \|\| 'Progress'`. |
| `color` | `string \| null` | `null` | Inherited from `CoColorDirective`. When resolved to a valid CSS color, binds inline `--co-progress-fill`, overriding `variant`. |

### Exported Union Types

```ts
export type CoProgressMode = 'determinate' | 'indeterminate' | 'buffer';
export type CoProgressVariant = 'primary' | 'info' | 'success' | 'warning' | 'error';
export type CoProgressSize = 'sm' | 'md' | 'lg';
```

### Accessibility & Clamping Behavior

- The track element has `role="progressbar"`, `aria-valuemin="0"`, `aria-valuemax` bound to `max()`, and `aria-label` resolved as `ariaLabel() || label() || 'Progress'`.
- In `'determinate'` and `'buffer'` modes, `aria-valuenow` reflects `clampedValue`. Bar widths are rounded to 1 decimal place (`Math.round((clamped / upper) * 1000) / 10`), while the default readout displays the rounded integer percentage (`${Math.round(percent)}%`).
- In `'indeterminate'` mode, `aria-valuenow` is omitted (`null`) and the header value readout is hidden.

**Thrown errors:** None. Negative values, overflows above `max`, or `max <= 0` are clamped safely.

---

## CSS Custom Properties

| Token | Default | Usage |
| --- | --- | --- |
| `--co-progress-font` | `var(--co-font-sans, system-ui, sans-serif)` | Font family for header label and readout. |
| `--co-progress-fill` | Determined by `variant` (or `[color]` inline) | Primary bar fill and base color for the translucent buffer bar. |
| `--co-progress-buffer` | `color-mix(in srgb, var(--co-progress-fill, #1652cc) 28%, transparent)` | Background fill of the buffer bar in `mode="buffer"`. |
| `--co-progress-bg` | `var(--co-surface-layer-2, #ecece9)` | Background color of the track. |
| `--co-progress-text` | `var(--co-text-primary, #1d1d1b)` | Header label text color. |
| `--co-progress-muted` | `var(--co-text-secondary, #4a4a46)` | Header value readout color. |
| `--co-progress-radius` | `var(--co-radius-pill, 9999px)` | Track and fill border radius. |
| `--co-progress-height-sm` | `4px` | Track height when `size="sm"`. |
| `--co-progress-height-md` | `8px` | Track height when `size="md"`. |
| `--co-progress-height-lg` | `12px` | Track height when `size="lg"`. |

Variant fallback tokens when `[color]` is not set:
- `primary`: `var(--co-accent, #1652cc)`
- `info`: `var(--co-status-info, #0284c7)`
- `success`: `var(--co-status-success, #15803d)`
- `warning`: `var(--co-status-warning, #b45309)`
- `error`: `var(--co-status-error, #c91d26)`

---

## Usage Examples

### 1. Determinate Upload Bar with Custom Value Label

```ts
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-upload-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <co-progress-bar
      label="Uploading master-video.mp4"
      [value]="uploadedMb()"
      [max]="totalMb()"
      [showValue]="true"
      [valueLabel]="readout()"
      [striped]="uploadedMb() < totalMb()"
      [variant]="uploadedMb() >= totalMb() ? 'success' : 'primary'"
      size="lg"
    />
  `,
})
export class UploadProgressComponent {
  readonly uploadedMb = signal(342);
  readonly totalMb = signal(500);
  readonly startedAt = Temporal.Now.instant();

  readonly readout = computed(
    () => `${this.uploadedMb()} / ${this.totalMb()} MB`,
  );
}
```

### 2. Buffer Mode for Streaming Playback & Indeterminate Sync

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-stream-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <!-- Buffered media timeline -->
    <co-progress-bar
      mode="buffer"
      variant="info"
      size="sm"
      [value]="playedSeconds()"
      [bufferValue]="bufferedSeconds()"
      [max]="durationSeconds()"
      ariaLabel="Playback and buffer progress"
    />

    <!-- Indeterminate state while server transcodes -->
    <co-progress-bar
      mode="indeterminate"
      label="Transcoding HLS segments…"
      variant="warning"
    />
  `,
})
export class StreamBarsComponent {
  readonly playedSeconds = signal(42);
  readonly bufferedSeconds = signal(118);
  readonly durationSeconds = signal(240);
}
```

### 3. Custom `[color]`, Static Stripes & Dark Surface Tokens

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoProgressBar } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-quota-bars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoProgressBar],
  template: `
    <div class="quota-card">
      <co-progress-bar
        label="Storage quota"
        [value]="82"
        [showValue]="true"
        [striped]="true"
        [animated]="false"
        color="#7c3aed"
      />
      <co-progress-bar
        label="Error threshold"
        [value]="96"
        [showValue]="true"
        variant="error"
      />
    </div>
  `,
  styles: [`
    .quota-card {
      --co-progress-bg: #262c38;
      --co-progress-text: #f1f5f9;
      --co-progress-muted: #94a3b8;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      padding: 1rem;
      background: #141821;
      border-radius: 10px;
    }
  `],
})
export class QuotaBarsComponent {}
```

### 4. Motion, SSR & Zoneless Notes

- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` disables bar width transitions and pauses both `.co-progress-bar--animated` and `.co-progress-bar--indeterminate` keyframe animations.
- **SSR & Zoneless:** Pure template and signal-based `input()`/`computed()` with zero DOM globals — safe for SSR and `provideZonelessChangeDetection()`.
