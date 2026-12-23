import { DOCUMENT, isPlatformBrowser } from '@angular/common';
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
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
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

/**
 * Intelligent standalone Video Player component supporting VOD, LIVE, and LIVE-DVR.
 * Controls adapt dynamically based on `PlaybackMode`, `PlaybackState`, and `PlaybackCapabilities`.
 * Supports optional overlay/action content projection slots, multi-source fallback,
 * standard HTML5 protection attributes, and customizable i18n labels.
 */
@Component({
  selector: 'co-video-player',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule, CoBadge, CoIcon],
  template: `
    <section
      #stageEl
      class="co-video-player"
      [class.co-video-player--full]="fullViewport()"
      [attr.aria-label]="title() || 'Video player'"
    >
      <div class="co-video-stage">
        <video
          #videoEl
          class="co-video-element"
          [class.is-blurred]="blurred()"
          playsinline
          preload="metadata"
          [disablePictureInPicture]="disablePictureInPicture()"
          [attr.disableRemotePlayback]="disableRemotePlayback() ? '' : null"
          [attr.controlsList]="controlsList()"
          [poster]="posterUrl() || activeSource()?.posterUrl || ''"
        >
          @for (track of activeSource()?.subtitles ?? []; track track.id) {
            <track
              kind="subtitles"
              [src]="track.src || ''"
              [srclang]="track.language"
              [label]="track.label"
              [default]="!!track.default"
            />
          }
        </video>

        <ng-content select="[coPlayerOverlay]" />

        <div class="co-video-overlay-top">
          <div class="co-video-meta">
            @if (title() || activeSource()?.title) {
              <strong class="co-video-title">{{ title() || activeSource()?.title }}</strong>
            }
            @if (snap().protocolLabel) {
              <span class="co-video-proto">{{ snap().protocolLabel }}</span>
            }
          </div>

          <div class="co-video-status">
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

        @if (snap().state === 'error' && snap().errorMessage) {
          <div class="co-video-error-banner" role="alert">
            <co-icon icon="error_outline" size="1.5rem" />
            <span>{{ snap().errorMessage }}</span>
          </div>
        }
      </div>

      @if (showControls()) {
        <div class="co-video-controls-bar">
          @if (snap().capabilities.hasTimeline) {
            <div class="co-video-timeline">
              <span class="co-time-label">{{ currentTimeLabel() }}</span>
              <input
                type="range"
                class="co-range"
                [attr.aria-label]="labels().position || 'Video playback position'"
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

          <div class="co-controls-row">
            <div class="co-controls-group">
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

            <div class="co-controls-group">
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

              @if (snap().capabilities.hasSubtitles) {
                <button
                  mat-icon-button
                  type="button"
                  [attr.aria-label]="
                    subtitlesEnabled()
                      ? labels().subtitlesDisable || 'Disable subtitles'
                      : labels().subtitlesEnable || 'Enable subtitles'
                  "
                  (click)="toggleSubtitles()"
                >
                  <co-icon [icon]="subtitlesEnabled() ? 'closed_caption' : 'subtitles'" />
                </button>
              }

              @if (snap().capabilities.hasQualitySelection) {
                <button
                  mat-icon-button
                  type="button"
                  [matMenuTriggerFor]="qualityMenu"
                  [attr.aria-label]="labels().quality || 'Video quality'"
                >
                  <co-icon icon="tune" />
                </button>
                <mat-menu #qualityMenu="matMenu">
                  @for (q of snap().qualities; track q.id) {
                    <button mat-menu-item type="button" (click)="core.setQuality(q.id)">
                      {{ q.label }}
                    </button>
                  }
                </mat-menu>
              }

              <ng-content select="[coPlayerActions]" />

              @if (snap().capabilities.hasFullscreen) {
                <button
                  mat-icon-button
                  type="button"
                  [attr.aria-label]="
                    isFullscreen()
                      ? labels().fullscreenExit || 'Exit fullscreen'
                      : labels().fullscreenEnter || 'Enter fullscreen'
                  "
                  (click)="toggleFullscreen()"
                >
                  <co-icon [icon]="isFullscreen() ? 'fullscreen_exit' : 'fullscreen'" />
                </button>
              }
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }
      .co-video-player {
        display: flex;
        flex-direction: column;
        background: var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #e2e6ea));
        border-radius: var(--co-player-radius, var(--co-radius-md, 8px));
        overflow: hidden;
      }
      .co-video-player--full {
        width: 100%;
        height: 100%;
        border: 0;
        border-radius: 0;
      }
      .co-video-player--full .co-video-stage {
        flex: 1;
        aspect-ratio: auto;
        min-height: 0;
      }
      .co-video-stage {
        position: relative;
        aspect-ratio: 16 / 9;
        background: var(--co-player-video-bg, #0b0d0f);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .co-video-element {
        width: 100%;
        height: 100%;
        object-fit: contain;
        transition: filter 180ms ease;
      }
      .co-video-element.is-blurred {
        filter: blur(22px) brightness(0.45);
      }
      .co-video-overlay-top {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--co-space-3, 0.75rem);
        background: linear-gradient(180deg, rgba(0, 0, 0, 0.65), transparent);
        color: #ffffff;
        pointer-events: none;
      }
      .co-video-meta {
        display: flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-video-title {
        font-size: 0.9rem;
      }
      .co-video-proto {
        font-size: 0.725rem;
        opacity: 0.85;
      }
      .co-video-error-banner {
        position: absolute;
        inset: auto 1rem 1rem 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.65rem 0.9rem;
        border-radius: var(--co-radius-sm, 4px);
        background: var(--co-status-error-bg, #fee2e2);
        color: var(--co-status-error, #dc2626);
        font-size: 0.85rem;
      }
      .co-video-controls-bar {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding: var(--co-space-2, 0.5rem) var(--co-space-3, 0.75rem);
      }
      .co-video-timeline {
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
      .co-controls-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-controls-group {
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
    `,
  ],
})
export class CoVideoPlayerComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly stageEl = viewChild<ElementRef<HTMLElement>>('stageEl');
  private readonly videoEl = viewChild<ElementRef<HTMLVideoElement>>('videoEl');

  readonly source = input<MediaSource | null>(null);
  readonly sources = input<readonly MediaSource[] | null>(null);
  readonly mode = input<PlaybackModeConfig>('auto');
  readonly title = input<string>('');
  readonly posterUrl = input<string>('');
  readonly autoplay = input<boolean>(false);
  readonly showControls = input<boolean>(true);
  readonly fullViewport = input<boolean>(false);
  readonly volume = input<number>(1);
  readonly muted = input<boolean>(false);
  readonly disablePictureInPicture = input<boolean>(false);
  readonly disableRemotePlayback = input<boolean>(false);
  readonly controlsList = input<string | null>(null);
  readonly blurred = input<boolean>(false);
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
  readonly autoMuted = output<void>();
  readonly playingChange = output<boolean>();

  readonly core: MediaPlaybackCore;
  protected readonly snap = computed(() => this.core.snapshot());
  protected readonly isFullscreen = signal<boolean>(false);
  protected readonly subtitlesEnabled = signal<boolean>(false);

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
      mediaKind: 'video',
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
        } else if (event.type === 'automuted') {
          this.autoMuted.emit();
        }
      },
    });

    if (this.isBrowser) {
      const onFsChange = () => this.isFullscreen.set(Boolean(this.document.fullscreenElement));
      this.document.addEventListener('fullscreenchange', onFsChange);
      this.destroyRef.onDestroy(() => {
        this.document.removeEventListener('fullscreenchange', onFsChange);
      });
    }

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
      const el = this.videoEl()?.nativeElement;
      const isBlurred = this.blurred();
      const isMuted = this.snap().muted;
      if (!el) return;
      const targetMuted = isMuted || isBlurred;
      if (el.muted !== targetMuted) {
        el.muted = targetMuted;
      }
    });

    effect(() => {
      const el = this.videoEl()?.nativeElement;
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

  /** Exposes the underlying `<video>` element for host integrations (e.g. PiP / focus guards). */
  getMediaElement(): HTMLVideoElement | null {
    return this.videoEl()?.nativeElement ?? null;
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

  protected toggleSubtitles(): void {
    const video = this.videoEl()?.nativeElement;
    if (!video || !video.textTracks || video.textTracks.length === 0) return;
    const next = !this.subtitlesEnabled();
    for (let i = 0; i < video.textTracks.length; i += 1) {
      const track = video.textTracks[i];
      if (track) track.mode = next && i === 0 ? 'showing' : 'disabled';
    }
    this.subtitlesEnabled.set(next);
  }

  protected toggleFullscreen(): void {
    if (!this.isBrowser) return;
    if (this.document.fullscreenElement && typeof this.document.exitFullscreen === 'function') {
      void this.document.exitFullscreen().catch(() => undefined);
      return;
    }
    const target = this.stageEl()?.nativeElement ?? this.videoEl()?.nativeElement;
    if (target && typeof target.requestFullscreen === 'function') {
      void target.requestFullscreen().catch(() => undefined);
    }
  }
}
