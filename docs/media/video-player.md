> **Language:** **English** | [Español](./video-player.es.md) · [Package README](../../README.md)

# Video Player & Playlist (`@co-company/angular/components/video`)

```ts
import {
  CoVideoPlayerComponent,
  CoVideoPlaylistComponent,
  type CoVideoLivePosition,
  type CoVideoLiveConnectivityChecker,
  type CoVideoPlaylistLayout,
  type CoVideoRepeatMode,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistItemStatus,
} from '@co-company/angular/components/video';
```

`@co-company/angular/components/video` provides two standalone components powered by `@co-company/angular/media`:

- **`CoVideoPlayerComponent` (`<co-video-player>`)**: Smart video player for VOD, LIVE, LIVE-DVR, and YouTube sources. Features a YouTube-inspired transparent floating overlay, auto-hiding chrome and cursor during playback (`2600 ms`), brief center action flashes, keyboard shortcuts, subtitle `<track>` support, adaptive quality menu (`CoMenu`), Picture-in-Picture, fullscreen with safe-area padding, content blur/mute lock, multi-source fallback, and protection attributes.
- **`CoVideoPlaylistComponent` (`<co-video-playlist>`)**: Wraps `CoVideoPlayerComponent` with a mixed VOD/LIVE/LIVE-DVR/YouTube queue rendered either as a responsive `sidebar` or floating in-player `overlay`. Automatically skips disconnected/ended live streams, probes LIVE reachability during `repeat = 'all'` cycles, supports drag-and-drop and button reordering, optional URL/local file adding, and sequential skip locking.

### When to use it
- Use `CoVideoPlayerComponent` for standalone videos, live broadcasts, DVR streams, DRM/DASH feeds, or privacy-enhanced YouTube embeds (`youtube-nocookie.com`).
- Use `CoVideoPlaylistComponent` for courses, live channel lineups, monitoring walls, or mixed VOD + LIVE queues requiring automatic failover and repeat-cycle connectivity checks.

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoVideoPlayerComponent` | `class` (Component) | `@co-company/angular/components/video` | Standalone video player component (`co-video-player`). |
| `CoVideoPlaylistComponent` | `class` (Component) | `@co-company/angular/components/video` | Standalone video playlist + player component (`co-video-playlist`). |
| `CoVideoLivePosition` | `type` | `@co-company/angular/components/video` | `'top-right' \| 'top-left' \| 'bottom-controls'` |
| `CoVideoLiveConnectivityChecker` | `type` | `@co-company/angular/components/video` | `(item: CoVideoPlaylistItem) => Promise<boolean> \| boolean` |
| `CoVideoPlaylistLayout` | `type` | `@co-company/angular/components/video` | `'sidebar' \| 'overlay'` |
| `CoVideoRepeatMode` | `type` | `@co-company/angular/components/video` | `'off' \| 'all' \| 'one'` |
| `CoVideoPlaylistItem` | `interface` *(re-exported)* | `@co-company/angular/media` | Playlist item contract with optional `healthCheckUrl`. |
| `CoVideoPlaylistItemStatus` | `type` *(re-exported)* | `@co-company/angular/media` | `'idle' \| 'playing' \| 'played' \| 'live-online' \| 'live-offline' \| 'error'` |

---

### `CoVideoPlayerComponent` (`co-video-player`)

#### Metadata

| Property | Value |
| --- | --- |
| Selector | `co-video-player` |
| Standalone | `true` |
| Change Detection | `Default` (not explicitly overridden; signal-driven with targeted `cdr.markForCheck()` for fullscreen/pointer wake) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `[attr.title]="null"` |
| Internal Imports | `MatButtonModule`, `CoBadge`, `CoIcon`, `CoMenu` |
| DI Tokens / Providers | None (injects `PLATFORM_ID`, `DOCUMENT`, `DomSanitizer`, `ChangeDetectorRef`, `DestroyRef`) |
| Public Engine Property | `readonly core: MediaPlaybackCore` |

#### Inputs

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `source` | `MediaSource \| null` | `null` | Single media source (VOD, LIVE, LIVE-DVR, or YouTube URL). |
| `sources` | `readonly MediaSource[] \| null` | `null` | Ordered candidate sources for automatic fallback (takes precedence over `source`). |
| `mode` | `PlaybackModeConfig` | `'auto'` | Requested mode (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `title` | `string` | `''` | Video title (`aria-label` and top scrim fallback over `activeSource().title`). |
| `showTitle` | `boolean` | `true` | Shows/hides the title and protocol pill in the top overlay bar. |
| `livePosition` | `CoVideoLivePosition` | `'top-right'` | Placement of the LIVE / LIVE DVR badge (`'top-right'`, `'top-left'`, `'bottom-controls'`). |
| `liveColor` | `string \| null` | `null` | Custom CSS color for `--co-player-live-color` and derived `color-mix(..., 22%, transparent)` `--co-player-live-bg`. |
| `posterUrl` | `string` | `''` | Poster image URL fallback over `activeSource().posterUrl`. |
| `autoplay` | `boolean` | `false` | Attempts autoplay on load (retries muted by default for video if blocked). |
| `showControls` | `boolean` | `true` | Shows/hides the transparent bottom controls bar (and YouTube `controls` param). |
| `fullViewport` | `boolean` | `false` | Removes border/radius and fills `100% × 100%` of its container. |
| `volume` | `number` | `1` | Initial/controlled volume (`0..1`). |
| `muted` | `boolean` | `false` | Initial/controlled mute state. |
| `disablePictureInPicture` | `boolean` | `false` | Disables native Picture-in-Picture and hides the PiP control. |
| `disableRemotePlayback` | `boolean` | `false` | Sets `disableRemotePlayback` attribute on `<video>`. |
| `controlsList` | `string \| null` | `null` | Passed to `<video [attr.controlsList]>`. |
| `blurred` | `boolean` | `false` | Blurs the video/iframe (`blur(22px) brightness(0.45)`), hides center play/spinner, and mutes `<video>`. |
| `showDisabledPause` | `boolean` | `false` | Displays a disabled pause button when a live stream disallows pausing. |
| `reconnectKey` | `number` | `0` | Incrementing forces source reload. |
| `labels` | `CoPlayerLabels` | `{}` | Localized UI labels and ARIA strings. |
| `liveOptions` | `MediaLiveOptions \| undefined` | `undefined` | Live/DVR thresholds and reconnection settings. |
| `adapters` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Custom adapter array passed to `core.setAdapters()`. |
| `playbackRates` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Playback speed steps cycled by the rate pill. |
| `showPlaylistControls` | `boolean` | `false` | Shows shuffle, previous, next, and repeat buttons inside the bottom controls bar. |
| `showShuffleControl` | `boolean` | `true` | Shows/hides shuffle when `showPlaylistControls` is `true`. |
| `shuffleActive` | `boolean` | `false` | Visual pressed/active state for shuffle button. |
| `shuffleDisabled` | `boolean` | `false` | Disables shuffle button. |
| `previousDisabled` | `boolean` | `true` | Disables previous button. |
| `nextDisabled` | `boolean` | `true` | Disables next button. |
| `repeatMode` | `'off' \| 'all' \| 'one'` | `'off'` | Visual repeat icon/state (`repeat` vs `repeat_one`). |
| `showQueueToggle` | `boolean` | `false` | Shows queue visibility button in the bottom controls bar. |
| `queueOpen` | `boolean` | `false` | Pressed/active state for the queue toggle button. |
| `color` | `string \| null` *(hostDirective)* | `null` | Applies `CoColorDirective` theme variables to the host element. |

#### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | Every raw event emitted by `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | Lifecycle state changes. |
| `modeChange` | `PlaybackMode` | Detected mode changes (also emitted for YouTube: `'live'` or `'vod'`). |
| `capabilitiesChange` | `PlaybackCapabilities` | Capability flag changes. |
| `playbackError` | `string` | Actionable error string. |
| `protocolChange` | `string` | Protocol label updates (emits `'YouTube'` for YouTube URLs). |
| `streamDropped` | `void` | All candidate sources or reconnect attempts failed. |
| `autoMuted` | `void` | Browser blocked unmuted autoplay so player retried muted. |
| `playingChange` | `boolean` | `true` when `'playing'`, `false` on `'paused'`, `'ended'`, `'idle'`, `'error'`. |
| `shuffleToggle` | `void` | Shuffle control clicked. |
| `previousClick` | `void` | Previous control clicked. |
| `nextClick` | `void` | Next control clicked. |
| `repeatCycle` | `void` | Repeat control clicked. |
| `queueToggle` | `void` | Queue toggle control clicked. |

#### Content Projection Slots (`ng-content`)

| Slot Selector | Location | Notes |
| --- | --- | --- |
| `[coPlayerOverlay]` | Inside `.co-video-stage` above the hit layer | Watermarks, custom banners, or annotations. |
| `[coVideoQueueOverlay]` | Inside `.co-video-stage` above overlays, beneath controls | Used by `CoVideoPlaylistComponent` in `'overlay'` mode. |
| `[coPlayerActions]` | Right group of bottom controls bar (between quality menu and PiP) | Custom action buttons. |

#### Public Methods & Properties

| Member | Signature | Description |
| --- | --- | --- |
| `core` | `readonly MediaPlaybackCore` | Underlying playback engine and `core.snapshot()` signal. |
| `getMediaElement()` | `() => HTMLVideoElement \| null` | Exposes the underlying `<video>` element. |

#### Keyboard Shortcuts (non-YouTube, ignores `INPUT`/`TEXTAREA` focus)

| Key | Action |
| --- | --- |
| `Space` / `k` | Toggle play / pause (with center flash) |
| `m` | Toggle mute |
| `f` | Toggle fullscreen (when `capabilities.hasFullscreen`) |
| `ArrowLeft` / `j` | Seek backward `-5s` / `-10s` (when `capabilities.canSeek`) |
| `ArrowRight` / `l` | Seek forward `+5s` / `+10s` (when `capabilities.canSeek`) |
| `ArrowUp` / `ArrowDown` | Volume `+0.1` / `-0.1` |

#### YouTube Handling

When `parseYouTubeUrl(activeSource().src)` matches, `CoVideoPlayerComponent` detaches `MediaPlaybackCore`, hides `<video>`, and renders a privacy-enhanced `<iframe>` (`youtube-nocookie.com`) via `buildYouTubeEmbedUrl()` with `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"` and `referrerpolicy="strict-origin-when-cross-origin"`. Custom overlays and bottom controls are automatically hidden for YouTube embeds so YouTube's native player chrome stays uncluttered.

---

### `CoVideoPlaylistComponent` (`co-video-playlist`)

#### Metadata

| Property | Value |
| --- | --- |
| Selector | `co-video-playlist` |
| Standalone | `true` |
| Change Detection | `Default` (not explicitly overridden; signal-driven) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `[attr.title]="null"` |
| Internal Imports | `MatButtonModule`, `NgTemplateOutlet`, `CoBadge`, `CoIcon`, `CoVideoPlayerComponent` |
| Content Projection (`ng-content`) | None |
| DI Tokens / Providers | None (injects `PLATFORM_ID`, `DestroyRef`) |

#### Inputs & Models

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | `input()` | `string` | `'Video Playlist'` | Queue heading and fallback player title. |
| `showTitle` | `input()` | `boolean` | `true` | Forwarded to inner `<co-video-player>`. |
| `livePosition` | `input()` | `CoVideoLivePosition` | `'top-right'` | Forwarded to inner `<co-video-player>`. |
| `liveColor` | `input()` | `string \| null` | `null` | Custom LIVE badge color (`color-mix(..., 20%, transparent)` bg). |
| `items` | `model()` | `readonly CoVideoPlaylistItem[]` | `[]` | Two-way bindable mixed list of VOD, LIVE, LIVE-DVR, and YouTube items. |
| `activeItemId` | `model()` | `string \| null` | `null` | Two-way bindable active item ID. |
| `repeatMode` | `model()` | `CoVideoRepeatMode` | `'off'` | `'off' \| 'all' \| 'one'`. |
| `shuffleActive` | `model()` | `boolean` | `false` | Two-way bindable shuffle state. |
| `queueLayout` | `model()` | `CoVideoPlaylistLayout` | `'sidebar'` | `'sidebar'` beside the stage or `'overlay'` floating inside the player. |
| `queueOpen` | `model()` | `boolean` | `true` | Queue panel visibility. |
| `autoplay` | `input()` | `boolean` | `false` | Starts playback automatically. |
| `showControls` | `input()` | `boolean` | `true` | Forwarded to inner player. |
| `readOnly` | `input()` | `boolean` | `false` | Locks queue against adding, reordering, and removing items. |
| `allowAdd` | `input()` | `boolean` | `false` | Shows built-in form to add URLs (with Auto/VOD/LIVE/LIVE DVR mode selector). |
| `allowFileUpload` | `input()` | `boolean` | `true` | Shows local video picker (`accept="video/*,.mkv"`) when `allowAdd` is enabled. |
| `allowReorder` | `input()` | `boolean` | `true` | Enables drag-and-drop and up/down button reordering (including watched/offline items). |
| `allowRemove` | `input()` | `boolean` | `true` | Enables removing items. |
| `allowSkip` | `input()` | `boolean` | `true` | When `false`, locks unplayed items ahead until preceding items finish. |
| `maxVisibleItems` | `input()` | `number` | `5` | Max visible rows before scrolling (`--co-vpl-visible-items`). |
| `volume` | `input()` | `number` | `1` | Forwarded to inner player. |
| `muted` | `input()` | `boolean` | `false` | Forwarded to inner player. |
| `posterUrl` | `input()` | `string` | `''` | Forwarded to inner player. |
| `disablePictureInPicture` | `input()` | `boolean` | `false` | Forwarded to inner player. |
| `disableRemotePlayback` | `input()` | `boolean` | `false` | Forwarded to inner player. |
| `controlsList` | `input()` | `string \| null` | `null` | Forwarded to inner player. |
| `blurred` | `input()` | `boolean` | `false` | Forwarded to inner player. |
| `showDisabledPause` | `input()` | `boolean` | `false` | Forwarded to inner player. |
| `playbackRates` | `input()` | `readonly number[]` | `[0.5, 0.75, 1, 1.25, 1.5, 2]` | Forwarded to inner player. |
| `labels` | `input()` | `CoPlayerLabels` | `{}` | Localized UI labels. |
| `liveOptions` | `input()` | `MediaLiveOptions \| undefined` | `undefined` | Merged on top of fast-failover defaults (`maxReconnectAttempts: 1, reconnectBaseDelayMs: 800`). |
| `adapters` | `input()` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Custom protocol adapters. |
| `liveConnectivityCheck` | `input()` | `CoVideoLiveConnectivityChecker \| null` | `null` | Custom probe invoked before re-including LIVE items in `repeat = 'all'` cycles. Falls back to `HEAD` request (`2500 ms` abort timeout) on `healthCheckUrl \|\| source.src` (YouTube live URLs skip CORS `HEAD`). |
| `color` | `string \| null` *(hostDirective)* | `null` | Applies `CoColorDirective` theme variables to the host element. |

#### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `itemChange` | `CoVideoPlaylistItem` | Emitted when the active video changes. |
| `orderChange` | `readonly CoVideoPlaylistItem[]` | Emitted after adding, removing, or reordering items. |
| `filesAdded` | `readonly File[]` | Emitted when local video files are picked. |
| `liveSkipped` | `{ readonly item: CoVideoPlaylistItem; readonly reason: string }` | Emitted when a LIVE stream ends/drops (`'ended'`, `'connection-lost'`, or error message) or fails repeat-cycle check (`'offline-during-repeat'`). |

#### Public Methods

| Method | Signature | Description |
| --- | --- | --- |
| `toggleQueue()` | `() => void` | Toggles `queueOpen`. |
| `addItem(item)` | `(item: CoVideoPlaylistItem) => void` | Appends a single unique item. |
| `addItems(newItems)` | `(newItems: readonly CoVideoPlaylistItem[]) => void` | Appends multiple unique items. |
| `removeItem(id)` | `(id: string) => void` | Removes item by ID and selects a neighbor if it was active. |
| `selectItem(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | Selects item (defaults: `autoplay = true`, `bypassSkipGuard = false`). |
| `moveItem(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | Reorders item when reordering is enabled. |
| `toggleShuffle()` | `() => void` | Toggles `shuffleActive`. |
| `cycleRepeatMode()` | `() => void` | Cycles `repeatMode` (`off` → `all` → `one`). |
| `previous()` | `() => void` | Switches to previous video (wraps to end when `repeatMode === 'all'`). |
| `next(userTriggered?)` | `(userTriggered?: boolean) => Promise<void>` | Advances to next playable item, skipping offline LIVE items. |
| `retryLiveItem(id)` | `(id: string) => Promise<boolean>` | Re-runs connectivity probe for an offline LIVE item and updates status/notice. |
| `checkLiveConnectivity(item)` | `(item: CoVideoPlaylistItem) => Promise<boolean>` | Evaluates whether a LIVE item is online using `liveConnectivityCheck` or `HEAD` probe. |

---

### CSS Custom Properties

| Token | Component(s) | Fallback | Purpose |
| --- | --- | --- | --- |
| `--co-player-video-bg` | `CoVideoPlayerComponent` | `#1d1d1b` | Video stage background color. |
| `--co-player-bg` | `CoVideoPlaylistComponent` | `var(--co-surface-layer-1, #ffffff)` | Queue sidebar background (`rgba(24, 24, 23, 0.94)` in overlay mode). |
| `--co-player-surface` | `CoVideoPlaylistComponent` | `var(--co-surface-layer-2, #ecece9)` | Form inputs, count badge, hover/active row background. |
| `--co-player-border` | Both | `var(--co-border-subtle, #343430)` / `#deded9` | Outer border and divider color. |
| `--co-player-text` | `CoVideoPlaylistComponent` | `var(--co-text-primary, #1d1d1b)` | Primary text color. |
| `--co-player-text-muted` | `CoVideoPlaylistComponent` | `var(--co-text-secondary, #4a4a46)` | Secondary icons, index numbers, durations, notices. |
| `--co-player-accent` | Both | `var(--co-accent, #1652cc)` / `#5b93ff` | Focus ring, spinner, scrubber/volume fill, active row border, submit buttons. |
| `--co-player-accent-contrast` | `CoVideoPlaylistComponent` | `var(--co-accent-contrast, #f6f6f6)` | Text color on primary Add button. |
| `--co-player-radius` | Both | `var(--co-radius-md, 6px)` | Outer border radius (`0` in fullscreen/`fullViewport`). |
| `--co-player-live-color` | Both | `#fb7185` (video) / `#e11d48` (go-live hover) | LIVE badge color and Go Live dot (set via `[liveColor]`). |
| `--co-player-live-bg` | Both | `rgba(251, 113, 133, 0.2)` / `rgba(225, 29, 72, 0.24)` | LIVE badge background (derived from `[liveColor]`). |
| `--co-vpl-visible-items` | `CoVideoPlaylistComponent` | `5` | Controls max queue list height (set via `[maxVisibleItems]`). |

---

## Examples

### 1. Quick Start — VOD Video Player with Subtitles & Protection Flags

```ts
import { Component } from '@angular/core';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import type { MediaSource } from '@co-company/angular/media';

@Component({
  selector: 'app-training-video',
  standalone: true,
  imports: [CoVideoPlayerComponent],
  template: `
    <co-video-player
      title="Safety Orientation 2026"
      posterUrl="https://cdn.example.com/posters/safety.webp"
      [source]="videoSource"
      [disablePictureInPicture]="false"
      [disableRemotePlayback]="true"
      controlsList="nodownload"
      (playbackError)="onError($event)"
    />
  `,
})
export class TrainingVideoComponent {
  readonly videoSource: MediaSource = {
    src: 'https://cdn.example.com/videos/safety-2026.mp4',
    mimeType: 'video/mp4',
    mode: 'vod',
    subtitles: [
      {
        id: 'en',
        label: 'English',
        language: 'en',
        src: 'https://cdn.example.com/subs/safety-en.vtt',
        default: true,
      },
      {
        id: 'es',
        label: 'Español',
        language: 'es',
        src: 'https://cdn.example.com/subs/safety-es.vtt',
      },
    ],
  };

  onError(message: string): void {
    console.error(`[${Temporal.Now.instant().toString()}] Video error:`, message);
  }
}
```

### 2. Live Broadcast with HLS DVR, Fallback, Custom Badge Position & `[color]` Theming

```ts
import { Component } from '@angular/core';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import {
  createHlsJsAdapter,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-keynote-stage',
  standalone: true,
  imports: [CoVideoPlayerComponent],
  template: `
    <co-video-player
      title="Global Product Keynote"
      livePosition="top-left"
      color="#7c3aed"
      liveColor="#f97316"
      [sources]="streamCandidates"
      [adapters]="adapters"
      [autoplay]="true"
      [showDisabledPause]="true"
      (autoMuted)="notifyAutoMuted()"
      (protocolChange)="activeProtocol = $event"
    >
      <span
        coPlayerOverlay
        style="position:absolute;right:1rem;top:1rem;font-size:0.72rem;opacity:0.7;pointer-events:none;"
      >
        {{ broadcastDate }}
      </span>
    </co-video-player>
  `,
})
export class KeynoteStageComponent {
  readonly broadcastDate = Temporal.Now.plainDateISO().toString();
  activeProtocol = '';

  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly streamCandidates: readonly MediaSource[] = [
    {
      src: 'https://live.example.com/keynote/whep',
      protocol: 'webrtc',
      mode: 'live',
      isLive: true,
    },
    {
      src: 'https://cdn.example.com/keynote/master.m3u8',
      protocol: 'hls',
      mode: 'auto',
      isLive: true,
      dvrWindowSeconds: 3600,
    },
  ];

  notifyAutoMuted(): void {
    console.info('Autoplay started muted due to browser policy.');
  }
}
```

### 3. Mixed VOD + LIVE + YouTube Playlist with Custom Connectivity Checker

```ts
import { Component, signal } from '@angular/core';
import {
  CoVideoPlaylistComponent,
  type CoVideoLiveConnectivityChecker,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistLayout,
  type CoVideoRepeatMode,
} from '@co-company/angular/components/video';
import { createHlsJsAdapter } from '@co-company/angular/media';

@Component({
  selector: 'app-channel-hub',
  standalone: true,
  imports: [CoVideoPlaylistComponent],
  template: `
    <co-video-playlist
      title="Studio Channel Lineup"
      color="#2563eb"
      [(items)]="lineup"
      [(activeItemId)]="activeId"
      [(repeatMode)]="repeatMode"
      [(queueLayout)]="layout"
      [(queueOpen)]="queueOpen"
      [allowAdd]="true"
      [allowFileUpload]="true"
      [allowReorder]="true"
      [allowRemove]="true"
      [adapters]="adapters"
      [liveConnectivityCheck]="checkLiveStatus"
      (liveSkipped)="onLiveSkipped($event)"
    />
  `,
})
export class ChannelHubComponent {
  readonly activeId = signal<string | null>('ch-1');
  readonly repeatMode = signal<CoVideoRepeatMode>('all');
  readonly layout = signal<CoVideoPlaylistLayout>('sidebar');
  readonly queueOpen = signal<boolean>(true);
  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly lineup = signal<readonly CoVideoPlaylistItem[]>([
    {
      id: 'ch-1',
      title: 'Opening Keynote (VOD)',
      durationLabel: '18:45',
      source: { src: 'https://cdn.example.com/vod/keynote.mp4', mode: 'vod' },
    },
    {
      id: 'ch-2',
      title: 'Stage A Live Feed',
      healthCheckUrl: 'https://api.example.com/streams/stage-a/health',
      source: {
        src: 'https://cdn.example.com/live/stage-a.m3u8',
        protocol: 'hls',
        mode: 'live-dvr',
        isLive: true,
        dvrWindowSeconds: 1800,
      },
    },
    {
      id: 'ch-3',
      title: 'Highlights Reel (YouTube)',
      source: { src: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
    },
  ]);

  readonly checkLiveStatus: CoVideoLiveConnectivityChecker = async (item) => {
    const endpoint = item.healthCheckUrl;
    if (!endpoint) return true;
    const res = await fetch(endpoint, { cache: 'no-store' });
    if (!res.ok) return false;
    const payload = (await res.json()) as { online?: boolean };
    return Boolean(payload.online);
  };

  onLiveSkipped(ev: { readonly item: CoVideoPlaylistItem; readonly reason: string }): void {
    console.warn(`[${Temporal.Now.instant().toString()}] Skipped "${ev.item.title}": ${ev.reason}`);
  }
}
```

### 4. Privacy-Blurred Preview & Locked Sequential Training Queue

```html
<!-- Blurred/muted preview while user lacks entitlement -->
<co-video-player
  title="Premium Workshop Recording"
  [source]="workshopSource"
  [blurred]="!hasAccess()"
  [showTitle]="hasAccess()"
/>

<!-- Read-only playlist forcing sequential completion -->
<co-video-playlist
  title="Compliance Series"
  queueLayout="overlay"
  [items]="complianceVideos"
  [readOnly]="true"
  [allowSkip]="false"
  [maxVisibleItems]="4"
/>
```

> [!TIP]
> **Responsive & SSR notes:** `CoVideoPlayerComponent` adapts with `@container co-video-player` (`520px`, `460px`, `380px`) and short-landscape `@media (max-height: 520px)`. `CoVideoPlaylistComponent` switches from side-by-side grid to stacked layout at `@container co-vpl (max-width: 820px)`. Both components guard `document`, `fullscreenElement`, `pictureInPictureEnabled`, `fetch`, and `MediaPlaybackCore` attachment behind `isPlatformBrowser(inject(PLATFORM_ID))`.
