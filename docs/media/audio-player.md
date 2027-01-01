> **Language:** **English** | [Español](./audio-player.es.md) · [Package README](../../README.md)

# Audio Player (`CoAudioPlayerComponent`)

```ts
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioRepeatMode,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';
```

`CoAudioPlayerComponent` (`<co-audio-player>`) is a standalone smart audio player supporting VOD, LIVE, and LIVE-DVR streams with a dedicated artwork/custom-logo frame, an interactive acoustic waveform that cross-fades into a precision scrubber on hover/focus, unified capability-driven transport controls, built-in playlist management (URL + local file upload, drag-and-drop reordering, skip lock, shuffle/repeat, played-history dimming), and seamless switching between `card` and fixed/unpinned `bar` layouts without unmounting `<audio>`.

### When to use it
- Podcast episodes, music tracks, voice notes, or progressive MP3/AAC/WAV/FLAC/Opus files with decoded PCM waveform peaks (up to a `35 MB` client-side decode cap).
- Live Icecast/HTTP audio streams, HLS radio, or low-latency WebRTC WHEP audio feeds (real `AnalyserNode` frequency spectrum when playing a `MediaStream`, smooth animated oscillation fallback otherwise).
- Persistent site-wide bottom audio bars (`layout="bar"`, `docked="true"`) that expand to an inline card (`[(layout)]`) without interrupting playback.
- Guided or sequential audio queues where skipping ahead can be disabled (`[allowPlaylistSkip]="false"`).

---

## API Reference

### Exported Symbols

| Symbol | Kind | Entry Point | Description |
| --- | --- | --- | --- |
| `CoAudioPlayerComponent` | `class` (Component) | `@co-company/angular/components/audio` | Standalone audio player component (`co-audio-player`). |
| `CoAudioPlayerLayout` | `type` | `@co-company/angular/components/audio` | `'card' \| 'bar'` |
| `CoAudioRepeatMode` | `type` | `@co-company/angular/components/audio` | `'off' \| 'all' \| 'one'` |
| `CoAudioPlaylistItem` | `interface` *(re-exported)* | `@co-company/angular/media` | Playlist item contract (`id`, `title`, `subtitle?`, `artworkUrl?`, `durationLabel?`, `source`, `played?`). |

### Component Metadata

| Property | Value |
| --- | --- |
| Selector | `co-audio-player` |
| Standalone | `true` |
| Change Detection | `Default` (not explicitly overridden; state is driven by Angular signals) |
| Host Directives | `CoColorDirective` (exposes `[color]` input) |
| Host Bindings | `[attr.title]="null"` |
| Internal Imports | `MatButtonModule`, `CoBadge`, `CoIcon` |
| DI Tokens / Providers | None (injects `PLATFORM_ID`, `DestroyRef`) |
| Public Engine Property | `readonly core: MediaPlaybackCore` |

### Inputs & Models

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `source` | `input()` | `MediaSource \| null` | `null` | Single media source. Ignored when a `playlist` track is active or `sources` is non-empty. |
| `sources` | `input()` | `readonly MediaSource[] \| null` | `null` | Ordered candidate sources for fallback (e.g. WebRTC → HLS). |
| `mode` | `input()` | `PlaybackModeConfig` | `'auto'` | Requested playback mode (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `title` | `input()` | `string` | `''` | Player title (`aria-label` and fallback when active track has no title). |
| `subtitle` | `input()` | `string` | `''` | Subtitle fallback (overridden by active track `subtitle`, falls back to `protocolLabel`). |
| `artworkUrl` | `input()` | `string` | `''` | Cover artwork URL fallback (overridden by active track `artworkUrl`). |
| `artworkAlt` | `input()` | `string` | `''` | Alt text for the artwork `<img>`. |
| `liveColor` | `input()` | `string \| null` | `null` | Custom CSS color for `--co-player-live-color` and derived `color-mix(..., 20%, transparent)` `--co-player-live-bg`. |
| `layout` | `model()` | `CoAudioPlayerLayout` | `'card'` | Two-way bindable layout mode (`'card'` or `'bar'`). |
| `docked` | `model()` | `boolean \| null` | `null` | Fixes the `bar` player to the bottom of the viewport. Defaults to `true` when `layout === 'bar'` and `false` when `layout === 'card'`. |
| `allowLayoutToggle` | `input()` | `boolean` | `true` | Shows the button toggling between `card` and `bar` layouts. |
| `allowDockToggle` | `input()` | `boolean` | `true` | Shows the pin button in `bar` layout to fix/unfix the bar at the viewport bottom. |
| `autoplay` | `input()` | `boolean` | `false` | Attempts playback automatically upon loading sources. |
| `showControls` | `input()` | `boolean` | `true` | Shows or hides the transport and utility controls zones. |
| `playlistMode` | `input()` | `boolean` | `false` | Forces playlist mode even before items are added (enabled automatically when `playlist().length > 0`). |
| `playlist` | `model()` | `readonly CoAudioPlaylistItem[]` | `[]` | Two-way bindable array of playlist tracks. |
| `activeTrackId` | `model()` | `string \| null` | `null` | Two-way bindable ID of the active track. |
| `playlistOpen` | `model()` | `boolean` | `true` | Two-way bindable visibility of the inline queue or floating docked drawer. |
| `playlistReadOnly` | `input()` | `boolean` | `false` | Locks the playlist against adding, reordering, and removing items. |
| `allowPlaylistAdd` | `input()` | `boolean` | `false` | Shows the built-in URL form inside the queue panel/drawer. |
| `allowPlaylistFileUpload` | `input()` | `boolean` | `true` | Shows the local audio file picker when `allowPlaylistAdd` is enabled (`accept="audio/*"`). |
| `allowPlaylistReorder` | `input()` | `boolean` | `true` | Enables drag-and-drop and up/down button reordering (including played items). |
| `allowPlaylistRemove` | `input()` | `boolean` | `true` | Enables removing items from the queue. |
| `allowPlaylistSkip` | `input()` | `boolean` | `true` | When `false`, locks unplayed tracks ahead until preceding tracks finish playing. |
| `playlistTitle` | `input()` | `string` | `'Playlist'` | Heading label for the queue panel/drawer. |
| `maxVisibleItems` | `input()` | `number` | `5` | Maximum visible queue rows before scrolling (`--co-queue-visible-items`). |
| `showShuffle` | `input()` | `boolean` | `true` | Shows shuffle button when in VOD playlist mode with `allowPlaylistSkip` enabled. |
| `showRepeat` | `input()` | `boolean` | `true` | Shows repeat cycle button (`off` → `all` → `one`) in VOD mode. |
| `hasPrevious` | `input()` | `boolean` | `false` | Enables previous button in single-track mode (otherwise seeks `-10s` if clicked when seekable). |
| `hasNext` | `input()` | `boolean` | `false` | Enables next button in single-track mode (otherwise seeks `+10s` if clicked when seekable). |
| `hasCustomArtwork` | `input()` | `boolean` | `false` | Projects `[coPlayerArtwork]` slot instead of `<img>` or fallback `<co-icon>`. |
| `waveform` | `input()` | `boolean` | `true` | Renders the 52-bar waveform (real PCM peaks for non-HLS/DASH VOD, live `AnalyserNode` spectrum for WebRTC `MediaStream`, or deterministic acoustic fallback). |
| `waveformBars` | `input()` | `readonly number[] \| null` | `null` | Optional precomputed normalized peaks (`0..1`, clamped to `[0.14, 1]`), bypassing client-side decoding. |
| `volume` | `input()` | `number` | `1` | Initial/controlled volume (`0..1`). |
| `muted` | `input()` | `boolean` | `false` | Initial/controlled mute state. |
| `controlsList` | `input()` | `string \| null` | `null` | Passed to `<audio [attr.controlsList]>`. |
| `showDisabledPause` | `input()` | `boolean` | `false` | Renders a disabled pause button when a live stream does not permit pause. |
| `reconnectKey` | `input()` | `number` | `0` | Incrementing this value forces a fresh source reload. |
| `labels` | `input()` | `CoPlayerLabels` | `{}` | Localized UI labels and ARIA strings. |
| `liveOptions` | `input()` | `MediaLiveOptions \| undefined` | `undefined` | Runtime live/DVR detection and reconnection configuration. |
| `adapters` | `input()` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Custom protocol adapter array passed to `core.setAdapters()`. |
| `playbackRates` | `input()` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Speed steps cycled by the playback rate pill button. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Applies theme color custom properties to the host element. |

### Outputs

| Name | Payload Type | Description |
| --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | Every raw event emitted by `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | Emitted on playback lifecycle transitions. |
| `modeChange` | `PlaybackMode` | Emitted when detected mode changes (`vod` / `live` / `live-dvr`). |
| `capabilitiesChange` | `PlaybackCapabilities` | Emitted when runtime capabilities change. |
| `playbackError` | `string` | Emitted with human-readable error message. |
| `protocolChange` | `string` | Emitted when protocol label updates (e.g. `'MP3'`, `'HLS Live'`, `'WebRTC Audio'`). |
| `streamDropped` | `void` | Emitted when all candidate sources or reconnect attempts fail. |
| `playingChange` | `boolean` | Emits `true` on `'playing'`, `false` on `'paused'`, `'ended'`, `'idle'`, or `'error'`. |
| `previousTrack` | `void` | Emitted when the previous button is clicked. |
| `nextTrack` | `void` | Emitted when the next button is clicked (when enabled). |
| `shuffleChange` | `boolean` | Emitted when shuffle toggles. |
| `repeatModeChange` | `CoAudioRepeatMode` | Emitted when repeat mode cycles (`'off' \| 'all' \| 'one'`). |
| `trackChange` | `CoAudioPlaylistItem` | Emitted when switching active playlist track. |
| `playlistOrderChange` | `readonly CoAudioPlaylistItem[]` | Emitted after adding, removing, or reordering tracks. |
| `filesAdded` | `readonly File[]` | Emitted when local audio files are chosen via the built-in file picker. |

### Content Projection Slots (`ng-content`)

| Slot Selector | Location | Notes |
| --- | --- | --- |
| `[coPlayerHeader]` | Top of `.co-audio-player`, above `.co-audio-body` | Ideal for custom breadcrumbs, tags, or notices. |
| `[coPlayerArtwork]` | Inside `.co-audio-artwork` | Only projected when `[hasCustomArtwork]="true"`. |
| `[coPlayerMeta]` | Inside `.co-audio-titles` under subtitle | Good for episode date, bitrate, or host badges. |
| `[coPlayerActions]` | Inside `.co-controls-secondary` between rate pill and volume | Good for favorite, share, or download icon buttons. |

### Public Methods & Properties

| Member | Signature | Description |
| --- | --- | --- |
| `core` | `readonly MediaPlaybackCore` | Exposes the underlying engine and `core.snapshot()` signal. |
| `getMediaElement()` | `() => HTMLAudioElement \| null` | Returns the native `<audio>` element reference. |
| `toggleLayout()` | `() => void` | Toggles `layout` between `'card'` and `'bar'`. |
| `setLayout(next)` | `(next: CoAudioPlayerLayout) => void` | Sets `layout` explicitly without interrupting playback. |
| `toggleDocked()` | `() => void` | Toggles `docked` state for the `'bar'` layout. |
| `setDocked(pinned)` | `(pinned: boolean) => void` | Pins (`true`) or unpins (`false`) the bottom bar. |
| `addTrack(item)` | `(item: CoAudioPlaylistItem) => void` | Appends a track (ignores duplicate IDs) and emits `playlistOrderChange`. |
| `addTracks(items)` | `(items: readonly CoAudioPlaylistItem[]) => void` | Appends multiple unique tracks and selects the first if none is active. |
| `removeTrack(id)` | `(id: string) => void` | Removes track by ID, selects neighbor if active, emits `trackChange` and `playlistOrderChange`. |
| `selectTrack(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | Switches active track (defaults: `autoplay = true`, `bypassSkipGuard = false`). |
| `moveTrack(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | Moves any track (including played ones) when reordering is enabled. |
| `markTrackPlayed(id, played?)` | `(id: string, played?: boolean) => void` | Marks/unmarks a track as played (default `played = true`). |
| `clearPlayedHistory()` | `() => void` | Resets played dimming across all playlist tracks. |

> [!NOTE]
> Local file blob URLs created via the built-in file picker are tracked internally and automatically revoked with `URL.revokeObjectURL()` in `DestroyRef.onDestroy()`.

### CSS Custom Properties

| Token | Fallback | Purpose |
| --- | --- | --- |
| `--co-player-bg` | `var(--co-surface-layer-1, #ffffff)` | Player card, bar, and drawer background. |
| `--co-player-surface` | `var(--co-surface-layer-2, #ecece9)` | Artwork frame, pill, input, and active row surface. |
| `--co-player-border` | `var(--co-border-subtle, #deded9)` (`#343430` when docked) | Border color for player, divider, and drawer. |
| `--co-player-text` | `var(--co-text-primary, #1d1d1b)` | Primary foreground text color. |
| `--co-player-text-muted` | `var(--co-text-secondary, #4a4a46)` | Subtitle, timestamps, inactive transport icons, and queue metadata. |
| `--co-player-accent` | `var(--co-accent, #1652cc)` | Play button, played waveform bars, scrubber progress/thumb, and active states. |
| `--co-player-accent-contrast` | `var(--co-accent-contrast, #f6f6f6)` | Icon/text color on top of `--co-player-accent`. |
| `--co-player-radius` | `var(--co-radius-md, 6px)` | Outer border radius (`0` when docked). |
| `--co-player-artwork-size` | `108px` | Artwork square width in `card` layout. |
| `--co-player-artwork-bar-size` | `56px` | Artwork square size in `bar` layout. |
| `--co-player-live-color` | `var(--co-status-live, #e11d48)` | LIVE badge text/dot and Go Live indicator (set via `[liveColor]`). |
| `--co-player-live-bg` | `rgba(225, 29, 72, 0.14)` | LIVE badge background (`color-mix(in srgb, <liveColor> 20%, transparent)`). |
| `--co-queue-visible-items` | `5` | Controls max queue list height (set via `[maxVisibleItems]`). |

---

## Examples

### 1. Quick Start — VOD Audio Card with Precomputed Waveform Peaks

```ts
import { Component } from '@angular/core';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import type { MediaSource } from '@co-company/angular/media';

@Component({
  selector: 'app-episode-card',
  standalone: true,
  imports: [CoAudioPlayerComponent],
  template: `
    <co-audio-player
      title="Engineering Weekly — Episode 18"
      subtitle="Distributed Systems & Edge Caching"
      artworkUrl="https://cdn.example.com/covers/ep-18.webp"
      [source]="episode"
      [waveformBars]="peaks"
      (playingChange)="onPlaying($event)"
    />
  `,
})
export class EpisodeCardComponent {
  readonly episode: MediaSource = {
    src: 'https://cdn.example.com/audio/ep-18.mp3',
    mimeType: 'audio/mpeg',
    mode: 'vod',
  };

  readonly peaks = [
    0.22, 0.38, 0.61, 0.85, 0.74, 0.49, 0.66, 0.92, 0.71, 0.55,
    0.44, 0.68, 0.88, 0.95, 0.62, 0.47, 0.35, 0.59, 0.77, 0.64,
  ];

  onPlaying(isPlaying: boolean): void {
    console.info(`Playback ${isPlaying ? 'started' : 'stopped'} at ${Temporal.Now.instant().toString()}`);
  }
}
```

### 2. Persistent Docked Bottom Bar with Playlist & Local Uploads

```ts
import { Component, signal } from '@angular/core';
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';

@Component({
  selector: 'app-music-workspace',
  standalone: true,
  imports: [CoAudioPlayerComponent],
  template: `
    <co-audio-player
      [(layout)]="layout"
      [(docked)]="docked"
      [(playlist)]="tracks"
      [(activeTrackId)]="activeId"
      [(playlistOpen)]="queueOpen"
      playlistTitle="Up Next"
      [allowPlaylistAdd]="true"
      [allowPlaylistFileUpload]="true"
      [allowPlaylistReorder]="true"
      [allowPlaylistRemove]="true"
      [maxVisibleItems]="6"
      (filesAdded)="onFilesAdded($event)"
      (trackChange)="onTrackChange($event)"
    />
  `,
})
export class MusicWorkspaceComponent {
  readonly layout = signal<CoAudioPlayerLayout>('bar');
  readonly docked = signal<boolean>(true);
  readonly queueOpen = signal<boolean>(false);
  readonly activeId = signal<string | null>('trk-1');
  readonly tracks = signal<readonly CoAudioPlaylistItem[]>([
    {
      id: 'trk-1',
      title: 'Midnight Horizon',
      subtitle: 'Cobalt Quartet · 2026',
      durationLabel: '03:42',
      source: { src: 'https://cdn.example.com/music/midnight.mp3', mode: 'vod' },
    },
    {
      id: 'trk-2',
      title: 'Glass Corridor',
      subtitle: 'Cobalt Quartet · 2026',
      durationLabel: '04:18',
      source: { src: 'https://cdn.example.com/music/corridor.flac', mode: 'vod' },
    },
  ]);

  onFilesAdded(files: readonly File[]): void {
    console.info(`Added ${files.length} local file(s) on ${Temporal.Now.plainDateISO().toString()}`);
  }

  onTrackChange(item: CoAudioPlaylistItem): void {
    console.info('Now playing:', item.title);
  }
}
```

### 3. Live Radio Stream with Fallback, Custom Artwork Slot, i18n Labels & `[color]` Theming

```ts
import { Component } from '@angular/core';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoIcon } from '@co-company/angular/components/ui';
import {
  createHlsJsAdapter,
  type CoPlayerLabels,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-live-radio',
  standalone: true,
  imports: [CoAudioPlayerComponent, CoIcon],
  template: `
    <co-audio-player
      title="Campus FM 98.7"
      subtitle="Live Studio Broadcast"
      color="#0d9488"
      liveColor="#f43f5e"
      [hasCustomArtwork]="true"
      [sources]="radioSources"
      [adapters]="adapters"
      [showDisabledPause]="true"
      [labels]="esLabels"
    >
      <div coPlayerArtwork class="station-emblem" style="display:grid;place-items:center;width:100%;height:100%;">
        <co-icon icon="podcasts" size="2.2rem" color="var(--co-player-accent)" />
      </div>
      <span coPlayerMeta style="font-size:0.7rem;opacity:0.75;">Updated {{ updatedDate }}</span>
      <button coPlayerActions type="button" aria-label="Share stream" (click)="share()">
        <co-icon icon="share" size="1.05rem" />
      </button>
    </co-audio-player>
  `,
})
export class LiveRadioComponent {
  readonly updatedDate = Temporal.Now.plainDateISO().toString();
  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly radioSources: readonly MediaSource[] = [
    {
      src: 'https://radio.example.com/studio/whep',
      protocol: 'webrtc',
      mode: 'live',
      isLive: true,
    },
    {
      src: 'https://radio.example.com/studio/stream.m3u8',
      protocol: 'hls',
      mode: 'live',
      isLive: true,
    },
  ];

  readonly esLabels: CoPlayerLabels = {
    live: 'EN VIVO',
    reconnecting: 'RECONECTANDO',
    buffering: 'CARGANDO',
    play: 'Reproducir',
    pauseDisabled: 'Pausa deshabilitada en directo',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
  };

  share(): void {
    console.info('Share clicked at', Temporal.Now.zonedDateTimeISO().toString());
  }
}
```

### 4. Sequential Course Audio Queue (Skip Locked & Read-Only)

```html
<co-audio-player
  title="Onboarding Audio Modules"
  [playlist]="modules"
  [playlistReadOnly]="true"
  [allowPlaylistSkip]="false"
  [showShuffle]="false"
  [maxVisibleItems]="4"
/>
```

> [!TIP]
> **Responsive & SSR behavior:** `card` and unpinned `bar` layouts adapt via CSS container queries (`@container co-audio-player` at `860px`, `520px`, and `360px`). Docked fixed bars use viewport `@media` queries (`860px`, `640px`, `380px`, and landscape `max-height: 500px`). On SSR, `<audio>` renders cleanly without attaching `MediaPlaybackCore`, decoding waveforms, or touching `AudioContext` until running in the browser (`isPlatformBrowser`).
