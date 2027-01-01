import { CoColorDirective } from '@co-company/angular/directives';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectorRef,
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
import { DomSanitizer, type SafeResourceUrl } from '@angular/platform-browser';
import { CO_MEDIA_CONFIG } from '@co-company/angular';
import { CoBadge, CoIcon, CoMenu, type CoMenuItem } from '@co-company/angular/components/ui';
import {
  buildYouTubeEmbedUrl,
  MediaPlaybackCore,
  parseYouTubeUrl,
  type CoPlayerLabels,
  type MediaLiveOptions,
  type MediaPlaybackEvent,
  type MediaProtocolAdapter,
  type MediaSource,
  type PlaybackCapabilities,
  type PlaybackMode,
  type PlaybackModeConfig,
  type PlaybackState,
  type YouTubeSourceInfo,
} from '@co-company/angular/media';
import { formatDuration } from '@co-company/utils';

const CONTROLS_HIDE_DELAY_MS = 2_600;

export type CoVideoLivePosition = 'top-right' | 'top-left' | 'bottom-controls';

/**
 * Intelligent standalone Video Player component supporting VOD, LIVE, and LIVE-DVR.
 * Features a modern YouTube-inspired transparent floating overlay over the video stage,
 * dynamic capability-driven controls, auto-hiding chrome during active playback,
 * keyboard shortcuts, multi-source fallback, protection attributes, and i18n labels.
 */
@Component({
  selector: 'co-video-player',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatButtonModule, CoBadge, CoIcon, CoMenu],
  host: { '[attr.title]': 'null' },
  template: `
    <section
      #stageEl
      class="co-video-player"
      [class.co-video-player--full]="fullViewport()"
      [class.co-video-player--fullscreen]="isFullscreen()"
      [class.co-video-player--youtube]="!!youtubeInfo()"
      [class.co-video-player--chrome-hidden]="!chromeVisible()"
      [style.--co-player-live-color]="resolvedLiveColor() || null"
      [style.--co-player-live-bg]="liveBgStyle()"
      [attr.aria-label]="title() || 'Video player'"
      tabindex="0"
      (pointermove)="onPointerActivity($event)"
      (mousemove)="onPointerActivity($event)"
      (mouseenter)="onPointerActivity()"
      (mouseleave)="onPointerLeave()"
      (touchstart)="onPointerActivity()"
      (focusin)="onPointerActivity()"
      (keydown)="onKeydown($event)"
    >
      <div class="co-video-stage">
        @if (safeYoutubeUrl(); as ytUrl) {
          <iframe
            class="co-video-youtube-frame"
            [class.is-blurred]="blurred()"
            [src]="ytUrl"
            [title]="title() || activeSource()?.title || 'YouTube video player'"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        }

        <video
          #videoEl
          class="co-video-element"
          [hidden]="!!safeYoutubeUrl()"
          [class.is-blurred]="blurred()"
          playsinline
          preload="metadata"
          [disablePictureInPicture]="resolvedDisablePictureInPicture()"
          [attr.disableRemotePlayback]="resolvedDisableRemotePlayback() ? '' : null"
          [attr.controlsList]="resolvedControlsList()"
          [poster]="resolvedPosterUrl() || activeSource()?.posterUrl || ''"
        >
          @for (track of activeSource()?.subtitles ?? []; track track.id) {
            <track
              kind="subtitles"
              [src]="track.src || ''"
              [srclang]="track.language"
              [label]="track.label"
              [default]="!!track.default"
              (load)="onTrackLoad($event)"
              (error)="onTrackError($event)"
            />
          }
        </video>

        <!-- Transparent interaction layer above <video> so GPU fullscreen video never swallows pointer events -->
        @if (!youtubeInfo()) {
          <div
            class="co-video-hit-layer"
            aria-hidden="true"
            (pointermove)="onPointerActivity()"
            (mousemove)="onPointerActivity()"
            (pointerdown)="onPointerActivity()"
            (click)="onStageClick()"
            (dblclick)="toggleFullscreen()"
          ></div>
        }

        <ng-content select="[coPlayerOverlay]" />

        <!-- Top transparent scrim -->
        @if (!youtubeInfo() && showTopOverlay()) {
          <div
            class="co-video-overlay-top"
            [class.co-video-overlay-top--live-left]="resolvedLivePosition() === 'top-left'"
          >
            <div class="co-video-meta">
              @if (resolvedLivePosition() === 'top-left' && hasLiveStatusBadge()) {
                <span class="co-video-live-badge" data-live-pos="top-left">
                  @if (snap().detectedMode === 'live') {
                    <co-badge
                      [text]="resolvedLabels().live || 'LIVE'"
                      variant="live"
                      data-testid="player-live-badge"
                    />
                  } @else if (snap().detectedMode === 'live-dvr') {
                    <co-badge
                      [text]="
                        snap().isAtLiveEdge
                          ? resolvedLabels().liveDvr || 'LIVE DVR'
                          : 'DVR -' + formatTime(snap().liveEdgeOffsetSeconds ?? 0)
                      "
                      [variant]="snap().isAtLiveEdge ? 'live' : 'warning'"
                      data-testid="player-live-badge"
                    />
                  }
                </span>
              }
              @if (showTitle() && (title() || activeSource()?.title)) {
                <strong class="co-video-title">{{ title() || activeSource()?.title }}</strong>
              }
              @if (showTitle() && snap().protocolLabel) {
                <span class="co-video-proto">{{ snap().protocolLabel }}</span>
              }
            </div>

            <div class="co-video-status">
              @if (snap().state === 'reconnecting') {
                <co-badge
                  [text]="resolvedLabels().reconnecting || 'RECONNECTING'"
                  variant="warning"
                  [pulse]="true"
                />
              } @else if (snap().state === 'buffering' || snap().state === 'loading') {
                <co-badge [text]="resolvedLabels().buffering || 'BUFFERING'" variant="info" />
              } @else if (resolvedLivePosition() === 'top-right' && snap().detectedMode === 'live') {
                <span class="co-video-live-badge" data-live-pos="top-right">
                  <co-badge
                    [text]="resolvedLabels().live || 'LIVE'"
                    variant="live"
                    data-testid="player-live-badge"
                  />
                </span>
              } @else if (resolvedLivePosition() === 'top-right' && snap().detectedMode === 'live-dvr') {
                <span class="co-video-live-badge" data-live-pos="top-right">
                  <co-badge
                    [text]="
                      snap().isAtLiveEdge
                        ? resolvedLabels().liveDvr || 'LIVE DVR'
                        : 'DVR -' + formatTime(snap().liveEdgeOffsetSeconds ?? 0)
                    "
                    [variant]="snap().isAtLiveEdge ? 'live' : 'warning'"
                    data-testid="player-live-badge"
                  />
                </span>
              }
            </div>
          </div>
        }

        @if (!youtubeInfo()) {

          <!-- Center indicator: buffering ring, initial/ended play button, or brief YouTube-style flash -->
          @if (!blurred() && snap().state !== 'error') {
            @if (snap().state === 'buffering' || snap().state === 'loading') {
              <div class="co-video-center-indicator" aria-hidden="true">
                <span class="co-video-spinner"></span>
              </div>
            } @else if (centerFlash(); as flash) {
              <div class="co-video-center-flash" [attr.data-flash]="flash" aria-hidden="true">
                @switch (flash) {
                  @case ('play') {
                    <co-icon icon="play_arrow" size="2.25rem" color="#f6f6f6" />
                  }
                  @case ('pause') {
                    <co-icon icon="pause" size="2.25rem" color="#f6f6f6" />
                  }
                  @case ('rewind') {
                    <co-icon icon="replay_5" size="2rem" color="#f6f6f6" />
                  }
                  @case ('forward') {
                    <co-icon icon="forward_5" size="2rem" color="#f6f6f6" />
                  }
                }
              </div>
            } @else if (
              (snap().state === 'idle' || snap().state === 'ready' || snap().state === 'ended') &&
              snap().capabilities.canPlay
            ) {
              <button
                type="button"
                class="co-video-center-play"
                [attr.aria-label]="resolvedLabels().play || 'Play'"
                (click)="onPlayClick()"
              >
                <co-icon icon="play_arrow" size="2.25rem" color="#f6f6f6" />
              </button>
            }
          }

          @if (snap().state === 'error' && snap().errorMessage) {
            <div class="co-video-error-banner" role="alert">
              <co-icon icon="error_outline" size="1.35rem" />
              <span>{{ snap().errorMessage }}</span>
            </div>
          }
        }

        <ng-content select="[coVideoQueueOverlay]" />

        <!-- Modern YouTube-style transparent bottom controls overlay -->
        @if (showControls() && !youtubeInfo()) {
          <div
            class="co-video-controls-bar"
            (mouseenter)="onControlsHoverChange(true)"
            (mouseleave)="onControlsHoverChange(false)"
            (click)="$event.stopPropagation()"
          >
            @if (snap().capabilities.hasTimeline) {
              <div class="co-video-timeline co-yt-scrubber">
                <div class="co-yt-track-bg" aria-hidden="true">
                  <div class="co-yt-track-buffered" [style.width.%]="bufferedPercent()"></div>
                  <div class="co-yt-track-played" [style.width.%]="playedPercent()"></div>
                  <div class="co-yt-thumb" [style.left.%]="playedPercent()"></div>
                </div>
                <input
                  type="range"
                  class="co-range co-yt-range-input"
                  [attr.aria-label]="resolvedLabels().position || 'Video playback position'"
                  [min]="snap().seekableStartSeconds"
                  [max]="timelineMax()"
                  [step]="0.25"
                  [value]="snap().currentTimeSeconds"
                  [disabled]="!snap().capabilities.canSeek"
                  (input)="onSeekInput($event)"
                />
              </div>
            }

            <div class="co-controls-row">
              <div class="co-controls-group">
                @if (showPlaylistControls()) {
                  @if (showShuffleControl()) {
                    <button
                      mat-icon-button
                      type="button"
                      class="co-overlay-btn co-video-pl-extra"
                      [class.co-overlay-btn--active]="shuffleActive()"
                      [disabled]="shuffleDisabled()"
                      [attr.aria-pressed]="shuffleActive()"
                      [attr.aria-label]="resolvedLabels().shuffle || 'Shuffle'"
                      [attr.title]="resolvedLabels().shuffle || 'Shuffle'"
                      (click)="shuffleToggle.emit()"
                    >
                      <co-icon icon="shuffle" size="1.1rem" />
                    </button>
                  }
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    [disabled]="previousDisabled()"
                    [attr.aria-label]="resolvedLabels().previous || 'Previous video'"
                    [attr.title]="resolvedLabels().previous || 'Previous video'"
                    (click)="previousClick.emit()"
                  >
                    <co-icon icon="skip_previous" size="1.25rem" />
                  </button>
                }

                @if (snap().state === 'playing') {
                  @if (snap().capabilities.canPause) {
                    <button
                      mat-icon-button
                      type="button"
                      class="co-overlay-btn"
                      [attr.aria-label]="resolvedLabels().pause || 'Pause'"
                      (click)="onPauseClick()"
                    >
                      <co-icon icon="pause" />
                    </button>
                  } @else if (showDisabledPause()) {
                    <button
                      mat-icon-button
                      type="button"
                      class="co-overlay-btn"
                      [disabled]="true"
                      [attr.aria-label]="
                        resolvedLabels().pauseDisabled || 'Pause disabled during live playback'
                      "
                    >
                      <co-icon icon="pause" />
                    </button>
                  }
                } @else {
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    [attr.aria-label]="resolvedLabels().play || 'Play'"
                    [disabled]="!snap().capabilities.canPlay"
                    (click)="onPlayClick()"
                  >
                    <co-icon icon="play_arrow" />
                  </button>
                }

                @if (showPlaylistControls()) {
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    [disabled]="nextDisabled()"
                    [attr.aria-label]="resolvedLabels().next || 'Next video'"
                    [attr.title]="resolvedLabels().next || 'Next video'"
                    (click)="nextClick.emit()"
                  >
                    <co-icon icon="skip_next" size="1.25rem" />
                  </button>
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn co-video-pl-extra"
                    [class.co-overlay-btn--active]="repeatMode() !== 'off'"
                    [attr.aria-label]="resolvedLabels().repeat || 'Repeat playlist'"
                    [attr.title]="'Repeat: ' + repeatMode()"
                    (click)="repeatCycle.emit()"
                  >
                    <co-icon
                      [icon]="repeatMode() === 'one' ? 'repeat_one' : 'repeat'"
                      size="1.1rem"
                    />
                  </button>
                }

                @if (snap().capabilities.hasVolumeControl) {
                  <div class="co-volume-wrap">
                    <button
                      mat-icon-button
                      type="button"
                      class="co-overlay-btn"
                      [attr.aria-label]="
                        snap().muted ? resolvedLabels().unmute || 'Unmute' : resolvedLabels().mute || 'Mute'
                      "
                      (click)="toggleMute()"
                    >
                      <co-icon
                        [icon]="
                          snap().muted || snap().volume === 0
                            ? 'volume_off'
                            : snap().volume < 0.5
                              ? 'volume_down'
                              : 'volume_up'
                        "
                      />
                    </button>
                    <div class="co-volume-slider-shell">
                      <div class="co-volume-track-bg" aria-hidden="true">
                        <div class="co-volume-track-fill" [style.width.%]="volumePercent()"></div>
                        <div class="co-volume-thumb" [style.left.%]="volumePercent()"></div>
                      </div>
                      <input
                        type="range"
                        class="co-volume-range"
                        [attr.aria-label]="resolvedLabels().volume || 'Volume'"
                        min="0"
                        max="1"
                        step="0.05"
                        [value]="snap().muted ? 0 : snap().volume"
                        (input)="onVolumeInput($event)"
                      />
                    </div>
                  </div>
                }

                @if (snap().capabilities.hasTimeline) {
                  <span class="co-time-readout">
                    <span>{{ currentTimeLabel() }}</span>
                    @if (snap().capabilities.hasDuration && snap().durationSeconds !== null) {
                      <span class="co-time-sep">/</span>
                      <span>{{ formatTime(snap().durationSeconds!) }}</span>
                    } @else if (snap().capabilities.hasDvrWindow) {
                      <span class="co-time-sep">·</span>
                      <span>{{ resolvedLabels().live || 'LIVE' }}</span>
                    }
                  </span>
                }

                @if (snap().capabilities.canGoLive && !snap().isAtLiveEdge) {
                  <button
                    type="button"
                    class="co-go-live-btn"
                    (click)="core.goLive()"
                  >
                    <span class="co-live-dot" aria-hidden="true"></span>
                    <span>{{ resolvedLabels().goLive || 'Go Live' }}</span>
                  </button>
                }
              </div>

              <div class="co-controls-group">
                @if (resolvedLivePosition() === 'bottom-controls' && hasLiveStatusBadge()) {
                  <span
                    class="co-video-live-badge co-video-live-badge--bottom"
                    data-live-pos="bottom-controls"
                  >
                    @if (snap().detectedMode === 'live') {
                      <co-badge
                        [text]="resolvedLabels().live || 'LIVE'"
                        variant="live"
                        data-testid="player-live-badge"
                      />
                    } @else if (snap().detectedMode === 'live-dvr') {
                      <co-badge
                        [text]="
                          snap().isAtLiveEdge
                            ? resolvedLabels().liveDvr || 'LIVE DVR'
                            : 'DVR -' + formatTime(snap().liveEdgeOffsetSeconds ?? 0)
                        "
                        [variant]="snap().isAtLiveEdge ? 'live' : 'warning'"
                        data-testid="player-live-badge"
                      />
                    }
                  </span>
                }

                @if (showQueueToggle()) {
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    [class.co-overlay-btn--active]="queueOpen()"
                    [attr.aria-pressed]="queueOpen()"
                    [attr.aria-label]="resolvedLabels().playlist || 'Playlist'"
                    [attr.title]="resolvedLabels().playlist || 'Playlist'"
                    (click)="queueToggle.emit()"
                  >
                    <co-icon icon="queue_music" size="1.2rem" />
                  </button>
                }

                @if (snap().capabilities.canChangePlaybackRate) {
                  <button
                    type="button"
                    class="co-overlay-pill-btn"
                    [attr.aria-label]="resolvedLabels().playbackSpeed || 'Playback speed'"
                    (click)="cyclePlaybackRate()"
                  >
                    {{ snap().playbackRate }}x
                  </button>
                }

                <button
                  mat-icon-button
                  type="button"
                  class="co-overlay-btn"
                  [class.co-overlay-btn--active]="
                    snap().capabilities.hasSubtitles && subtitlesEnabled()
                  "
                  [disabled]="!snap().capabilities.hasSubtitles"
                  [attr.title]="
                    !snap().capabilities.hasSubtitles
                      ? resolvedLabels().subtitlesUnavailable || 'Subtitles unavailable'
                      : subtitlesEnabled()
                        ? resolvedLabels().subtitlesDisable || 'Disable subtitles'
                        : resolvedLabels().subtitlesEnable || 'Enable subtitles'
                  "
                  [attr.aria-label]="
                    !snap().capabilities.hasSubtitles
                      ? resolvedLabels().subtitlesUnavailable || 'Subtitles unavailable'
                      : subtitlesEnabled()
                        ? resolvedLabels().subtitlesDisable || 'Disable subtitles'
                        : resolvedLabels().subtitlesEnable || 'Enable subtitles'
                  "
                  (click)="toggleSubtitles()"
                >
                  <co-icon
                    [icon]="
                      snap().capabilities.hasSubtitles && subtitlesEnabled()
                        ? 'closed_caption'
                        : 'subtitles'
                    "
                  />
                </button>

                @if (snap().capabilities.hasQualitySelection) {
                  <co-menu
                    class="co-video-quality-menu"
                    position="above"
                    align="end"
                    minWidth="148px"
                    triggerVariant="icon"
                    triggerIcon="tune"
                    [triggerAriaLabel]="resolvedLabels().quality || 'Video quality'"
                    [items]="qualityMenuItems()"
                    (openedChange)="onQualityMenuOpenedChange($event)"
                  />
                }

                <ng-content select="[coPlayerActions]" />

                @if (canPip()) {
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    aria-label="Picture in Picture"
                    (click)="togglePip()"
                  >
                    <co-icon icon="picture_in_picture_alt" />
                  </button>
                }

                @if (snap().capabilities.hasFullscreen) {
                  <button
                    mat-icon-button
                    type="button"
                    class="co-overlay-btn"
                    [attr.aria-label]="
                      isFullscreen()
                        ? resolvedLabels().fullscreenExit || 'Exit fullscreen'
                        : resolvedLabels().fullscreenEnter || 'Enter fullscreen'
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
      </div>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-video-player;
      }
      .co-video-player {
        position: relative;
        display: flex;
        flex-direction: column;
        background: var(--co-player-video-bg, #1d1d1b);
        color: #f6f6f6;
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #343430));
        border-radius: var(--co-player-radius, var(--co-radius-md, 6px));
        overflow: hidden;
        outline: none;
      }
      .co-video-player:focus-visible {
        box-shadow: 0 0 0 2px var(--co-player-accent, var(--co-accent, #1652cc));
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
      .co-video-player:fullscreen,
      .co-video-player:-webkit-full-screen,
      .co-video-player.co-video-player--fullscreen {
        width: 100%;
        height: 100vh;
        height: 100dvh;
        border: 0;
        border-radius: 0;
        outline: none;
        box-shadow: none;
        background: #000000;
      }
      .co-video-player:fullscreen .co-video-overlay-top,
      .co-video-player:-webkit-full-screen .co-video-overlay-top,
      .co-video-player.co-video-player--fullscreen .co-video-overlay-top {
        padding-top: max(0.75rem, env(safe-area-inset-top));
        padding-left: max(0.9rem, env(safe-area-inset-left));
        padding-right: max(0.9rem, env(safe-area-inset-right));
      }
      .co-video-player:fullscreen .co-video-controls-bar,
      .co-video-player:-webkit-full-screen .co-video-controls-bar,
      .co-video-player.co-video-player--fullscreen .co-video-controls-bar {
        padding-bottom: max(0.45rem, env(safe-area-inset-bottom));
        padding-left: max(0.75rem, env(safe-area-inset-left));
        padding-right: max(0.75rem, env(safe-area-inset-right));
      }
      .co-video-player:fullscreen .co-video-stage,
      .co-video-player:-webkit-full-screen .co-video-stage,
      .co-video-player.co-video-player--fullscreen .co-video-stage {
        flex: 1;
        width: 100%;
        height: 100%;
        aspect-ratio: auto;
        min-height: 0;
        background: #000000;
      }
      .co-video-stage {
        position: relative;
        aspect-ratio: 16 / 9;
        background: var(--co-player-video-bg, #1d1d1b);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .co-video-element,
      .co-video-youtube-frame {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
        transition: filter 180ms ease;
      }
      .co-video-youtube-frame {
        position: absolute;
        inset: 0;
        z-index: 2;
      }
      .co-video-element[hidden] {
        display: none !important;
      }
      .co-video-element {
        object-fit: contain;
        position: relative;
        z-index: 1;
      }
      .co-video-hit-layer {
        position: absolute;
        inset: 0;
        z-index: 3;
        background: rgba(0, 0, 0, 0.001);
        cursor: pointer;
      }
      .co-video-element.is-blurred,
      .co-video-youtube-frame.is-blurred {
        filter: blur(22px) brightness(0.45);
      }

      /* Top transparent scrim */
      .co-video-overlay-top {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 4;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
        padding: 0.85rem 1rem 2rem;
        background: linear-gradient(
          180deg,
          rgba(0, 0, 0, 0.72) 0%,
          rgba(0, 0, 0, 0.25) 60%,
          transparent 100%
        );
        color: #f6f6f6;
        pointer-events: none;
        transform: translateY(0);
        transition:
          opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-video-meta {
        display: flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
        min-width: 0;
      }
      .co-video-title {
        font-family: var(--co-font-sans, system-ui, sans-serif);
        font-size: 0.92rem;
        font-weight: 500;
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-video-proto {
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.03em;
        padding: 0.14rem 0.45rem;
        border-radius: 999px;
        background: rgba(29, 29, 27, 0.56);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(246, 246, 246, 0.2);
        color: #f6f6f6;
        flex-shrink: 0;
      }
      .co-video-status {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        flex-shrink: 0;
      }
      .co-video-live-badge {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        --co-status-live: var(--co-player-live-color, #fb7185);
        --co-status-live-bg: var(--co-player-live-bg, rgba(251, 113, 133, 0.2));
      }
      .co-video-live-badge--bottom {
        margin-right: 0.2rem;
      }

      /* Center glass play trigger & buffering spinner */
      .co-video-center-play {
        position: absolute;
        z-index: 4;
        width: 64px;
        height: 64px;
        border-radius: 999px;
        border: 1px solid rgba(246, 246, 246, 0.28);
        background: rgba(29, 29, 27, 0.58);
        backdrop-filter: blur(12px);
        color: #f6f6f6;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        transition: transform 160ms ease, background-color 160ms ease, border-color 160ms ease;
      }
      .co-video-center-play:hover {
        transform: scale(1.07);
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        border-color: transparent;
      }
      .co-video-center-flash {
        position: absolute;
        z-index: 4;
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: rgba(29, 29, 27, 0.62);
        backdrop-filter: blur(10px);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
        animation: co-video-flash-out 480ms ease-out forwards;
      }
      @keyframes co-video-flash-out {
        0% {
          opacity: 0.95;
          transform: scale(0.88);
        }
        40% {
          opacity: 0.95;
          transform: scale(1.02);
        }
        100% {
          opacity: 0;
          transform: scale(1.22);
        }
      }
      .co-video-center-indicator {
        position: absolute;
        z-index: 4;
        pointer-events: none;
      }
      .co-video-spinner {
        display: block;
        width: 44px;
        height: 44px;
        border-radius: 999px;
        border: 3px solid rgba(246, 246, 246, 0.22);
        border-top-color: var(--co-player-accent, #5b93ff);
        animation: co-video-spin 750ms linear infinite;
      }
      @keyframes co-video-spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* Error toast floating cleanly above controls */
      .co-video-error-banner {
        position: absolute;
        inset: auto 1rem 4.25rem 1rem;
        z-index: 6;
        display: flex;
        align-items: center;
        gap: 0.55rem;
        padding: 0.65rem 0.9rem;
        border-radius: var(--co-radius-md, 6px);
        background: rgba(29, 29, 27, 0.88);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 131, 137, 0.45);
        color: #ff8389;
        font-size: 0.82rem;
      }

      /* Bottom Modern YouTube transparent controls overlay */
      .co-video-controls-bar {
        position: absolute;
        inset: auto 0 0 0;
        z-index: 5;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        padding: 2.25rem 0.75rem 0.45rem;
        background: linear-gradient(
          0deg,
          rgba(0, 0, 0, 0.88) 0%,
          rgba(0, 0, 0, 0.48) 58%,
          transparent 100%
        );
        color: #f6f6f6;
        transform: translateY(0);
        transition:
          opacity 200ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* Auto-hide chrome & mouse cursor together smoothly during active playback */
      .co-video-player--chrome-hidden,
      .co-video-player--chrome-hidden .co-video-click-shield,
      .co-video-player--chrome-hidden .co-video-element,
      .co-video-player--chrome-hidden .co-video-controls-bar,
      .co-video-player--chrome-hidden .co-video-controls-bar * {
        cursor: none !important;
      }
      .co-video-player--chrome-hidden .co-video-overlay-top {
        opacity: 0;
        transform: translateY(-6px);
        transition:
          opacity 340ms cubic-bezier(0.4, 0, 0.2, 1),
          transform 340ms cubic-bezier(0.4, 0, 0.2, 1);
      }
      .co-video-player--chrome-hidden .co-video-controls-bar {
        opacity: 0;
        transform: translateY(6px);
        pointer-events: none;
        transition:
          opacity 340ms cubic-bezier(0.4, 0, 0.2, 1),
          transform 340ms cubic-bezier(0.4, 0, 0.2, 1);
      }

      /* Edge-to-edge YouTube progress scrubber */
      .co-yt-scrubber {
        position: relative;
        height: 16px;
        display: flex;
        align-items: center;
        cursor: pointer;
        margin: 0 0.25rem;
      }
      .co-yt-track-bg {
        position: relative;
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.24);
        transition: height 140ms ease;
      }
      .co-yt-scrubber:hover .co-yt-track-bg,
      .co-yt-scrubber:focus-within .co-yt-track-bg {
        height: 6px;
      }
      .co-yt-track-buffered {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.42);
        pointer-events: none;
      }
      .co-yt-track-played {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #5b93ff));
        pointer-events: none;
      }
      .co-yt-thumb {
        position: absolute;
        top: 50%;
        width: 13px;
        height: 13px;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #5b93ff));
        border: 2px solid #f6f6f6;
        transform: translate(-50%, -50%) scale(0);
        transition: transform 140ms ease;
        pointer-events: none;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
      }
      .co-yt-scrubber:hover .co-yt-thumb,
      .co-yt-scrubber:focus-within .co-yt-thumb {
        transform: translate(-50%, -50%) scale(1);
      }
      .co-yt-range-input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
      .co-yt-range-input:disabled {
        cursor: default;
      }

      /* Controls row */
      .co-controls-row {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-controls-group {
        display: inline-flex;
        align-items: center;
        gap: 0.15rem;
      }
      .co-overlay-btn {
        color: #f6f6f6 !important;
        --mdc-icon-button-icon-color: #f6f6f6;
        --mat-icon-button-icon-color: #f6f6f6;
        --mdc-icon-button-disabled-icon-color: rgba(246, 246, 246, 0.38);
        border-radius: 999px;
        transition: background-color 140ms ease, color 140ms ease;
      }
      .co-overlay-btn:hover:not(:disabled) {
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #5b93ff)) 22%, transparent);
        color: var(--co-player-accent, var(--co-accent, #5b93ff)) !important;
        --mdc-icon-button-icon-color: var(--co-player-accent, var(--co-accent, #5b93ff));
        --mat-icon-button-icon-color: var(--co-player-accent, var(--co-accent, #5b93ff));
      }
      .co-overlay-btn:disabled {
        opacity: 0.36;
        cursor: not-allowed;
      }
      .co-overlay-btn--active {
        position: relative;
      }
      .co-overlay-btn--active::after {
        content: '';
        position: absolute;
        left: 24%;
        right: 24%;
        bottom: 6px;
        height: 2px;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #5b93ff));
      }
      .co-overlay-pill-btn {
        border: 1px solid rgba(246, 246, 246, 0.24);
        background: rgba(29, 29, 27, 0.45);
        backdrop-filter: blur(8px);
        color: #f6f6f6;
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.74rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        padding: 0.24rem 0.55rem;
        border-radius: 999px;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease;
      }
      .co-overlay-pill-btn:hover {
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #5b93ff)) 20%, rgba(29, 29, 27, 0.55));
        border-color: var(--co-player-accent, var(--co-accent, #5b93ff));
        color: var(--co-player-accent, var(--co-accent, #5b93ff));
      }

      /* Expandable YouTube volume group matching the slim timeline bar */
      .co-volume-wrap {
        display: inline-flex;
        align-items: center;
        gap: 0.15rem;
      }
      .co-volume-slider-shell {
        position: relative;
        width: 0;
        height: 16px;
        opacity: 0;
        display: flex;
        align-items: center;
        overflow: visible;
        transition: width 180ms ease, opacity 160ms ease, margin 180ms ease;
      }
      .co-volume-wrap:hover .co-volume-slider-shell,
      .co-volume-wrap:focus-within .co-volume-slider-shell {
        width: 72px;
        opacity: 1;
        margin: 0 0.45rem 0 0.15rem;
      }
      .co-volume-track-bg {
        position: relative;
        width: 100%;
        height: 3.5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.24);
        transition: height 140ms ease;
      }
      .co-volume-slider-shell:hover .co-volume-track-bg,
      .co-volume-slider-shell:focus-within .co-volume-track-bg {
        height: 5px;
      }
      .co-volume-track-fill {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #5b93ff));
        pointer-events: none;
      }
      .co-volume-thumb {
        position: absolute;
        top: 50%;
        width: 11px;
        height: 11px;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #5b93ff));
        border: 2px solid #f6f6f6;
        transform: translate(-50%, -50%);
        pointer-events: none;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
      }
      .co-volume-range {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }

      /* Inline timecode */
      .co-time-readout {
        display: inline-flex;
        align-items: center;
        gap: 0.28rem;
        margin-left: 0.35rem;
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.78rem;
        font-weight: 400;
        color: rgba(246, 246, 246, 0.92);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .co-time-sep {
        opacity: 0.55;
      }

      /* Go Live pill */
      .co-go-live-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        margin-left: 0.35rem;
        padding: 0.22rem 0.6rem;
        border-radius: 999px;
        border: 1px solid
          color-mix(in srgb, var(--co-player-live-color, #fb7185) 55%, transparent);
        background: var(--co-player-live-bg, rgba(225, 29, 72, 0.24));
        backdrop-filter: blur(8px);
        color: #f6f6f6;
        font-size: 0.74rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 140ms ease, border-color 140ms ease;
      }
      .co-go-live-btn:hover {
        background: color-mix(in srgb, var(--co-player-live-color, #e11d48) 42%, transparent);
      }
      .co-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--co-player-live-color, #fb7185);
      }
      .co-video-quality-menu {
        --co-menu-trigger-color: #f6f6f6;
        --co-menu-trigger-hover-color: #ffffff;
        --co-menu-trigger-hover-bg: rgba(255, 255, 255, 0.16);
        --co-menu-bg: rgba(24, 24, 23, 0.96);
        --co-menu-border: rgba(255, 255, 255, 0.14);
        --co-menu-text: #f6f6f6;
        --co-menu-muted: rgba(246, 246, 246, 0.72);
        --co-menu-hover-bg: rgba(255, 255, 255, 0.12);
      }

      @container co-video-player (max-width: 520px) {
        .co-video-overlay-top {
          padding: 0.55rem 0.65rem 1.25rem;
          gap: var(--co-space-2, 0.5rem);
        }
        .co-video-controls-bar {
          padding: 1.4rem 0.45rem 0.3rem;
        }
        .co-video-center-play,
        .co-video-center-flash {
          width: 48px;
          height: 48px;
        }
        .co-video-spinner {
          width: 34px;
          height: 34px;
        }
        .co-video-error-banner {
          inset: auto 0.6rem 3.75rem 0.6rem;
          font-size: 0.76rem;
          padding: 0.5rem 0.7rem;
        }
        .co-controls-row {
          gap: 0.25rem;
        }
        .co-controls-group {
          gap: 0;
          min-width: 0;
        }
        .co-overlay-btn {
          --mdc-icon-button-state-layer-size: 34px;
          --mat-icon-button-state-layer-size: 34px;
          width: 34px;
          height: 34px;
          padding: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .co-time-readout {
          margin-left: 0.15rem;
          font-size: 0.72rem;
          gap: 0.2rem;
        }
        .co-overlay-pill-btn {
          padding: 0.18rem 0.42rem;
          font-size: 0.68rem;
        }
        .co-volume-wrap:hover .co-volume-slider-shell,
        .co-volume-wrap:focus-within .co-volume-slider-shell {
          width: 0;
          opacity: 0;
          margin: 0;
        }
      }

      /* Short landscape phone viewports (e.g. 993x400): keep whole player & controls visible */
      @media (max-height: 520px) {
        .co-video-player:not(.co-video-player--fullscreen):not(.co-video-player--full) .co-video-stage {
          max-height: calc(100dvh - 1.5rem);
        }
        .co-video-overlay-top {
          padding: 0.5rem 0.8rem 1.25rem;
        }
        .co-video-controls-bar {
          padding: 1.4rem 0.65rem 0.3rem;
        }
        .co-video-center-play,
        .co-video-center-flash {
          width: 48px;
          height: 48px;
        }
      }

      @container co-video-player (max-width: 460px) {
        .co-video-pl-extra {
          display: none;
        }
      }

      @container co-video-player (max-width: 380px) {
        .co-time-sep,
        .co-time-readout > span:last-child {
          display: none;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .co-video-overlay-top,
        .co-video-controls-bar,
        .co-video-center-play,
        .co-yt-track-bg,
        .co-yt-thumb,
        .co-volume-range {
          transition: none;
        }
        .co-video-spinner {
          animation: none;
        }
      }
    `,
  ],
})
export class CoVideoPlayerComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly mediaConfig = inject(CO_MEDIA_CONFIG, { optional: true });

  private readonly stageEl = viewChild<ElementRef<HTMLElement>>('stageEl');
  private readonly videoEl = viewChild<ElementRef<HTMLVideoElement>>('videoEl');

  readonly source = input<MediaSource | null>(null);
  readonly sources = input<readonly MediaSource[] | null>(null);
  readonly mode = input<PlaybackModeConfig>('auto');
  readonly title = input<string>('');
  /** Shows or hides the video title and protocol pill in the top overlay bar. */
  readonly showTitle = input<boolean>(true);
  /** Placement of the LIVE / LIVE DVR badge: top-right (default), top-left, or bottom-controls. */
  readonly livePosition = input<CoVideoLivePosition | undefined>(undefined);
  /** Optional custom CSS color for the LIVE badge and Go Live indicator. */
  readonly liveColor = input<string | null | undefined>(undefined);
  readonly posterUrl = input<string | undefined>(undefined);
  readonly autoplay = input<boolean>(false);
  readonly showControls = input<boolean>(true);
  readonly fullViewport = input<boolean>(false);
  readonly volume = input<number>(1);
  readonly muted = input<boolean>(false);
  readonly disablePictureInPicture = input<boolean | undefined>(undefined);
  readonly disableRemotePlayback = input<boolean | undefined>(undefined);
  readonly controlsList = input<string | null | undefined>(undefined);
  readonly blurred = input<boolean>(false);
  readonly showDisabledPause = input<boolean>(false);
  readonly reconnectKey = input<number>(0);
  readonly labels = input<CoPlayerLabels>({});
  readonly liveOptions = input<MediaLiveOptions | undefined>(undefined);
  readonly adapters = input<readonly MediaProtocolAdapter[] | undefined>(undefined);
  readonly playbackRates = input<readonly number[] | undefined>(undefined);

  readonly resolvedLivePosition = computed<CoVideoLivePosition>(
    () => this.livePosition() ?? this.mediaConfig?.livePosition ?? 'top-right',
  );
  readonly resolvedLiveColor = computed<string | null>(() => {
    const local = this.liveColor();
    return local !== undefined ? local : (this.mediaConfig?.liveColor ?? null);
  });
  readonly resolvedPosterUrl = computed<string>(
    () => this.posterUrl() ?? this.mediaConfig?.posterUrl ?? '',
  );
  readonly resolvedDisablePictureInPicture = computed<boolean>(
    () => this.disablePictureInPicture() ?? this.mediaConfig?.disablePictureInPicture ?? false,
  );
  readonly resolvedDisableRemotePlayback = computed<boolean>(
    () => this.disableRemotePlayback() ?? this.mediaConfig?.disableRemotePlayback ?? false,
  );
  readonly resolvedControlsList = computed<string | null>(() => {
    const local = this.controlsList();
    return local !== undefined ? local : (this.mediaConfig?.controlsList ?? null);
  });
  readonly resolvedLabels = computed<CoPlayerLabels>(() => ({
    ...(this.mediaConfig?.labels as CoPlayerLabels | undefined),
    ...this.labels(),
  }));
  readonly resolvedLiveOptions = computed<MediaLiveOptions | undefined>(
    () => this.liveOptions() ?? this.mediaConfig?.liveOptions,
  );
  readonly resolvedAdapters = computed<readonly MediaProtocolAdapter[] | undefined>(
    () => this.adapters() ?? (this.mediaConfig?.adapters as readonly MediaProtocolAdapter[] | undefined),
  );
  readonly resolvedPlaybackRates = computed<readonly number[]>(
    () => this.playbackRates() ?? this.mediaConfig?.playbackRates ?? [0.75, 1, 1.25, 1.5, 2],
  );
  /** Shows shuffle, previous, next, and repeat controls inside the video controls bar. */
  readonly showPlaylistControls = input<boolean>(false);
  readonly showShuffleControl = input<boolean>(true);
  readonly shuffleActive = input<boolean>(false);
  readonly shuffleDisabled = input<boolean>(false);
  readonly previousDisabled = input<boolean>(true);
  readonly nextDisabled = input<boolean>(true);
  readonly repeatMode = input<'off' | 'all' | 'one'>('off');
  /** Shows a queue/playlist visibility toggle button inside the bottom controls bar. */
  readonly showQueueToggle = input<boolean>(false);
  readonly queueOpen = input<boolean>(false);

  readonly mediaEvent = output<MediaPlaybackEvent>();
  readonly stateChange = output<PlaybackState>();
  readonly modeChange = output<PlaybackMode>();
  readonly capabilitiesChange = output<PlaybackCapabilities>();
  readonly playbackError = output<string>();
  readonly protocolChange = output<string>();
  readonly streamDropped = output<void>();
  readonly autoMuted = output<void>();
  readonly playingChange = output<boolean>();
  readonly shuffleToggle = output<void>();
  readonly previousClick = output<void>();
  readonly nextClick = output<void>();
  readonly repeatCycle = output<void>();
  readonly queueToggle = output<void>();

  readonly core: MediaPlaybackCore;
  protected readonly snap = computed(() => this.core.snapshot());
  protected readonly isFullscreen = signal<boolean>(false);
  protected readonly subtitlesEnabled = signal<boolean>(false);
  protected readonly pointerActive = signal<boolean>(true);
  protected readonly controlsHovered = signal<boolean>(false);
  protected readonly centerFlash = signal<'play' | 'pause' | 'rewind' | 'forward' | null>(null);
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private flashTimer: ReturnType<typeof setTimeout> | null = null;
  private lastPointerX: number | null = null;
  private lastPointerY: number | null = null;
  protected readonly qualityMenuOpen = signal<boolean>(false);

  protected readonly chromeVisible = computed(() => {
    const state = this.snap().state;
    if (state !== 'playing') return true;
    return this.pointerActive() || this.controlsHovered() || this.qualityMenuOpen();
  });

  protected readonly liveBgStyle = computed(() => {
    const c = this.resolvedLiveColor()?.trim();
    return c ? `color-mix(in srgb, ${c} 22%, transparent)` : null;
  });

  protected readonly hasLiveStatusBadge = computed(() => {
    const mode = this.snap().detectedMode;
    return mode === 'live' || mode === 'live-dvr';
  });

  protected readonly showTopOverlay = computed(() => {
    const s = this.snap();
    const hasTitle =
      this.showTitle() && Boolean(this.title() || this.activeSource()?.title || s.protocolLabel);
    const hasTransient =
      s.state === 'reconnecting' || s.state === 'buffering' || s.state === 'loading';
    const hasTopLive = this.hasLiveStatusBadge() && this.resolvedLivePosition() !== 'bottom-controls';
    return hasTitle || hasTransient || hasTopLive;
  });

  protected readonly canPip = computed(() => {
    if (!this.isBrowser || this.resolvedDisablePictureInPicture()) return false;
    return Boolean(this.document.pictureInPictureEnabled);
  });

  protected readonly qualityMenuItems = computed<readonly CoMenuItem[]>(() => {
    const s = this.snap();
    return s.qualities.map((q) => ({
      id: q.id,
      label: q.label,
      icon: q.id === s.activeQualityId ? 'check' : undefined,
      action: () => this.core.setQuality(q.id),
    }));
  });

  protected readonly resolvedSources = computed<readonly MediaSource[]>(() => {
    const list = this.sources();
    if (list && list.length > 0) return list;
    const single = this.source();
    return single ? [single] : [];
  });

  protected readonly activeSource = computed<MediaSource | null>(
    () => this.resolvedSources()[0] ?? null,
  );

  protected readonly youtubeInfo = computed<YouTubeSourceInfo | null>(() => {
    const src = this.activeSource()?.src;
    return src ? parseYouTubeUrl(src) : null;
  });

  protected readonly safeYoutubeUrl = computed<SafeResourceUrl | null>(() => {
    const info = this.youtubeInfo();
    if (!info) return null;
    const origin =
      this.isBrowser && typeof window !== 'undefined' && window.location?.origin !== 'null'
        ? window.location.origin
        : undefined;
    const raw = buildYouTubeEmbedUrl(info, {
      autoplay: this.autoplay(),
      muted: this.muted(),
      controls: this.showControls(),
      ...(origin ? { origin } : {}),
    });
    return this.sanitizer.bypassSecurityTrustResourceUrl(raw);
  });

  protected readonly timelineMax = computed(() => {
    const s = this.snap();
    if (s.durationSeconds !== null) return s.durationSeconds;
    if (s.seekableEndSeconds > s.seekableStartSeconds) return s.seekableEndSeconds;
    return 100;
  });

  protected readonly playedPercent = computed(() => {
    const s = this.snap();
    const min = s.seekableStartSeconds;
    const max = this.timelineMax();
    const span = max - min;
    if (!Number.isFinite(span) || span <= 0) return 0;
    return Math.min(100, Math.max(0, ((s.currentTimeSeconds - min) / span) * 100));
  });

  protected readonly bufferedPercent = computed(() => {
    const s = this.snap();
    const min = s.seekableStartSeconds;
    const max = this.timelineMax();
    const span = max - min;
    if (!Number.isFinite(span) || span <= 0) return 0;
    return Math.min(100, Math.max(0, ((s.bufferedEndSeconds - min) / span) * 100));
  });

  protected readonly volumePercent = computed(() => {
    const s = this.snap();
    return s.muted ? 0 : Math.min(100, Math.max(0, s.volume * 100));
  });

  protected readonly currentTimeLabel = computed(() => {
    const s = this.snap();
    if (s.detectedMode === 'live-dvr') {
      return s.isAtLiveEdge
        ? this.resolvedLabels().live || 'LIVE'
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
          if (next === 'playing') {
            this.playingChange.emit(true);
            this.scheduleChromeHide();
          } else if (next === 'paused' || next === 'ended' || next === 'idle' || next === 'error') {
            this.playingChange.emit(false);
            this.clearHideTimer();
            this.pointerActive.set(true);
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
      const win = this.document.defaultView;
      const isThisFullscreen = (): boolean => {
        const fsEl =
          this.document.fullscreenElement ??
          (this.document as Document & { webkitFullscreenElement?: Element | null })
            .webkitFullscreenElement ??
          null;
        const stage = this.stageEl()?.nativeElement;
        return Boolean(fsEl && stage && (fsEl === stage || stage.contains(fsEl)));
      };

      const onGlobalPointerMove = (ev: MouseEvent | PointerEvent) => {
        if (this.isFullscreen() || isThisFullscreen()) {
          this.onPointerActivity(ev);
        }
      };
      const onGlobalKeydown = (ev: KeyboardEvent) => {
        const stage = this.stageEl()?.nativeElement;
        if (
          (this.isFullscreen() || isThisFullscreen()) &&
          !this.youtubeInfo() &&
          (!stage || !stage.contains(ev.target as Node))
        ) {
          this.onKeydown(ev);
        }
      };
      const onFsChange = () => {
        const active = isThisFullscreen() || Boolean(this.document.fullscreenElement);
        this.isFullscreen.set(active);
        this.controlsHovered.set(false);
        this.wakeControls(true);
        if (active) {
          this.stageEl()?.nativeElement.focus({ preventScroll: true });
        }
        this.cdr.markForCheck();
      };

      this.document.addEventListener('fullscreenchange', onFsChange);
      this.document.addEventListener('webkitfullscreenchange', onFsChange);
      this.document.addEventListener('pointermove', onGlobalPointerMove, {
        capture: true,
        passive: true,
      });
      this.document.addEventListener('mousemove', onGlobalPointerMove, {
        capture: true,
        passive: true,
      });
      win?.addEventListener('pointermove', onGlobalPointerMove, { capture: true, passive: true });
      win?.addEventListener('mousemove', onGlobalPointerMove, { capture: true, passive: true });
      this.document.addEventListener('keydown', onGlobalKeydown);
      this.destroyRef.onDestroy(() => {
        this.document.removeEventListener('fullscreenchange', onFsChange);
        this.document.removeEventListener('webkitfullscreenchange', onFsChange);
        this.document.removeEventListener('pointermove', onGlobalPointerMove, { capture: true });
        this.document.removeEventListener('mousemove', onGlobalPointerMove, { capture: true });
        win?.removeEventListener('pointermove', onGlobalPointerMove, { capture: true });
        win?.removeEventListener('mousemove', onGlobalPointerMove, { capture: true });
        this.document.removeEventListener('keydown', onGlobalKeydown);
      });
    }

    this.destroyRef.onDestroy(() => {
      this.clearHideTimer();
      this.clearFlashTimer();
      this.core.destroy();
    });

    effect(() => {
      const opts = this.resolvedLiveOptions();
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
      if (!this.snap().capabilities.hasSubtitles && this.subtitlesEnabled()) {
        this.subtitlesEnabled.set(false);
      }
    });

    effect(() => {
      const yt = this.youtubeInfo();
      const el = this.videoEl()?.nativeElement;
      const list = this.resolvedSources();
      const modeCfg = this.mode();
      const shouldAutoplay = this.autoplay();
      const customAdapters = this.resolvedAdapters();
      this.reconnectKey();

      if (yt) {
        untracked(() => {
          this.core.detachElement();
          this.protocolChange.emit('YouTube');
          this.modeChange.emit(yt.isLiveUrl ? 'live' : 'vod');
        });
        return;
      }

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

  protected onPointerActivity(event?: MouseEvent | PointerEvent): void {
    if (event) {
      const { clientX, clientY } = event;
      // Ignore synthetic zero-delta mousemove events triggered by browsers when toggling `cursor: none`.
      if (this.lastPointerX === clientX && this.lastPointerY === clientY) {
        return;
      }
      this.lastPointerX = clientX;
      this.lastPointerY = clientY;
    }
    this.wakeControls(false);
  }

  protected onQualityMenuOpenedChange(opened: boolean): void {
    this.qualityMenuOpen.set(opened);
    if (opened) {
      this.pointerActive.set(true);
      this.clearHideTimer();
    } else if (this.snap().state === 'playing' && !this.controlsHovered()) {
      this.scheduleChromeHide();
    }
  }

  protected onControlsHoverChange(hovered: boolean): void {
    this.controlsHovered.set(hovered);
    if (hovered) {
      this.pointerActive.set(true);
      this.clearHideTimer();
    } else if (this.snap().state === 'playing') {
      this.scheduleChromeHide();
    }
  }

  private wakeControls(forceMark: boolean): void {
    const wasHidden = !this.pointerActive();
    if (wasHidden) {
      this.pointerActive.set(true);
    }
    if (this.snap().state === 'playing') {
      this.scheduleChromeHide();
    }
    if (wasHidden || forceMark) {
      this.cdr.markForCheck();
    }
  }

  protected onPointerLeave(): void {
    this.controlsHovered.set(false);
    if (!this.isFullscreen() && this.snap().state === 'playing') {
      this.clearHideTimer();
      this.pointerActive.set(false);
    }
  }

  protected onPlayClick(): void {
    this.onPointerActivity();
    this.triggerFlash('play');
    void this.core.play();
  }

  protected onPauseClick(): void {
    this.onPointerActivity();
    this.triggerFlash('pause');
    this.core.pause();
  }

  protected onStageClick(): void {
    this.stageEl()?.nativeElement.focus({ preventScroll: true });
    this.onPointerActivity();
    const s = this.snap();
    if (s.state === 'playing') {
      if (s.capabilities.canPause) {
        this.triggerFlash('pause');
        this.core.pause();
      }
    } else if (s.capabilities.canPlay) {
      this.triggerFlash('play');
      void this.core.play();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'k') {
      event.preventDefault();
      this.onStageClick();
    } else if (key === 'm') {
      event.preventDefault();
      this.toggleMute();
    } else if (key === 'f' && this.snap().capabilities.hasFullscreen) {
      event.preventDefault();
      this.toggleFullscreen();
    } else if ((key === 'arrowleft' || key === 'j') && this.snap().capabilities.canSeek) {
      event.preventDefault();
      this.core.seekBy(key === 'j' ? -10 : -5);
      this.triggerFlash('rewind');
      this.onPointerActivity();
    } else if ((key === 'arrowright' || key === 'l') && this.snap().capabilities.canSeek) {
      event.preventDefault();
      this.core.seekBy(key === 'l' ? 10 : 5);
      this.triggerFlash('forward');
      this.onPointerActivity();
    } else if (key === 'arrowup') {
      event.preventDefault();
      this.core.setVolume(Math.min(1, this.snap().volume + 0.1));
      this.onPointerActivity();
    } else if (key === 'arrowdown') {
      event.preventDefault();
      this.core.setVolume(Math.max(0, this.snap().volume - 0.1));
      this.onPointerActivity();
    }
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
    const rates = this.resolvedPlaybackRates();
    if (rates.length === 0) return;
    const current = this.snap().playbackRate;
    const idx = rates.indexOf(current);
    const next = rates[(idx + 1) % rates.length] ?? 1;
    this.core.setPlaybackRate(next);
  }

  protected onTrackLoad(event: Event): void {
    const trackEl = event.target as HTMLTrackElement | null;
    if (trackEl) {
      trackEl.removeAttribute('data-co-track-error');
    }
    this.core.refreshCapabilities();
    this.syncSubtitleEnabledState();
  }

  protected onTrackError(event: Event): void {
    const trackEl = event.target as HTMLTrackElement | null;
    if (trackEl) {
      trackEl.setAttribute('data-co-track-error', 'true');
    }
    this.core.refreshCapabilities();
    this.syncSubtitleEnabledState();
  }

  protected toggleSubtitles(): void {
    if (!this.snap().capabilities.hasSubtitles) return;
    const video = this.videoEl()?.nativeElement;
    if (!video || !video.textTracks || video.textTracks.length === 0) return;

    const subtitleTracks: TextTrack[] = [];
    for (let i = 0; i < video.textTracks.length; i += 1) {
      const track = video.textTracks[i];
      if (!track) continue;
      const kind = (track.kind || 'subtitles').toLowerCase();
      if (kind === 'subtitles' || kind === 'captions') {
        subtitleTracks.push(track);
      }
    }
    if (subtitleTracks.length === 0) {
      this.subtitlesEnabled.set(false);
      return;
    }

    const next = !this.subtitlesEnabled();
    subtitleTracks.forEach((track, idx) => {
      track.mode = next && idx === 0 ? 'showing' : 'disabled';
    });
    this.subtitlesEnabled.set(next);
  }

  private syncSubtitleEnabledState(): void {
    if (!this.snap().capabilities.hasSubtitles) {
      this.subtitlesEnabled.set(false);
      return;
    }
    const video = this.videoEl()?.nativeElement;
    if (!video || !video.textTracks) return;
    let anyShowing = false;
    for (let i = 0; i < video.textTracks.length; i += 1) {
      const track = video.textTracks[i];
      if (!track) continue;
      const kind = (track.kind || 'subtitles').toLowerCase();
      if ((kind === 'subtitles' || kind === 'captions') && track.mode === 'showing') {
        anyShowing = true;
        break;
      }
    }
    this.subtitlesEnabled.set(anyShowing);
  }

  protected togglePip(): void {
    const video = this.videoEl()?.nativeElement;
    if (!this.isBrowser || !video || this.disablePictureInPicture()) return;
    if (this.document.pictureInPictureElement) {
      void this.document.exitPictureInPicture?.().catch(() => undefined);
    } else if (typeof video.requestPictureInPicture === 'function') {
      void video.requestPictureInPicture().catch(() => undefined);
    }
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

  private scheduleChromeHide(): void {
    if (!this.isBrowser) return;
    this.clearHideTimer();
    this.hideTimer = setTimeout(() => {
      this.hideTimer = null;
      if (this.snap().state === 'playing' && !this.controlsHovered()) {
        this.pointerActive.set(false);
        this.cdr.markForCheck();
      }
    }, CONTROLS_HIDE_DELAY_MS);
  }

  private clearHideTimer(): void {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  private triggerFlash(kind: 'play' | 'pause' | 'rewind' | 'forward'): void {
    if (!this.isBrowser) return;
    this.clearFlashTimer();
    this.centerFlash.set(null);
    this.centerFlash.set(kind);
    this.flashTimer = setTimeout(() => {
      this.flashTimer = null;
      this.centerFlash.set(null);
    }, 500);
  }

  private clearFlashTimer(): void {
    if (this.flashTimer !== null) {
      clearTimeout(this.flashTimer);
      this.flashTimer = null;
    }
  }
}
