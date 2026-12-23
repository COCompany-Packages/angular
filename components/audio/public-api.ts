import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { CoBadge, CoIcon } from '@co-company/angular/components/ui';
import {
  MediaPlaybackCore,
  type CoPlayerLabels,
  type MediaLiveOptions,
  type MediaPlaybackEvent,
  type MediaProtocolAdapter,
  type MediaSource,
  type PlaybackCapabilities,
  type PlaybackMode,
  type PlaybackModeConfig,
  type PlaybackState,
} from '@co-company/angular/media';
import { formatDuration } from '@co-company/utils';

export type CoAudioPlayerLayout = 'card' | 'bar';

/**
 * Intelligent standalone Audio Player component supporting VOD, LIVE, and LIVE-DVR.
 * Controls adapt dynamically based on `PlaybackMode`, `PlaybackState`, and `PlaybackCapabilities`.
 * Switches cleanly between `card` and `bar` layouts without unmounting `<audio>`,
 * and supports optional header/artwork/metadata/action content projection slots.
 */
@Component({
  selector: 'co-audio-player',
  standalone: true,
  imports: [MatButtonModule, CoBadge, CoIcon],
  template: `
    <section
      class="co-audio-player"
      [class.co-audio-player--bar]="layout() === 'bar'"
      [attr.aria-label]="title() || 'Audio player'"
    >
      <audio #audioEl preload="metadata" [attr.controlsList]="controlsList()"></audio>

      <ng-content select="[coPlayerHeader]" />

      <div class="co-audio-header">
        <div class="co-audio-title-group">
          <div class="co-audio-artwork">
            @if (hasCustomArtwork()) {
              <ng-content select="[coPlayerArtwork]" />
            } @else {
              <co-icon
                [icon]="snap().detectedMode === 'vod' ? 'graphic_eq' : 'radio'"
                size="1.4rem"
                color="var(--co-player-accent, var(--co-accent, #0f6b57))"
              />
            }
          </div>
          <div class="co-audio-titles">
            <strong class="co-audio-title">{{
              title() || activeSource()?.title || 'Audio playback'
            }}</strong>
            @if (subtitle() || snap().protocolLabel) {
              <small class="co-audio-subtitle">{{ subtitle() || snap().protocolLabel }}</small>
            }
            <ng-content select="[coPlayerMeta]" />
          </div>
        </div>

        <div class="co-audio-badges">
          @if (snap().state === 'reconnecting') {
            <co-badge [text]="labels().reconnecting || 'RECONNECTING'" variant="warning" [pulse]="true" />
          } @else if (snap().state === 'buffering' || snap().state === 'loading') {
            <co-badge [text]="labels().buffering || 'BUFFERING'" variant="info" />
          } @else if (snap().detectedMode === 'live') {
            <co-badge [text]="labels().live || 'LIVE'" variant="live" data-testid="player-live-badge" />
          } @else if (snap().detectedMode === 'live-dvr') {
            <co-badge
              [text]="
                snap().isAtLiveEdge
                  ? labels().liveDvr || 'LIVE DVR'
                  : 'DVR -' + formatTime(snap().liveEdgeOffsetSeconds ?? 0)
              "
              [variant]="snap().isAtLiveEdge ? 'live' : 'warning'"
              data-testid="player-live-badge"
            />
          }
        </div>
      </div>

      @if (snap().capabilities.hasTimeline) {
        <div class="co-audio-timeline">
          <span class="co-time-label">{{ currentTimeLabel() }}</span>
          <input
            type="range"
            class="co-range"
            [attr.aria-label]="labels().position || 'Playback position'"
            [min]="snap().seekableStartSeconds"
            [max]="timelineMax()"
            [value]="snap().currentTimeSeconds"
            [disabled]="!snap().capabilities.canSeek"
            (input)="onSeekInput($event)"
          />
          @if (snap().capabilities.hasDuration && snap().durationSeconds !== null) {
            <span class="co-time-label">{{ formatTime(snap().durationSeconds!) }}</span>
          } @else if (snap().capabilities.hasDvrWindow) {
            <span class="co-time-label">{{ labels().live || 'LIVE' }}</span>
          }
        </div>
      }

      @if (showControls()) {
        <div class="co-audio-controls">
          <div class="co-controls-primary">
            @if (snap().capabilities.canSeek) {
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="labels().rewind || 'Rewind 10 seconds'"
                (click)="core.seekBy(-10)"
              >
                <co-icon icon="replay_10" />
              </button>
            }

            @if (snap().state === 'playing') {
              @if (snap().capabilities.canPause) {
                <button
                  mat-icon-button
                  type="button"
                  [attr.aria-label]="labels().pause || 'Pause'"
                  (click)="core.pause()"
                >
                  <co-icon icon="pause" />
                </button>
              } @else if (showDisabledPause()) {
                <button
                  mat-icon-button
                  type="button"
                  [disabled]="true"
                  [attr.aria-label]="labels().pauseDisabled || 'Pause disabled during live playback'"
                >
                  <co-icon icon="pause" />
                </button>
              }
            } @else {
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="labels().play || 'Play'"
                [disabled]="!snap().capabilities.canPlay"
                (click)="core.play()"
              >
                <co-icon icon="play_arrow" />
              </button>
            }

            @if (snap().capabilities.canStop && snap().state !== 'idle') {
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="labels().stop || 'Stop'"
                (click)="core.stop()"
              >
                <co-icon icon="stop" />
              </button>
            }

            @if (snap().capabilities.canSeek) {
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="labels().forward || 'Forward 10 seconds'"
                (click)="core.seekBy(10)"
              >
                <co-icon icon="forward_10" />
              </button>
            }

            @if (snap().capabilities.canGoLive && !snap().isAtLiveEdge) {
              <button mat-stroked-button type="button" class="co-go-live-btn" (click)="core.goLive()">
                {{ labels().goLive || 'Go Live' }}
              </button>
            }
          </div>

          <div class="co-controls-secondary">
            @if (snap().capabilities.canChangePlaybackRate) {
              <button
                mat-button
                type="button"
                [attr.aria-label]="labels().playbackSpeed || 'Playback speed'"
                (click)="cyclePlaybackRate()"
              >
                {{ snap().playbackRate }}x
              </button>
            }

            @if (snap().capabilities.hasVolumeControl) {
              <button
                mat-icon-button
                type="button"
                [attr.aria-label]="
                  snap().muted ? labels().unmute || 'Unmute' : labels().mute || 'Mute'
                "
                (click)="toggleMute()"
              >
                <co-icon [icon]="snap().muted || snap().volume === 0 ? 'volume_off' : 'volume_up'" />
              </button>
              <input
                type="range"
                class="co-volume-range"
                [attr.aria-label]="labels().volume || 'Volume'"
                min="0"
                max="1"
                step="0.05"
                [value]="snap().muted ? 0 : snap().volume"
                (input)="onVolumeInput($event)"
              />
            }

            <ng-content select="[coPlayerActions]" />
          </div>
        </div>
      }

      @if (snap().state === 'error' && snap().errorMessage) {
        <p class="co-player-error" role="alert">{{ snap().errorMessage }}</p>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-audio-player {
        display: flex;
        flex-direction: column;
        gap: var(--co-space-3, 0.75rem);
        padding: var(--co-space-4, 1rem);
        background: var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #e2e6ea));
        border-radius: var(--co-player-radius, var(--co-radius-md, 8px));
      }
      .co-audio-player--bar {
        padding: var(--co-space-2, 0.5rem) var(--co-space-4, 1rem);
      }
      .co-audio-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
      }
      .co-audio-title-group {
        display: flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
      }
      .co-audio-artwork {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .co-audio-titles {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .co-audio-title {
        font-size: 0.95rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-audio-subtitle {
        font-size: 0.75rem;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a525a));
      }
      .co-audio-timeline {
        display: flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-time-label {
        font-family: var(--co-font-mono, monospace);
        font-size: 0.75rem;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a525a));
        min-width: 44px;
      }
      .co-range {
        flex: 1;
        accent-color: var(--co-player-accent, var(--co-accent, #0f6b57));
      }
      .co-audio-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-controls-primary,
      .co-controls-secondary {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }
      .co-volume-range {
        width: 84px;
        accent-color: var(--co-player-accent, var(--co-accent, #0f6b57));
      }
      .co-go-live-btn {
        font-size: 0.75rem;
      }
      .co-player-error {
        margin: 0;
        font-size: 0.8rem;
        color: var(--co-status-error, #dc2626);
      }
    `,
  ],
})
export class CoAudioPlayerComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly audioEl = viewChild<ElementRef<HTMLAudioElement>>('audioEl');

  readonly source = input<MediaSource | null>(null);
  readonly sources = input<readonly MediaSource[] | null>(null);
  readonly mode = input<PlaybackModeConfig>('auto');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly layout = input<CoAudioPlayerLayout>('card');
  readonly autoplay = input<boolean>(false);
  readonly showControls = input<boolean>(true);
  readonly hasCustomArtwork = input<boolean>(false);
  readonly volume = input<number>(1);
  readonly muted = input<boolean>(false);
  readonly controlsList = input<string | null>(null);
  readonly showDisabledPause = input<boolean>(false);
  readonly reconnectKey = input<number>(0);
  readonly labels = input<CoPlayerLabels>({});
  readonly liveOptions = input<MediaLiveOptions | undefined>(undefined);
  readonly adapters = input<readonly MediaProtocolAdapter[] | undefined>(undefined);
  readonly playbackRates = input<readonly number[]>([0.75, 1, 1.25, 1.5, 2]);

  readonly mediaEvent = output<MediaPlaybackEvent>();
  readonly stateChange = output<PlaybackState>();
  readonly modeChange = output<PlaybackMode>();
  readonly capabilitiesChange = output<PlaybackCapabilities>();
  readonly playbackError = output<string>();
  readonly protocolChange = output<string>();
  readonly streamDropped = output<void>();
  readonly playingChange = output<boolean>();

  readonly core: MediaPlaybackCore;
  protected readonly snap = computed(() => this.core.snapshot());

  protected readonly resolvedSources = computed<readonly MediaSource[]>(() => {
    const list = this.sources();
    if (list && list.length > 0) return list;
    const single = this.source();
    return single ? [single] : [];
  });

  protected readonly activeSource = computed<MediaSource | null>(
    () => this.resolvedSources()[0] ?? null,
  );

  protected readonly timelineMax = computed(() => {
    const s = this.snap();
    if (s.durationSeconds !== null) return s.durationSeconds;
    if (s.seekableEndSeconds > s.seekableStartSeconds) return s.seekableEndSeconds;
    return 100;
  });

  protected readonly currentTimeLabel = computed(() => {
    const s = this.snap();
    if (s.detectedMode === 'live-dvr') {
      return s.isAtLiveEdge
        ? this.labels().live || 'LIVE'
        : `-${formatDuration(s.liveEdgeOffsetSeconds ?? 0)}`;
    }
    return formatDuration(s.currentTimeSeconds);
  });

  constructor() {
    this.core = new MediaPlaybackCore({
      mediaKind: 'audio',
      onEvent: (event) => {
        this.mediaEvent.emit(event);
        if (event.type === 'statechange') {
          const next = (event.payload as { current: PlaybackState }).current;
          this.stateChange.emit(next);
          if (next === 'playing') this.playingChange.emit(true);
          else if (next === 'paused' || next === 'ended' || next === 'idle' || next === 'error') {
            this.playingChange.emit(false);
          }
        } else if (event.type === 'modechange') {
          this.modeChange.emit((event.payload as { current: PlaybackMode }).current);
        } else if (event.type === 'capabilitieschange') {
          this.capabilitiesChange.emit(
            (event.payload as { capabilities: PlaybackCapabilities }).capabilities,
          );
        } else if (event.type === 'error') {
          this.playbackError.emit((event.payload as { message: string }).message);
        } else if (event.type === 'protocolchange') {
          this.protocolChange.emit((event.payload as { protocolLabel: string }).protocolLabel);
        } else if (event.type === 'streamdrop') {
          this.streamDropped.emit();
        }
      },
    });

    this.destroyRef.onDestroy(() => this.core.destroy());

    effect(() => {
      const opts = this.liveOptions();
      untracked(() => this.core.configureLiveOptions(opts));
    });

    effect(() => {
      const vol = this.volume();
      const isMuted = this.muted();
      untracked(() => {
        this.core.setVolume(vol);
        this.core.setMuted(isMuted);
      });
    });

    effect(() => {
      const el = this.audioEl()?.nativeElement;
      const list = this.resolvedSources();
      const modeCfg = this.mode();
      const shouldAutoplay = this.autoplay();
      const customAdapters = this.adapters();
      this.reconnectKey();
      if (!this.isBrowser || !el) return;
      untracked(() => {
        this.core.setAdapters(customAdapters);
        this.core.attachElement(el);
        void this.core.loadSources(list, { mode: modeCfg, autoplay: shouldAutoplay });
      });
    });
  }

  /** Exposes the underlying `<audio>` element for host integrations. */
  getMediaElement(): HTMLAudioElement | null {
    return this.audioEl()?.nativeElement ?? null;
  }

  protected formatTime(seconds: number): string {
    return formatDuration(seconds);
  }

  protected onSeekInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) this.core.seek(val);
  }

  protected onVolumeInput(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) this.core.setVolume(val);
  }

  protected toggleMute(): void {
    this.core.setMuted(!this.snap().muted);
  }

  protected cyclePlaybackRate(): void {
    const rates = this.playbackRates();
    if (rates.length === 0) return;
    const current = this.snap().playbackRate;
    const idx = rates.indexOf(current);
    const next = rates[(idx + 1) % rates.length] ?? 1;
    this.core.setPlaybackRate(next);
  }
}
