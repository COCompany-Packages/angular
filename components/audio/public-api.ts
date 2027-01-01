import { CoColorDirective } from '@co-company/angular/directives';
import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { CO_MEDIA_CONFIG } from '@co-company/angular';
import { CoBadge, CoIcon } from '@co-company/angular/components/ui';
import {
  MediaPlaybackCore,
  type CoAudioPlaylistItem,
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

export type { CoAudioPlaylistItem } from '@co-company/angular/media';

export type CoAudioPlayerLayout = 'card' | 'bar';

export type CoAudioRepeatMode = 'off' | 'all' | 'one';

const DEFAULT_BAR_COUNT = 52;
const MAX_DECODE_BYTES = 35 * 1024 * 1024; // 35 MB cap for client-side PCM peak extraction

function buildFallbackWaveform(seedText: string, barCount = DEFAULT_BAR_COUNT): readonly number[] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < barCount; i += 1) {
    const t = i / Math.max(1, barCount - 1);
    const envelope = 0.35 + 0.65 * Math.sin(Math.PI * t);
    hash = Math.imul(hash ^ (i + 17), 2246822519);
    const pseudo = ((hash >>> 0) % 1000) / 1000;
    const harmonic = 0.5 + 0.5 * Math.sin(i * 0.55 + pseudo * 1.4);
    bars.push(Number(Math.min(1, Math.max(0.16, envelope * (0.38 + 0.62 * harmonic))).toFixed(3)));
  }
  return bars;
}

function extractWaveformPeaks(buffer: AudioBuffer, barCount = DEFAULT_BAR_COUNT): readonly number[] {
  const channel = buffer.getChannelData(0);
  if (!channel || channel.length === 0) return buildFallbackWaveform('empty', barCount);
  const blockSize = Math.max(1, Math.floor(channel.length / barCount));
  const raw: number[] = [];
  let maxVal = 0.001;

  for (let i = 0; i < barCount; i += 1) {
    const start = i * blockSize;
    const end = Math.min(channel.length, start + blockSize);
    let sumSq = 0;
    const step = Math.max(1, Math.floor((end - start) / 256));
    let count = 0;
    for (let j = start; j < end; j += step) {
      const sample = channel[j] ?? 0;
      sumSq += sample * sample;
      count += 1;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    raw.push(rms);
    if (rms > maxVal) maxVal = rms;
  }

  return raw.map((v) => Number(Math.min(1, Math.max(0.14, v / maxVal)).toFixed(3)));
}

/**
 * Intelligent standalone Audio Player component supporting VOD, LIVE, and LIVE-DVR.
 * Features a dedicated left artwork/custom-logo frame, an interactive audio waveform that
 * transitions smoothly into a precision scrubber on hover/focus (real decoded song peaks in VOD,
 * real WebRTC frequency spectrum or smooth simulated wave in LIVE/LIVE-DVR), and aligned controls.
 * Switches cleanly between `card` and `bar` layouts without unmounting `<audio>`.
 */
@Component({
  selector: 'co-audio-player',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatButtonModule, CoBadge, CoIcon],
  host: { '[attr.title]': 'null' },
  template: `
    <section
      class="co-audio-player"
      [class.co-audio-player--bar]="layout() === 'bar'"
      [class.co-audio-player--docked]="isDocked()"
      [class.co-audio-player--playing]="snap().state === 'playing'"
      [style.--co-player-live-color]="resolvedLiveColor() || null"
      [style.--co-player-live-bg]="liveBgStyle()"
      [attr.aria-label]="title() || 'Audio player'"
    >
      <audio #audioEl preload="metadata" [attr.controlsList]="resolvedControlsList()"></audio>

      <ng-content select="[coPlayerHeader]" />

      <div class="co-audio-body">
        <!-- Zone 1: Dedicated square custom logo / cover artwork -->
        <div class="co-audio-artwork" [class.co-audio-artwork--has-img]="showArtworkImage()">
          @if (hasCustomArtwork()) {
            <ng-content select="[coPlayerArtwork]" />
          } @else if (showArtworkImage()) {
            <img
              class="co-audio-artwork-img"
              [src]="effectiveArtworkUrl()"
              [alt]="artworkAlt() || effectiveTitle() || 'Audio artwork'"
              (error)="artworkFailed.set(true)"
            />
          } @else {
            <co-icon
              [icon]="snap().detectedMode === 'vod' ? 'graphic_eq' : 'radio'"
              [size]="layout() === 'bar' ? '1.45rem' : '2rem'"
              color="var(--co-player-accent, var(--co-accent, #1652cc))"
            />
          }
        </div>

        <!-- Zone 2: Title, subtitle, meta slot & status badge -->
        <div class="co-audio-header">
          <div class="co-audio-titles">
            <strong class="co-audio-title">{{ effectiveTitle() }}</strong>
            @if (effectiveSubtitle()) {
              <small class="co-audio-subtitle">{{ effectiveSubtitle() }}</small>
            }
            <ng-content select="[coPlayerMeta]" />
          </div>

          <div class="co-audio-badges">
            @if (snap().state === 'reconnecting') {
              <co-badge
                [text]="resolvedLabels().reconnecting || 'RECONNECTING'"
                variant="warning"
                [pulse]="true"
              />
            } @else if (snap().state === 'buffering' || snap().state === 'loading') {
              <co-badge [text]="resolvedLabels().buffering || 'BUFFERING'" variant="info" />
            } @else if (snap().detectedMode === 'live') {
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
          </div>
        </div>

        <!-- Zone 3: Interactive waveform <-> slim precision scrubber -->
        <div class="co-audio-timeline-zone">
          @if (snap().capabilities.hasTimeline) {
            <div class="co-audio-timeline">
              <span class="co-time-label">{{ currentTimeLabel() }}</span>
              <div
                class="co-audio-scrubber"
                [class.co-audio-scrubber--waveform]="waveform()"
                [class.co-audio-scrubber--live-wave]="waveform() && isSimulatedLiveWave()"
                [class.co-audio-scrubber--hovered]="timelineHovered()"
                (mouseenter)="timelineHovered.set(true)"
                (mouseleave)="timelineHovered.set(false)"
                (focusin)="timelineHovered.set(true)"
                (focusout)="timelineHovered.set(false)"
              >
                @if (waveform()) {
                  <div class="co-audio-waveform" aria-hidden="true">
                    @for (bar of effectiveWaveformBars(); track $index) {
                      <span
                        class="co-wave-bar"
                        [class.co-wave-bar--played]="isBarPlayed($index)"
                        [style.--co-bar-h.%]="bar * 100"
                        [style.--co-bar-delay.ms]="(($index * 7) % 19) * -95"
                        [style.--co-bar-dur.ms]="900 + (($index * 13) % 7) * 110"
                      ></span>
                    }
                  </div>
                }

                <div class="co-audio-track-wrap" aria-hidden="true">
                  <div class="co-audio-track-bg">
                    <div class="co-audio-track-buffered" [style.width.%]="bufferedPercent()"></div>
                    <div class="co-audio-track-played" [style.width.%]="playedPercent()"></div>
                    <div class="co-audio-thumb" [style.left.%]="playedPercent()"></div>
                  </div>
                </div>

                <input
                  type="range"
                  class="co-range co-audio-range-input"
                  [attr.aria-label]="resolvedLabels().position || 'Playback position'"
                  [min]="snap().seekableStartSeconds"
                  [max]="timelineMax()"
                  [step]="0.25"
                  [value]="snap().currentTimeSeconds"
                  [disabled]="!snap().capabilities.canSeek"
                  (input)="onSeekInput($event)"
                />
              </div>
              @if (snap().capabilities.hasDuration && snap().durationSeconds !== null) {
                <span class="co-time-label co-time-label--end">{{
                  formatTime(snap().durationSeconds!)
                }}</span>
              } @else if (snap().capabilities.hasDvrWindow) {
                <span class="co-time-label co-time-label--end">{{ resolvedLabels().live || 'LIVE' }}</span>
              }
            </div>
          } @else if (waveform() && snap().detectedMode === 'live' && activeSource()?.src) {
            <div class="co-audio-live-wave-strip" aria-hidden="true">
              <div
                class="co-audio-waveform co-audio-waveform--live-only"
                [class.is-simulated]="isSimulatedLiveWave()"
              >
                @for (bar of effectiveWaveformBars(); track $index) {
                  <span
                    class="co-wave-bar co-wave-bar--played"
                    [style.--co-bar-h.%]="bar * 100"
                    [style.--co-bar-delay.ms]="(($index * 7) % 19) * -95"
                    [style.--co-bar-dur.ms]="900 + (($index * 13) % 7) * 110"
                  ></span>
                }
              </div>
            </div>
          }
        </div>

        <!-- Zone 4: Unified primary transport controls (same buttons & capabilities in card and bar) -->
        @if (showControls()) {
          <div class="co-controls-primary">
            @if (canShowShuffle()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-shuffle"
                [class.co-transport-btn--active]="shuffleActive()"
                [attr.aria-pressed]="shuffleActive()"
                [attr.aria-label]="resolvedLabels().shuffle || 'Shuffle'"
                (click)="toggleShuffle()"
              >
                <co-icon icon="shuffle" size="1.15rem" />
              </button>
            }

            @if (canShowSkipButtons()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-prev"
                [disabled]="isPreviousDisabled()"
                [attr.aria-label]="resolvedLabels().previous || 'Previous track'"
                (click)="onPreviousClick()"
              >
                <co-icon icon="skip_previous" size="1.35rem" />
              </button>
            }

            @if (snap().state === 'playing') {
              @if (snap().capabilities.canPause) {
                <button
                  mat-icon-button
                  type="button"
                  class="co-play-btn"
                  [attr.aria-label]="resolvedLabels().pause || 'Pause'"
                  (click)="core.pause()"
                >
                  <co-icon icon="pause" />
                </button>
              } @else if (showDisabledPause()) {
                <button
                  mat-icon-button
                  type="button"
                  class="co-play-btn"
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
                class="co-play-btn"
                [attr.aria-label]="resolvedLabels().play || 'Play'"
                [disabled]="!snap().capabilities.canPlay"
                (click)="core.play()"
              >
                <co-icon icon="play_arrow" />
              </button>
            }

            @if (canShowSkipButtons()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-next"
                [disabled]="isNextDisabled()"
                [attr.aria-label]="resolvedLabels().next || 'Next track'"
                (click)="onNextClick()"
              >
                <co-icon icon="skip_next" size="1.35rem" />
              </button>
            }

            @if (snap().detectedMode === 'vod' && showRepeat()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-repeat"
                [class.co-transport-btn--active]="repeatMode() !== 'off'"
                [attr.aria-label]="resolvedLabels().repeat || 'Repeat'"
                [attr.title]="'Repeat: ' + repeatMode()"
                (click)="cycleRepeatMode()"
              >
                <co-icon
                  [icon]="repeatMode() === 'one' ? 'repeat_one' : 'repeat'"
                  size="1.15rem"
                />
              </button>
            }

            @if (snap().capabilities.canGoLive && !snap().isAtLiveEdge) {
              <button type="button" class="co-go-live-btn" (click)="core.goLive()">
                <span class="co-live-dot" aria-hidden="true"></span>
                <span>{{ resolvedLabels().goLive || 'Go Live' }}</span>
              </button>
            }
          </div>

          <!-- Zone 5: Right utility controls (speed, volume, projected actions) -->
          <div class="co-controls-secondary">
            @if (snap().capabilities.canChangePlaybackRate) {
              <button
                type="button"
                class="co-rate-pill"
                [attr.aria-label]="resolvedLabels().playbackSpeed || 'Playback speed'"
                (click)="cyclePlaybackRate()"
              >
                {{ snap().playbackRate }}x
              </button>
            }

            <ng-content select="[coPlayerActions]" />

            @if (snap().capabilities.hasVolumeControl) {
              <div class="co-audio-volume">
                <button
                  mat-icon-button
                  type="button"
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
                <div class="co-audio-volume-shell">
                  <div class="co-audio-track-bg" aria-hidden="true">
                    <div class="co-audio-track-played" [style.width.%]="volumePercent()"></div>
                    <div
                      class="co-audio-thumb co-audio-thumb--always"
                      [style.left.%]="volumePercent()"
                    ></div>
                  </div>
                  <input
                    type="range"
                    class="co-volume-range co-audio-range-input"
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

            @if (isPlaylistEnabled()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-queue"
                [class.co-transport-btn--active]="playlistOpen()"
                [attr.aria-pressed]="playlistOpen()"
                [attr.title]="resolvedLabels().playlist || playlistTitle()"
                [attr.aria-label]="resolvedLabels().playlist || playlistTitle()"
                (click)="playlistOpen.set(!playlistOpen())"
              >
                <co-icon icon="queue_music" size="1.2rem" />
              </button>
            }

            @if (layout() === 'bar' && allowDockToggle()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-pin"
                [class.co-transport-btn--active]="isDocked()"
                [attr.aria-pressed]="isDocked()"
                [attr.title]="
                  isDocked()
                    ? resolvedLabels().unpinBar || 'Unpin bar from bottom'
                    : resolvedLabels().pinBar || 'Pin bar to bottom'
                "
                [attr.aria-label]="
                  isDocked()
                    ? resolvedLabels().unpinBar || 'Unpin bar from bottom'
                    : resolvedLabels().pinBar || 'Pin bar to bottom'
                "
                (click)="toggleDocked()"
              >
                <co-icon icon="push_pin" size="1.15rem" />
              </button>
            }

            @if (allowLayoutToggle()) {
              <button
                mat-icon-button
                type="button"
                class="co-transport-btn co-btn-layout"
                [attr.title]="
                  layout() === 'bar'
                    ? resolvedLabels().collapseToCard || 'Switch to card view'
                    : resolvedLabels().expandToBar || 'Switch to bar view'
                "
                [attr.aria-label]="
                  layout() === 'bar'
                    ? resolvedLabels().collapseToCard || 'Switch to card view'
                    : resolvedLabels().expandToBar || 'Switch to bar view'
                "
                (click)="toggleLayout()"
              >
                <co-icon
                  [icon]="layout() === 'bar' ? 'close_fullscreen' : 'open_in_full'"
                  size="1.15rem"
                />
              </button>
            }
          </div>
        }
      </div>

      @if (snap().state === 'error' && snap().errorMessage) {
        <p class="co-player-error" role="alert">{{ snap().errorMessage }}</p>
      }

      <!-- Inline playlist queue (card layout or unpinned bar) -->
      @if (isPlaylistEnabled() && playlistOpen() && !isDocked()) {
        <div class="co-audio-queue" role="region" [attr.aria-label]="resolvedLabels().playlist || playlistTitle()">
          <div class="co-queue-head">
            <span class="co-queue-title">
              {{ resolvedLabels().playlist || playlistTitle() }}
              <span class="co-queue-count">{{ playlist().length }}</span>
            </span>
            @if (playedTrackIds().size > 0) {
              <button type="button" class="co-queue-link-btn" (click)="clearPlayedHistory()">
                Reset played
              </button>
            }
          </div>

          @if (effectiveAllowAdd()) {
            <form class="co-queue-add" (submit)="onAddAudioFormSubmit($event)">
              <input
                type="url"
                class="co-queue-input"
                aria-label="Audio URL"
                placeholder="Paste audio URL..."
                [value]="draftAudioUrl()"
                (input)="onDraftAudioUrlInput($event)"
              />
              <div class="co-queue-add-row">
                <input
                  type="text"
                  class="co-queue-input co-queue-input--title"
                  aria-label="Optional track title"
                  placeholder="Title (optional)"
                  [value]="draftAudioTitle()"
                  (input)="onDraftAudioTitleInput($event)"
                />
                @if (allowPlaylistFileUpload()) {
                  <label class="co-queue-file-btn" title="Add local audio file(s)">
                    <co-icon icon="upload_file" size="1rem" />
                    <span>File</span>
                    <input
                      type="file"
                      accept="audio/*"
                      multiple
                      hidden
                      (change)="onAudioFilesSelected($event)"
                    />
                  </label>
                }
                <button type="submit" class="co-queue-add-btn" [disabled]="!draftAudioUrl().trim()">
                  Add
                </button>
              </div>
            </form>
          }

          @if (playlist().length === 0) {
            <p class="co-queue-empty">{{ resolvedLabels().playlistEmpty || 'No tracks in playlist yet.' }}</p>
          } @else {
            <ul
              class="co-queue-list"
              [style.--co-queue-visible-items]="maxVisibleItems()"
            >
              @for (item of playlist(); track item.id; let idx = $index) {
                <li
                  class="co-queue-item"
                  [class.co-queue-item--active]="activeTrack()?.id === item.id"
                  [class.co-queue-item--played]="isTrackPlayed(item.id) && activeTrack()?.id !== item.id"
                  [class.co-queue-item--locked]="!canSelectTrackAt(idx)"
                  [class.co-queue-item--drag-over]="dragOverIndex() === idx"
                  [attr.draggable]="effectiveAllowReorder()"
                  (dragstart)="onTrackDragStart(idx, $event)"
                  (dragover)="onTrackDragOver(idx, $event)"
                  (dragleave)="onTrackDragLeave(idx)"
                  (drop)="onTrackDrop(idx, $event)"
                  (dragend)="onTrackDragEnd()"
                >
                  @if (effectiveAllowReorder()) {
                    <span class="co-queue-drag" aria-hidden="true">
                      <co-icon icon="drag_indicator" size="1rem" />
                    </span>
                  }
                  <button
                    type="button"
                    class="co-queue-select"
                    [disabled]="!canSelectTrackAt(idx)"
                    (click)="selectTrack(item.id, true)"
                  >
                    <span class="co-queue-index">
                      @if (activeTrack()?.id === item.id) {
                        <co-icon
                          [icon]="snap().state === 'playing' ? 'graphic_eq' : 'play_arrow'"
                          size="0.95rem"
                          color="var(--co-player-accent, var(--co-accent, #1652cc))"
                        />
                      } @else if (!canSelectTrackAt(idx)) {
                        <co-icon icon="lock" size="0.88rem" />
                      } @else {
                        {{ idx + 1 }}
                      }
                    </span>
                    <span class="co-queue-meta">
                      <span class="co-queue-item-title">{{ item.title }}</span>
                      @if (item.subtitle) {
                        <small class="co-queue-item-sub">{{ item.subtitle }}</small>
                      }
                    </span>
                    @if (item.durationLabel) {
                      <span class="co-queue-dur">{{ item.durationLabel }}</span>
                    }
                  </button>
                  <div class="co-queue-actions">
                    @if (effectiveAllowReorder()) {
                      <button
                        type="button"
                        class="co-queue-icon-btn"
                        [disabled]="idx === 0"
                        [attr.aria-label]="resolvedLabels().moveUp || 'Move up'"
                        (click)="moveTrack(idx, idx - 1)"
                      >
                        <co-icon icon="keyboard_arrow_up" size="1rem" />
                      </button>
                      <button
                        type="button"
                        class="co-queue-icon-btn"
                        [disabled]="idx === playlist().length - 1"
                        [attr.aria-label]="resolvedLabels().moveDown || 'Move down'"
                        (click)="moveTrack(idx, idx + 1)"
                      >
                        <co-icon icon="keyboard_arrow_down" size="1rem" />
                      </button>
                    }
                    @if (effectiveAllowRemove()) {
                      <button
                        type="button"
                        class="co-queue-icon-btn"
                        [attr.aria-label]="resolvedLabels().removeItem || 'Remove track'"
                        (click)="removeTrack(item.id)"
                      >
                        <co-icon icon="close" size="0.95rem" />
                      </button>
                    }
                  </div>
                </li>
              }
            </ul>
          }
        </div>
      }
    </section>

    <!-- Floating queue drawer above docked bottom bar (avoids overflow/container clipping) -->
    @if (isPlaylistEnabled() && playlistOpen() && isDocked()) {
      <aside
        class="co-audio-queue co-audio-queue--drawer"
        role="region"
        [attr.aria-label]="resolvedLabels().playlist || playlistTitle()"
      >
        <div class="co-queue-head">
          <span class="co-queue-title">
            {{ resolvedLabels().playlist || playlistTitle() }}
            <span class="co-queue-count">{{ playlist().length }}</span>
          </span>
          <div class="co-queue-head-actions">
            @if (playedTrackIds().size > 0) {
              <button type="button" class="co-queue-link-btn" (click)="clearPlayedHistory()">
                Reset played
              </button>
            }
            <button
              type="button"
              class="co-queue-icon-btn"
              aria-label="Close playlist"
              (click)="playlistOpen.set(false)"
            >
              <co-icon icon="close" size="1rem" />
            </button>
          </div>
        </div>

        @if (effectiveAllowAdd()) {
          <form class="co-queue-add" (submit)="onAddAudioFormSubmit($event)">
            <input
              type="url"
              class="co-queue-input"
              aria-label="Audio URL"
              placeholder="Paste audio URL..."
              [value]="draftAudioUrl()"
              (input)="onDraftAudioUrlInput($event)"
            />
            <div class="co-queue-add-row">
              <input
                type="text"
                class="co-queue-input co-queue-input--title"
                aria-label="Optional track title"
                placeholder="Title (optional)"
                [value]="draftAudioTitle()"
                (input)="onDraftAudioTitleInput($event)"
              />
              @if (allowPlaylistFileUpload()) {
                <label class="co-queue-file-btn" title="Add local audio file(s)">
                  <co-icon icon="upload_file" size="1rem" />
                  <span>File</span>
                  <input
                    type="file"
                    accept="audio/*"
                    multiple
                    hidden
                    (change)="onAudioFilesSelected($event)"
                  />
                </label>
              }
              <button type="submit" class="co-queue-add-btn" [disabled]="!draftAudioUrl().trim()">
                Add
              </button>
            </div>
          </form>
        }

        @if (playlist().length === 0) {
          <p class="co-queue-empty">{{ resolvedLabels().playlistEmpty || 'No tracks in playlist yet.' }}</p>
        } @else {
          <ul
            class="co-queue-list"
            [style.--co-queue-visible-items]="maxVisibleItems()"
          >
            @for (item of playlist(); track item.id; let idx = $index) {
              <li
                class="co-queue-item"
                [class.co-queue-item--active]="activeTrack()?.id === item.id"
                [class.co-queue-item--played]="isTrackPlayed(item.id) && activeTrack()?.id !== item.id"
                [class.co-queue-item--locked]="!canSelectTrackAt(idx)"
                [class.co-queue-item--drag-over]="dragOverIndex() === idx"
                [attr.draggable]="effectiveAllowReorder()"
                (dragstart)="onTrackDragStart(idx, $event)"
                (dragover)="onTrackDragOver(idx, $event)"
                (dragleave)="onTrackDragLeave(idx)"
                (drop)="onTrackDrop(idx, $event)"
                (dragend)="onTrackDragEnd()"
              >
                @if (effectiveAllowReorder()) {
                  <span class="co-queue-drag" aria-hidden="true">
                    <co-icon icon="drag_indicator" size="1rem" />
                  </span>
                }
                <button
                  type="button"
                  class="co-queue-select"
                  [disabled]="!canSelectTrackAt(idx)"
                  (click)="selectTrack(item.id, true)"
                >
                  <span class="co-queue-index">
                    @if (activeTrack()?.id === item.id) {
                      <co-icon
                        [icon]="snap().state === 'playing' ? 'graphic_eq' : 'play_arrow'"
                        size="0.95rem"
                        color="var(--co-player-accent, var(--co-accent, #1652cc))"
                      />
                    } @else if (!canSelectTrackAt(idx)) {
                      <co-icon icon="lock" size="0.88rem" />
                    } @else {
                      {{ idx + 1 }}
                    }
                  </span>
                  <span class="co-queue-meta">
                    <span class="co-queue-item-title">{{ item.title }}</span>
                    @if (item.subtitle) {
                      <small class="co-queue-item-sub">{{ item.subtitle }}</small>
                    }
                  </span>
                  @if (item.durationLabel) {
                    <span class="co-queue-dur">{{ item.durationLabel }}</span>
                  }
                </button>
                <div class="co-queue-actions">
                  @if (effectiveAllowReorder()) {
                    <button
                      type="button"
                      class="co-queue-icon-btn"
                      [disabled]="idx === 0"
                      [attr.aria-label]="resolvedLabels().moveUp || 'Move up'"
                      (click)="moveTrack(idx, idx - 1)"
                    >
                      <co-icon icon="keyboard_arrow_up" size="1rem" />
                    </button>
                    <button
                      type="button"
                      class="co-queue-icon-btn"
                      [disabled]="idx === playlist().length - 1"
                      [attr.aria-label]="resolvedLabels().moveDown || 'Move down'"
                      (click)="moveTrack(idx, idx + 1)"
                    >
                      <co-icon icon="keyboard_arrow_down" size="1rem" />
                    </button>
                  }
                  @if (effectiveAllowRemove()) {
                    <button
                      type="button"
                      class="co-queue-icon-btn"
                      [attr.aria-label]="resolvedLabels().removeItem || 'Remove track'"
                      (click)="removeTrack(item.id)"
                    >
                      <co-icon icon="close" size="0.95rem" />
                    </button>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </aside>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-audio-player;
      }
      .co-audio-player {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: var(--co-space-3, 0.75rem);
        padding: var(--co-space-4, 1rem);
        background: var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-player-radius, var(--co-radius-md, 6px));
        overflow: hidden;
      }
      .co-audio-player--bar {
        padding: 0.6rem 1.15rem;
      }
      .co-audio-player--bar.co-audio-player--docked {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 1200;
        padding: 0.6rem max(1.15rem, env(safe-area-inset-right)) max(0.6rem, env(safe-area-inset-bottom)) max(1.15rem, env(safe-area-inset-left));
        border-radius: 0;
        border-left: 0;
        border-right: 0;
        border-bottom: 0;
        border-top: 1px solid var(--co-player-border, var(--co-border-subtle, #343430));
        box-shadow: 0 -10px 34px rgba(0, 0, 0, 0.28);
        backdrop-filter: blur(16px);
        animation: co-bar-dock-in 240ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      @keyframes co-bar-dock-in {
        from {
          opacity: 0;
          transform: translateY(100%);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* Card mode: 2-column deck | Bar mode: Spotify 3-zone fixed bottom bar */
      .co-audio-body {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        grid-template-areas:
          'art head head'
          'art time time'
          'art primary secondary';
        column-gap: var(--co-space-4, 1rem);
        row-gap: 0.45rem;
        align-items: center;
      }
      .co-audio-player--bar .co-audio-body {
        grid-template-columns: auto minmax(120px, 1fr) minmax(260px, 1.75fr) minmax(220px, 1fr);
        grid-template-areas:
          'art head primary secondary'
          'art head time    secondary';
        column-gap: var(--co-space-3, 0.75rem);
        row-gap: 0.2rem;
        align-items: center;
      }

      .co-audio-artwork {
        position: relative;
        grid-area: art;
        align-self: stretch;
        width: var(--co-player-artwork-size, 108px);
        min-width: var(--co-player-artwork-size, 108px);
        min-height: 96px;
        box-sizing: border-box;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--co-radius-md, 6px);
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        overflow: hidden;
      }
      .co-audio-player--bar .co-audio-artwork {
        align-self: center;
        width: var(--co-player-artwork-bar-size, 56px);
        height: var(--co-player-artwork-bar-size, 56px);
        min-width: var(--co-player-artwork-bar-size, 56px);
        min-height: var(--co-player-artwork-bar-size, 56px);
      }
      .co-audio-artwork-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .co-audio-header {
        grid-area: head;
        min-width: 0;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--co-space-3, 0.75rem);
      }
      .co-audio-player--bar .co-audio-header {
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-audio-timeline-zone {
        grid-area: time;
        min-width: 0;
        width: 100%;
      }
      .co-audio-player--bar .co-audio-timeline-zone {
        max-width: 640px;
        justify-self: center;
      }
      .co-audio-titles {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        min-width: 0;
      }
      .co-audio-title {
        font-size: 0.96rem;
        font-weight: 500;
        line-height: 1.3;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-audio-subtitle {
        font-size: 0.78rem;
        font-weight: 300;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-audio-badges {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        flex-shrink: 0;
        --co-status-live: var(--co-player-live-color, #e11d48);
        --co-status-live-bg: var(--co-player-live-bg, rgba(225, 29, 72, 0.14));
      }

      /* Interactive waveform (default) <-> slim precision scrubber (hover/focus) */
      .co-audio-timeline {
        display: flex;
        align-items: center;
        gap: var(--co-space-2, 0.5rem);
      }
      .co-time-label {
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.74rem;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        min-width: 40px;
      }
      .co-time-label--end {
        text-align: right;
      }
      .co-audio-scrubber {
        position: relative;
        flex: 1;
        height: 28px;
        display: flex;
        align-items: center;
        cursor: pointer;
      }
      .co-audio-player--bar .co-audio-scrubber {
        height: 22px;
      }

      /* Acoustic waveform bars */
      .co-audio-waveform {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        gap: 2px;
        pointer-events: none;
        opacity: 1;
        transform: scaleY(1) translateZ(0);
        transform-origin: center;
        will-change: opacity, transform;
        transition:
          opacity 260ms cubic-bezier(0.22, 1, 0.36, 1) 40ms,
          transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-audio-live-wave-strip {
        position: relative;
        height: 24px;
        width: 100%;
      }
      .co-audio-waveform--live-only {
        position: relative;
        height: 100%;
      }
      .co-wave-bar {
        flex: 1 1 0;
        min-width: 2px;
        height: var(--co-bar-h, 30%);
        border-radius: 999px;
        background: var(--co-border-strong, #8a8a84);
        opacity: 0.36;
        transform-origin: center;
        will-change: transform;
        transition: height 140ms ease-out, background-color 180ms ease, opacity 180ms ease;
      }
      .co-wave-bar--played {
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        opacity: 0.95;
      }

      /* Smooth organic live oscillation; pauses cleanly without snapping */
      .co-audio-scrubber--live-wave .co-wave-bar,
      .co-audio-waveform--live-only.is-simulated .co-wave-bar {
        animation: co-live-wave-pulse var(--co-bar-dur, 1100ms)
          cubic-bezier(0.45, 0.05, 0.55, 0.95) var(--co-bar-delay, 0ms) infinite alternate;
        animation-play-state: paused;
      }
      .co-audio-player--playing .co-audio-scrubber--live-wave .co-wave-bar,
      .co-audio-player--playing .co-audio-waveform--live-only.is-simulated .co-wave-bar {
        animation-play-state: running;
      }
      @keyframes co-live-wave-pulse {
        0% {
          transform: scaleY(0.42);
        }
        50% {
          transform: scaleY(1.06);
        }
        100% {
          transform: scaleY(0.58);
        }
      }

      /* Scrubber track overlay: silky cross-fade with waveform */
      .co-audio-track-wrap {
        position: relative;
        width: 100%;
        display: flex;
        align-items: center;
        pointer-events: none;
        opacity: 1;
        transform: scaleX(1) translateZ(0);
        will-change: opacity, transform;
        transition:
          opacity 240ms cubic-bezier(0.22, 1, 0.36, 1),
          transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .co-audio-scrubber--waveform .co-audio-track-wrap {
        opacity: 0;
        transform: scaleX(0.985) translateZ(0);
      }
      .co-audio-scrubber--waveform.co-audio-scrubber--hovered .co-audio-waveform,
      .co-audio-scrubber--waveform:hover .co-audio-waveform,
      .co-audio-scrubber--waveform:focus-within .co-audio-waveform {
        opacity: 0;
        transform: scaleY(0.24) translateZ(0);
        transition:
          opacity 200ms cubic-bezier(0.4, 0, 0.2, 1),
          transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
      }
      .co-audio-scrubber--waveform.co-audio-scrubber--hovered .co-audio-track-wrap,
      .co-audio-scrubber--waveform:hover .co-audio-track-wrap,
      .co-audio-scrubber--waveform:focus-within .co-audio-track-wrap {
        opacity: 1;
        transform: scaleX(1) translateZ(0);
        transition:
          opacity 260ms cubic-bezier(0.22, 1, 0.36, 1) 45ms,
          transform 280ms cubic-bezier(0.22, 1, 0.36, 1) 30ms;
      }

      .co-audio-track-bg {
        position: relative;
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: var(--co-border-subtle, #deded9);
        transition: height 140ms ease;
      }
      .co-audio-scrubber:hover .co-audio-track-bg,
      .co-audio-scrubber:focus-within .co-audio-track-bg,
      .co-audio-volume-shell:hover .co-audio-track-bg {
        height: 5px;
      }
      .co-audio-track-buffered {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 999px;
        background: var(--co-border-strong, #8a8a84);
        opacity: 0.45;
        pointer-events: none;
      }
      .co-audio-track-played {
        position: absolute;
        inset: 0 auto 0 0;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        pointer-events: none;
      }
      .co-audio-thumb {
        position: absolute;
        top: 50%;
        width: 12px;
        height: 12px;
        border-radius: 999px;
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        border: 2px solid var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        transform: translate(-50%, -50%) scale(0.9);
        transition: transform 140ms ease;
        pointer-events: none;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
      .co-audio-scrubber:hover .co-audio-thumb,
      .co-audio-scrubber:focus-within .co-audio-thumb,
      .co-audio-thumb--always {
        transform: translate(-50%, -50%) scale(1);
      }
      .co-audio-range-input {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
      .co-audio-range-input:disabled {
        cursor: default;
      }

      /* Controls */
      .co-controls-primary {
        grid-area: primary;
        min-width: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
      }
      .co-audio-player--bar .co-controls-primary {
        justify-self: center;
        justify-content: center;
        gap: 0.25rem;
      }
      .co-controls-secondary {
        grid-area: secondary;
        min-width: 0;
        display: inline-flex;
        align-items: center;
        justify-content: flex-end;
        gap: 0.2rem;
      }
      .co-audio-player button[mat-icon-button]:not(.co-play-btn) {
        --mdc-icon-button-state-layer-size: 34px;
        --mat-icon-button-state-layer-size: 34px;
        width: 34px;
        height: 34px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .co-transport-btn {
        position: relative;
        color: var(--co-player-text-muted, var(--co-text-secondary, #8a8a84)) !important;
        transition: color 150ms ease, transform 140ms ease;
      }
      .co-transport-btn:hover:not(:disabled) {
        color: var(--co-player-accent, var(--co-accent, #1652cc)) !important;
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 14%, transparent);
      }
      .co-transport-btn:disabled {
        opacity: 0.34;
        cursor: not-allowed;
      }
      .co-transport-btn--active {
        color: var(--co-player-accent, var(--co-accent, #1652cc)) !important;
      }
      .co-transport-btn--active::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 4px;
        width: 4px;
        height: 4px;
        border-radius: 999px;
        background: currentColor;
        transform: translateX(-50%);
      }
      .co-play-btn {
        background: var(--co-player-accent, var(--co-accent, #1652cc)) !important;
        color: var(--co-player-accent-contrast, var(--co-accent-contrast, #f6f6f6)) !important;
        width: 36px;
        height: 36px;
        padding: 0;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: transform 140ms ease, filter 140ms ease;
      }
      .co-play-btn:hover:not(:disabled) {
        transform: scale(1.06);
      }
      .co-play-btn:disabled {
        opacity: 0.45;
      }
      .co-go-live-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.28rem 0.7rem;
        border-radius: 999px;
        border: 1px solid var(--co-border-strong, #8a8a84);
        background: transparent;
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        font-size: 0.75rem;
        font-weight: 500;
        cursor: pointer;
        transition: border-color 140ms ease, background-color 140ms ease;
      }
      .co-go-live-btn:hover {
        border-color: var(--co-player-live-color, var(--co-status-live, #e11d48));
        background: var(--co-player-live-bg, var(--co-status-live-bg, rgba(251, 113, 133, 0.14)));
      }
      .co-live-dot {
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: var(--co-player-live-color, var(--co-status-live, #e11d48));
      }
      .co-rate-pill {
        border: 1px solid var(--co-border-subtle, #deded9);
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
        font-size: 0.74rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        padding: 0.22rem 0.55rem;
        border-radius: 999px;
        cursor: pointer;
        transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
      }
      .co-rate-pill:hover {
        border-color: var(--co-player-accent, var(--co-accent, #1652cc));
        color: var(--co-player-accent, var(--co-accent, #1652cc));
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 14%, transparent);
      }

      /* Slim volume control */
      .co-audio-volume {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
      }
      .co-audio-volume-shell {
        position: relative;
        width: 84px;
        height: 16px;
        display: flex;
        align-items: center;
        cursor: pointer;
      }

      .co-player-error {
        margin: 0;
        font-size: 0.8rem;
        color: var(--co-status-error, #c91d26);
      }

      /* Playlist queue panel (inline & floating docked drawer) */
      .co-audio-queue {
        border-top: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        padding-top: 0.65rem;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
      }
      .co-audio-queue--drawer {
        position: fixed;
        right: 1rem;
        bottom: 88px;
        z-index: 1201;
        width: min(400px, calc(100vw - 2rem));
        max-height: 55vh;
        padding: 0.85rem;
        background: var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #343430));
        border-radius: var(--co-player-radius, var(--co-radius-md, 6px));
        box-shadow: 0 12px 36px rgba(0, 0, 0, 0.34);
        overflow: hidden;
      }
      .co-queue-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }
      .co-queue-head-actions {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .co-queue-title {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
      }
      .co-queue-count {
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        padding: 0.05rem 0.45rem;
        border-radius: 999px;
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-queue-link-btn {
        border: 0;
        background: transparent;
        color: var(--co-player-accent, var(--co-accent, #1652cc));
        font-family: inherit;
        font-size: 0.74rem;
        font-weight: 500;
        cursor: pointer;
        padding: 0.15rem 0.35rem;
        border-radius: 4px;
      }
      .co-queue-link-btn:hover {
        text-decoration: underline;
      }
      .co-queue-empty {
        margin: 0.25rem 0;
        font-size: 0.78rem;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-queue-add {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
      }
      .co-queue-add-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
      .co-queue-input {
        min-width: 0;
        padding: 0.34rem 0.55rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.76rem;
      }
      .co-queue-input--title {
        flex: 1;
      }
      .co-queue-add-btn {
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        padding: 0.34rem 0.75rem;
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        color: var(--co-player-accent-contrast, var(--co-accent-contrast, #f6f6f6));
        font-family: inherit;
        font-size: 0.76rem;
        font-weight: 500;
        cursor: pointer;
      }
      .co-queue-add-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .co-queue-file-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        padding: 0.34rem 0.65rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.76rem;
        font-weight: 500;
        cursor: pointer;
        white-space: nowrap;
      }
      .co-queue-file-btn:hover {
        border-color: var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-queue-item--locked {
        opacity: 0.5;
      }
      .co-queue-select:disabled {
        cursor: not-allowed;
      }
      .co-queue-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: calc(
          var(--co-queue-visible-items, 5) * 46px + (var(--co-queue-visible-items, 5) - 1) * 4px
        );
        overflow-y: auto;
      }
      .co-audio-queue--drawer .co-queue-list {
        max-height: min(
          calc(
            var(--co-queue-visible-items, 5) * 46px + (var(--co-queue-visible-items, 5) - 1) * 4px
          ),
          calc(55vh - 64px)
        );
      }
      .co-queue-item {
        box-sizing: border-box;
        height: 46px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.28rem 0.45rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid transparent;
        transition: opacity 180ms ease, background-color 140ms ease, border-color 140ms ease;
      }
      .co-queue-item:hover {
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
      }
      .co-queue-item--active {
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        border-color: var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-queue-item--played {
        opacity: 0.48;
      }
      .co-queue-item--played:hover,
      .co-queue-item--played:focus-within {
        opacity: 0.85;
      }
      .co-queue-item--drag-over {
        border-top: 2px solid var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-queue-drag {
        display: inline-flex;
        align-items: center;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        cursor: grab;
        flex-shrink: 0;
      }
      .co-queue-select {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.1rem 0;
        cursor: pointer;
      }
      .co-queue-index {
        width: 22px;
        text-align: center;
        font-size: 0.74rem;
        font-variant-numeric: tabular-nums;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
      }
      .co-queue-meta {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
      }
      .co-queue-item-title {
        font-size: 0.82rem;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-queue-item-sub {
        font-size: 0.72rem;
        font-weight: 300;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-queue-dur {
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
      }
      .co-queue-actions {
        display: inline-flex;
        align-items: center;
        gap: 0.1rem;
        flex-shrink: 0;
      }
      .co-queue-icon-btn {
        border: 0;
        background: transparent;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        width: 24px;
        height: 24px;
        border-radius: 4px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 140ms ease, color 140ms ease;
      }
      .co-queue-icon-btn:hover:not(:disabled) {
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 16%, transparent);
        color: var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-queue-icon-btn:disabled {
        opacity: 0.3;
        cursor: default;
      }

      /* Container-responsive layout: applies only to card / unpinned bar (docked fixed bar uses @media viewport queries) */
      @container co-audio-player (max-width: 860px) {
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-body {
          grid-template-columns: auto minmax(0, 1fr) auto;
          grid-template-areas:
            'art head secondary'
            'primary primary primary'
            'time time time';
          row-gap: 0.4rem;
        }
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-artwork {
          width: 48px;
          height: 48px;
          min-height: 48px;
          min-width: 48px;
        }
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-timeline-zone {
          max-width: none;
        }
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-volume-shell {
          width: 68px;
        }
      }

      @container co-audio-player (max-width: 520px) {
        .co-audio-player:not(.co-audio-player--docked) {
          padding: 0.85rem;
          gap: 0.6rem;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-audio-body {
          grid-template-columns: auto minmax(0, 1fr);
          grid-template-areas:
            'art head'
            'time time'
            'primary primary'
            'secondary secondary';
          column-gap: 0.75rem;
          row-gap: 0.45rem;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-audio-artwork {
          align-self: center;
          width: 56px;
          height: 56px;
          min-height: 56px;
          min-width: 56px;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-controls-primary {
          justify-self: center;
          justify-content: center;
          flex-wrap: nowrap;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-controls-secondary {
          justify-self: stretch;
          justify-content: space-evenly;
          width: 100%;
          flex-wrap: nowrap;
          gap: 0.15rem;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-audio-volume {
          gap: 0;
        }
        .co-audio-player:not(.co-audio-player--docked) .co-audio-volume-shell {
          width: 56px;
          margin-left: 0.25rem;
        }
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-body {
          grid-template-columns: auto minmax(0, 1fr);
          grid-template-areas:
            'art head'
            'primary primary'
            'time time'
            'secondary secondary';
        }
        .co-audio-player--bar:not(.co-audio-player--docked) .co-audio-artwork {
          width: 44px;
          height: 44px;
          min-height: 44px;
          min-width: 44px;
        }
      }

      @container co-audio-player (max-width: 360px) {
        .co-audio-player:not(.co-audio-player--docked) .co-audio-volume-shell {
          display: none;
        }
      }

      /* Docked fixed bar uses viewport width rather than :host inline-size */
      @media (max-width: 860px) {
        .co-audio-player--bar.co-audio-player--docked .co-audio-body {
          grid-template-columns: auto minmax(0, 1fr) auto;
          grid-template-areas:
            'art head secondary'
            'primary primary primary'
            'time time time';
          row-gap: 0.35rem;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-artwork {
          width: 46px;
          height: 46px;
          min-height: 46px;
          min-width: 46px;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-timeline-zone {
          max-width: none;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-volume-shell {
          width: 64px;
        }
      }
      /* Phone portrait mini-player bar: compact 2-row Spotify/Apple-Music style (~70px tall) */
      @media (max-width: 640px) {
        .co-audio-player--bar.co-audio-player--docked {
          gap: 0.15rem;
          padding: 0.42rem max(0.7rem, env(safe-area-inset-right)) max(0.42rem, env(safe-area-inset-bottom)) max(0.7rem, env(safe-area-inset-left));
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-body {
          grid-template-columns: auto minmax(0, 1fr) auto auto;
          grid-template-areas:
            'art head primary secondary'
            'time time time time';
          column-gap: 0.4rem;
          row-gap: 0.12rem;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-artwork {
          width: 40px;
          height: 40px;
          min-width: 40px;
          min-height: 40px;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-title {
          font-size: 0.84rem;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-subtitle {
          font-size: 0.72rem;
        }
        .co-audio-player--bar.co-audio-player--docked .co-btn-shuffle,
        .co-audio-player--bar.co-audio-player--docked .co-btn-prev,
        .co-audio-player--bar.co-audio-player--docked .co-btn-repeat,
        .co-audio-player--bar.co-audio-player--docked .co-rate-pill,
        .co-audio-player--bar.co-audio-player--docked .co-audio-volume,
        .co-audio-player--bar.co-audio-player--docked .co-btn-pin {
          display: none;
        }
        .co-audio-player--bar.co-audio-player--docked .co-controls-primary {
          gap: 0.15rem;
          justify-self: end;
        }
        .co-audio-player--bar.co-audio-player--docked .co-controls-secondary {
          gap: 0.05rem;
          width: auto;
          justify-content: flex-end;
        }
        .co-audio-player--bar.co-audio-player--docked .co-play-btn {
          width: 34px;
          height: 34px;
        }
        .co-audio-player--bar.co-audio-player--docked button[mat-icon-button]:not(.co-play-btn) {
          --mdc-icon-button-state-layer-size: 32px;
          --mat-icon-button-state-layer-size: 32px;
          width: 32px;
          height: 32px;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-scrubber {
          height: 18px;
        }
        .co-audio-player--bar.co-audio-player--docked .co-time-label {
          font-size: 0.66rem;
          min-width: 30px;
        }
        .co-audio-queue--drawer {
          left: 0.5rem;
          right: 0.5rem;
          width: auto;
          bottom: calc(78px + env(safe-area-inset-bottom));
          max-height: 60dvh;
        }
      }
      @media (max-width: 380px) {
        .co-audio-player--bar.co-audio-player--docked .co-btn-next {
          display: none;
        }
      }
      /* Short landscape phones: ultra-slim single-row docked bar */
      @media (max-height: 500px) and (min-width: 521px) {
        .co-audio-player--bar.co-audio-player--docked {
          padding: 0.35rem max(0.85rem, env(safe-area-inset-right)) max(0.35rem, env(safe-area-inset-bottom)) max(0.85rem, env(safe-area-inset-left));
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-body {
          grid-template-columns: auto minmax(110px, 1fr) minmax(200px, 1.5fr) auto;
          grid-template-areas: 'art head primary secondary';
          column-gap: 0.5rem;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-timeline-zone,
        .co-audio-player--bar.co-audio-player--docked .co-audio-volume-shell {
          display: none;
        }
        .co-audio-player--bar.co-audio-player--docked .co-audio-artwork {
          width: 38px;
          height: 38px;
          min-width: 38px;
          min-height: 38px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .co-audio-player--bar.co-audio-player--docked,
        .co-audio-waveform,
        .co-audio-track-wrap,
        .co-wave-bar {
          transition: none;
          animation: none !important;
        }
      }
    `,
  ],
})
export class CoAudioPlayerComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly mediaConfig = inject(CO_MEDIA_CONFIG, { optional: true });
  private readonly audioEl = viewChild<ElementRef<HTMLAudioElement>>('audioEl');

  readonly source = input<MediaSource | null>(null);
  readonly sources = input<readonly MediaSource[] | null>(null);
  readonly mode = input<PlaybackModeConfig>('auto');
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly artworkUrl = input<string>('');
  readonly artworkAlt = input<string>('');
  /** Optional custom CSS color for the LIVE badge and Go Live indicator. */
  readonly liveColor = input<string | null | undefined>(undefined);
  /** Active player presentation (`card` or `bar`). Supports two-way binding via `[(layout)]`. */
  readonly layout = model<CoAudioPlayerLayout>('card');
  /**
   * Fixes the bar player at the bottom of the viewport over all page content.
   * Defaults to `true` when `layout === 'bar'`, and `false` when `layout === 'card'`.
   * Supports two-way binding via `[(docked)]`.
   */
  readonly docked = model<boolean | null>(null);
  /** Shows the built-in button to switch dynamically between `card` and `bar` layouts. */
  readonly allowLayoutToggle = input<boolean>(true);
  /** Shows the built-in pin button in `bar` layout to fix or unfix the bar at the bottom of the viewport. */
  readonly allowDockToggle = input<boolean>(true);
  readonly autoplay = input<boolean>(false);
  readonly showControls = input<boolean>(true);
  /** Enables playlist/queue mode (also enabled automatically whenever `playlist` has items). */
  readonly playlistMode = input<boolean>(false);
  /** Optional audio playlist items. Supports two-way binding via `[(playlist)]`. */
  readonly playlist = model<readonly CoAudioPlaylistItem[]>([]);
  /** Active playlist track ID. Supports two-way binding via `[(activeTrackId)]`. */
  readonly activeTrackId = model<string | null>(null);
  /** Controls visibility of the playlist queue panel/drawer. */
  readonly playlistOpen = model<boolean>(true);
  /** Convenience flag to lock the playlist against adding, removing, and reordering items. */
  readonly playlistReadOnly = input<boolean>(false);
  /** Shows the built-in form to add audio tracks by URL or local files inside the playlist (default: false). */
  readonly allowPlaylistAdd = input<boolean>(false);
  /** Allows picking local audio files from disk when `allowPlaylistAdd` is enabled (default: true). */
  readonly allowPlaylistFileUpload = input<boolean>(true);
  /** Allows drag-and-drop and button reordering of playlist items (including already-played items). */
  readonly allowPlaylistReorder = input<boolean>(true);
  /** Allows removing items from the playlist queue. */
  readonly allowPlaylistRemove = input<boolean>(true);
  /**
   * Allows skipping ahead to unplayed tracks before finishing the current track (default: true).
   * When `false`, users must finish the active track before unlocking the next track.
   */
  readonly allowPlaylistSkip = input<boolean>(true);
  /** Heading label for the playlist queue section. */
  readonly playlistTitle = input<string>('Playlist');
  /** Maximum number of visible tracks before vertical scroll activates (default: 5). */
  readonly maxVisibleItems = input<number>(5);
  /** Shows the shuffle button when playlist mode is active (hidden in single-track mode). */
  readonly showShuffle = input<boolean>(true);
  readonly showRepeat = input<boolean>(true);
  readonly hasPrevious = input<boolean>(false);
  readonly hasNext = input<boolean>(false);
  readonly hasCustomArtwork = input<boolean>(false);
  /** Shows real song waveform (VOD) or live/simulated wave (LIVE/LIVE-DVR) when timeline is not hovered. */
  readonly waveform = input<boolean>(true);
  /** Optional precomputed normalized waveform peaks (0..1) from server/metadata. */
  readonly waveformBars = input<readonly number[] | null>(null);
  readonly volume = input<number>(1);
  readonly muted = input<boolean>(false);
  readonly controlsList = input<string | null | undefined>(undefined);
  readonly showDisabledPause = input<boolean>(false);
  readonly reconnectKey = input<number>(0);
  readonly labels = input<CoPlayerLabels>({});
  readonly liveOptions = input<MediaLiveOptions | undefined>(undefined);
  readonly adapters = input<readonly MediaProtocolAdapter[] | undefined>(undefined);
  readonly playbackRates = input<readonly number[] | undefined>(undefined);

  readonly resolvedLiveColor = computed<string | null>(() => {
    const local = this.liveColor();
    return local !== undefined ? local : (this.mediaConfig?.liveColor ?? null);
  });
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

  readonly mediaEvent = output<MediaPlaybackEvent>();
  readonly stateChange = output<PlaybackState>();
  readonly modeChange = output<PlaybackMode>();
  readonly capabilitiesChange = output<PlaybackCapabilities>();
  readonly playbackError = output<string>();
  readonly protocolChange = output<string>();
  readonly streamDropped = output<void>();
  readonly playingChange = output<boolean>();
  readonly previousTrack = output<void>();
  readonly nextTrack = output<void>();
  readonly shuffleChange = output<boolean>();
  readonly repeatModeChange = output<CoAudioRepeatMode>();
  readonly trackChange = output<CoAudioPlaylistItem>();
  readonly playlistOrderChange = output<readonly CoAudioPlaylistItem[]>();
  readonly filesAdded = output<readonly File[]>();

  readonly core: MediaPlaybackCore;
  protected readonly snap = computed(() => this.core.snapshot());
  protected readonly artworkFailed = signal<boolean>(false);
  protected readonly timelineHovered = signal<boolean>(false);
  protected readonly shuffleActive = signal<boolean>(false);
  protected readonly repeatMode = signal<CoAudioRepeatMode>('off');
  protected readonly playedTrackIds = signal<ReadonlySet<string>>(new Set());
  protected readonly dragOverIndex = signal<number | null>(null);
  protected readonly draftAudioUrl = signal<string>('');
  protected readonly draftAudioTitle = signal<string>('');
  private draggingIndex: number | null = null;
  private pendingAutoplayOnSwitch = false;
  private readonly ownedBlobUrls: string[] = [];

  protected readonly isDocked = computed(() => this.layout() === 'bar' && (this.docked() ?? true));
  protected readonly liveBgStyle = computed(() => {
    const c = this.resolvedLiveColor()?.trim();
    return c ? `color-mix(in srgb, ${c} 20%, transparent)` : null;
  });
  protected readonly isPlaylistEnabled = computed(
    () => this.playlistMode() || this.playlist().length > 0,
  );
  protected readonly effectiveAllowAdd = computed(
    () => !this.playlistReadOnly() && this.allowPlaylistAdd(),
  );
  protected readonly effectiveAllowReorder = computed(
    () => !this.playlistReadOnly() && this.allowPlaylistReorder(),
  );
  protected readonly effectiveAllowRemove = computed(
    () => !this.playlistReadOnly() && this.allowPlaylistRemove(),
  );
  protected readonly canShowShuffle = computed(
    () =>
      this.isPlaylistEnabled() &&
      this.showShuffle() &&
      this.allowPlaylistSkip() &&
      this.snap().detectedMode === 'vod',
  );
  protected readonly canShowSkipButtons = computed(
    () => this.isPlaylistEnabled() || this.hasPrevious() || this.hasNext(),
  );

  protected readonly activeTrack = computed<CoAudioPlaylistItem | null>(() => {
    const list = this.playlist();
    if (list.length === 0) return null;
    const id = this.activeTrackId();
    return (id ? list.find((item) => item.id === id) : null) ?? list[0] ?? null;
  });

  protected readonly activeTrackIndex = computed(() => {
    const active = this.activeTrack();
    if (!active) return -1;
    return this.playlist().findIndex((item) => item.id === active.id);
  });

  protected readonly isPreviousDisabled = computed(() => {
    if (this.isPlaylistEnabled()) {
      return this.playlist().length === 0 || this.activeTrackIndex() <= 0;
    }
    return !this.hasPrevious();
  });

  protected readonly isNextDisabled = computed(() => {
    if (this.isPlaylistEnabled()) {
      const list = this.playlist();
      const idx = this.activeTrackIndex();
      if (list.length === 0 || idx >= list.length - 1) return true;
      if (!this.allowPlaylistSkip()) {
        const active = this.activeTrack();
        const nextIdx = idx + 1;
        return Boolean(active && !this.isTrackPlayed(active.id) && !this.canSelectTrackAt(nextIdx));
      }
      return false;
    }
    return !this.hasNext();
  });

  protected readonly effectiveTitle = computed(
    () => this.activeTrack()?.title || this.title() || this.activeSource()?.title || 'Audio playback',
  );

  protected readonly effectiveSubtitle = computed(
    () => this.activeTrack()?.subtitle || this.subtitle() || this.snap().protocolLabel || '',
  );

  protected readonly effectiveArtworkUrl = computed(
    () => this.activeTrack()?.artworkUrl || this.artworkUrl() || '',
  );

  private readonly decodedBars = signal<readonly number[] | null>(null);
  private readonly liveSpectrumBars = signal<readonly number[] | null>(null);
  private waveformAbort: AbortController | null = null;
  private liveAnalyserCleanup: (() => void) | null = null;

  protected readonly showArtworkImage = computed(
    () =>
      !this.hasCustomArtwork() &&
      Boolean(this.effectiveArtworkUrl().trim()) &&
      !this.artworkFailed(),
  );

  protected readonly resolvedSources = computed<readonly MediaSource[]>(() => {
    const track = this.activeTrack();
    if (track) return [track.source];
    const list = this.sources();
    if (list && list.length > 0) return list;
    const single = this.source();
    return single ? [single] : [];
  });

  protected readonly activeSource = computed<MediaSource | null>(
    () => this.resolvedSources()[0] ?? null,
  );

  protected readonly isSimulatedLiveWave = computed(() => {
    const mode = this.snap().detectedMode;
    return mode !== 'vod' && this.liveSpectrumBars() === null;
  });

  protected readonly effectiveWaveformBars = computed<readonly number[]>(() => {
    const provided = this.waveformBars();
    if (provided && provided.length > 0) {
      return provided.map((v) => Math.min(1, Math.max(0.14, v)));
    }
    const mode = this.snap().detectedMode;
    if (mode !== 'vod') {
      const liveReal = this.liveSpectrumBars();
      if (liveReal) return liveReal;
      return buildFallbackWaveform(`live:${this.activeSource()?.src ?? this.title()}`);
    }
    return (
      this.decodedBars() ??
      buildFallbackWaveform(`vod:${this.activeSource()?.src ?? this.title()}`)
    );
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
        } else if (event.type === 'ended') {
          this.handleTrackEnded();
        }
      },
    });

    this.destroyRef.onDestroy(() => {
      this.waveformAbort?.abort();
      this.stopLiveSpectrum();
      if (typeof URL !== 'undefined') {
        for (const blobUrl of this.ownedBlobUrls) {
          URL.revokeObjectURL(blobUrl);
        }
        this.ownedBlobUrls.length = 0;
      }
      this.core.destroy();
    });

    effect(() => {
      this.effectiveArtworkUrl();
      untracked(() => this.artworkFailed.set(false));
    });

    // Seed played state from playlist items that arrive pre-marked as played
    effect(() => {
      const list = this.playlist();
      untracked(() => {
        const prePlayed = list.filter((t) => t.played).map((t) => t.id);
        if (prePlayed.length > 0) {
          this.playedTrackIds.update((current) => {
            const next = new Set(current);
            for (const id of prePlayed) next.add(id);
            return next;
          });
        }
        const curId = this.activeTrackId();
        if (list.length > 0 && (!curId || !list.some((t) => t.id === curId))) {
          const first = list[0];
          if (first) this.activeTrackId.set(first.id);
        }
      });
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
      const el = this.audioEl()?.nativeElement;
      const list = this.resolvedSources();
      const modeCfg = this.mode();
      const shouldAutoplay = this.autoplay();
      const customAdapters = this.resolvedAdapters();
      this.reconnectKey();
      if (!this.isBrowser || !el) return;
      untracked(() => {
        const auto = shouldAutoplay || this.pendingAutoplayOnSwitch;
        this.pendingAutoplayOnSwitch = false;
        this.core.setAdapters(customAdapters);
        this.core.attachElement(el);
        void this.core.loadSources(list, { mode: modeCfg, autoplay: auto });
      });
    });

    effect(() => {
      const el = this.audioEl()?.nativeElement;
      const mode = this.repeatMode();
      if (el) {
        el.loop = mode === 'one';
      }
    });

    // Decode real PCM peaks for VOD audio files whenever the source changes
    effect(() => {
      const enabled = this.waveform();
      const provided = this.waveformBars();
      const src = this.activeSource()?.src?.trim() ?? '';
      const mode = this.snap().detectedMode;
      if (!this.isBrowser || !enabled || (provided && provided.length > 0)) return;

      untracked(() => {
        this.waveformAbort?.abort();
        this.waveformAbort = null;
        if (mode !== 'vod' || !src) {
          this.decodedBars.set(null);
          return;
        }
        void this.decodeVodWaveform(src);
      });
    });

    // Attach real WebRTC MediaStream frequency analyser in LIVE / LIVE-DVR when srcObject is present
    effect(() => {
      const enabled = this.waveform();
      const state = this.snap().state;
      const mode = this.snap().detectedMode;
      const el = this.audioEl()?.nativeElement;
      if (!this.isBrowser) return;

      untracked(() => {
        this.stopLiveSpectrum();
        if (
          enabled &&
          mode !== 'vod' &&
          state === 'playing' &&
          el &&
          typeof MediaStream !== 'undefined' &&
          el.srcObject instanceof MediaStream
        ) {
          this.startLiveStreamAnalyser(el.srcObject);
        }
      });
    });
  }

  /** Exposes the underlying `<audio>` element for host integrations. */
  getMediaElement(): HTMLAudioElement | null {
    return this.audioEl()?.nativeElement ?? null;
  }

  /** Switches dynamically between `card` and `bar` layouts without interrupting playback. */
  toggleLayout(): void {
    this.setLayout(this.layout() === 'bar' ? 'card' : 'bar');
  }

  /** Sets the active layout (`card` or `bar`) programmatically. */
  setLayout(next: CoAudioPlayerLayout): void {
    this.layout.set(next);
  }

  /** Toggles pinning the `bar` player fixed at the bottom of the viewport. */
  toggleDocked(): void {
    this.setDocked(!this.isDocked());
  }

  /** Programmatically pins (`true`) or unpins (`false`) the `bar` player at the bottom of the viewport. */
  setDocked(pinned: boolean): void {
    this.docked.set(pinned);
  }

  /** Appends a single song to the audio playlist. */
  addTrack(item: CoAudioPlaylistItem): void {
    this.addTracks([item]);
  }

  /** Appends multiple songs to the audio playlist. */
  addTracks(items: readonly CoAudioPlaylistItem[]): void {
    if (items.length === 0) return;
    const current = this.playlist();
    const existingIds = new Set(current.map((t) => t.id));
    const unique = items.filter((t) => !existingIds.has(t.id));
    if (unique.length === 0) return;
    const next = [...current, ...unique];
    this.playlist.set(next);
    if (!this.activeTrackId() && next[0]) {
      this.activeTrackId.set(next[0].id);
    }
    this.playlistOrderChange.emit(next);
  }

  /** Removes a track from the playlist by ID. */
  removeTrack(id: string): void {
    const current = this.playlist();
    const idx = current.findIndex((t) => t.id === id);
    if (idx === -1) return;
    const next = current.filter((t) => t.id !== id);
    this.playlist.set(next);
    if (this.activeTrackId() === id) {
      const replacement = next[idx] ?? next[idx - 1] ?? null;
      this.activeTrackId.set(replacement?.id ?? null);
      if (replacement) this.trackChange.emit(replacement);
    }
    this.playlistOrderChange.emit(next);
  }

  /** Selects and loads a track from the playlist by ID (respects `allowPlaylistSkip`). */
  selectTrack(id: string, autoplay = true, bypassSkipGuard = false): void {
    const list = this.playlist();
    const targetIdx = list.findIndex((t) => t.id === id);
    const target = targetIdx >= 0 ? list[targetIdx] : null;
    if (!target) return;
    if (!bypassSkipGuard && !this.canSelectTrackAt(targetIdx)) return;

    const current = this.activeTrack();
    if (
      current &&
      current.id !== target.id &&
      this.allowPlaylistSkip() &&
      this.snap().currentTimeSeconds > 0
    ) {
      this.markTrackPlayed(current.id, true);
    }
    this.pendingAutoplayOnSwitch = autoplay;
    this.activeTrackId.set(target.id);
    this.trackChange.emit(target);
  }

  /** Moves any track (including already-played tracks) to a new position in the playlist. */
  moveTrack(fromIndex: number, toIndex: number): void {
    if (!this.effectiveAllowReorder()) return;
    const current = this.playlist();
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= current.length ||
      toIndex >= current.length
    ) {
      return;
    }
    const next = [...current];
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) return;
    next.splice(toIndex, 0, moved);
    this.playlist.set(next);
    this.playlistOrderChange.emit(next);
  }

  /** Returns whether the track at `index` is unlocked for user selection. */
  protected canSelectTrackAt(index: number): boolean {
    if (this.allowPlaylistSkip()) return true;
    const list = this.playlist();
    const target = list[index];
    if (!target) return false;
    if (target.id === this.activeTrack()?.id) return true;
    if (this.isTrackPlayed(target.id)) return true;
    // Allow selecting the next track only if every preceding track has been finished
    for (let i = 0; i < index; i += 1) {
      const prev = list[i];
      if (prev && !this.isTrackPlayed(prev.id)) return false;
    }
    return true;
  }

  protected onDraftAudioUrlInput(event: Event): void {
    this.draftAudioUrl.set((event.target as HTMLInputElement).value);
  }

  protected onDraftAudioTitleInput(event: Event): void {
    this.draftAudioTitle.set((event.target as HTMLInputElement).value);
  }

  protected onAddAudioFormSubmit(event: Event): void {
    event.preventDefault();
    if (!this.effectiveAllowAdd()) return;
    const url = this.draftAudioUrl().trim();
    if (!url) return;
    const title =
      this.draftAudioTitle().trim() || url.split('/').pop()?.split('?')[0] || 'Audio track';
    this.addTrack({
      id: `aud-${Temporal.Now.instant().epochMilliseconds}-${this.playlist().length + 1}`,
      title,
      source: { src: url, mode: 'vod' },
    });
    this.draftAudioUrl.set('');
    this.draftAudioTitle.set('');
  }

  protected onAudioFilesSelected(event: Event): void {
    if (!this.effectiveAllowAdd() || !this.allowPlaylistFileUpload()) return;
    const inputEl = event.target as HTMLInputElement;
    const files = inputEl.files ? Array.from(inputEl.files) : [];
    if (files.length === 0 || typeof URL === 'undefined') return;
    const now = Temporal.Now.instant().epochMilliseconds;
    const tracks: CoAudioPlaylistItem[] = files.map((file, idx) => {
      const blobUrl = URL.createObjectURL(file);
      this.ownedBlobUrls.push(blobUrl);
      return {
        id: `aud-file-${now}-${idx}`,
        title: this.draftAudioTitle().trim() && files.length === 1 ? this.draftAudioTitle().trim() : file.name,
        subtitle: 'Local audio file',
        source: {
          src: blobUrl,
          ...(file.type ? { mimeType: file.type } : {}),
          mode: 'vod',
          isLive: false,
          protocol: 'native',
        },
      };
    });
    this.addTracks(tracks);
    this.filesAdded.emit(files);
    this.draftAudioTitle.set('');
    inputEl.value = '';
  }

  /** Marks or unmarks a track as already played. */
  markTrackPlayed(id: string, played = true): void {
    this.playedTrackIds.update((set) => {
      const next = new Set(set);
      if (played) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  /** Clears the played opacity state for all tracks in the playlist. */
  clearPlayedHistory(): void {
    this.playedTrackIds.set(new Set());
  }

  protected isTrackPlayed(id: string): boolean {
    return this.playedTrackIds().has(id);
  }

  protected onTrackDragStart(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder()) return;
    this.draggingIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  protected onTrackDragOver(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder() || this.draggingIndex === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dragOverIndex.set(index);
  }

  protected onTrackDragLeave(index: number): void {
    if (this.dragOverIndex() === index) {
      this.dragOverIndex.set(null);
    }
  }

  protected onTrackDrop(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder()) return;
    event.preventDefault();
    const from = this.draggingIndex;
    this.draggingIndex = null;
    this.dragOverIndex.set(null);
    if (from !== null && from !== index) {
      this.moveTrack(from, index);
    }
  }

  protected onTrackDragEnd(): void {
    this.draggingIndex = null;
    this.dragOverIndex.set(null);
  }

  protected isBarPlayed(index: number): boolean {
    const total = this.effectiveWaveformBars().length;
    if (total === 0) return false;
    const barPercent = ((index + 0.5) / total) * 100;
    return barPercent <= this.playedPercent();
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

  protected toggleShuffle(): void {
    const next = !this.shuffleActive();
    this.shuffleActive.set(next);
    this.shuffleChange.emit(next);
  }

  protected cycleRepeatMode(): void {
    const current = this.repeatMode();
    const next: CoAudioRepeatMode = current === 'off' ? 'all' : current === 'all' ? 'one' : 'off';
    this.repeatMode.set(next);
    this.repeatModeChange.emit(next);
  }

  protected onPreviousClick(): void {
    this.previousTrack.emit();
    const list = this.playlist();
    if (list.length > 0) {
      if (this.snap().currentTimeSeconds > 3 && this.snap().capabilities.canSeek) {
        this.core.seek(0);
        return;
      }
      const currentIdx = list.findIndex((t) => t.id === this.activeTrack()?.id);
      const prevIdx =
        currentIdx > 0 ? currentIdx - 1 : this.repeatMode() === 'all' ? list.length - 1 : 0;
      const target = list[prevIdx];
      if (target) this.selectTrack(target.id, this.snap().state === 'playing');
      return;
    }
    if (!this.hasPrevious() && this.snap().capabilities.canSeek) {
      this.core.seekBy(-10);
    }
  }

  protected onNextClick(): void {
    if (this.isNextDisabled()) return;
    this.nextTrack.emit();
    const list = this.playlist();
    if (list.length > 0) {
      const current = this.activeTrack();
      if (current && this.allowPlaylistSkip()) {
        this.markTrackPlayed(current.id, true);
      }
      const nextTrack = this.pickNextPlaylistTrack(true);
      if (nextTrack) {
        this.selectTrack(nextTrack.id, true);
      }
      return;
    }
    if (!this.hasNext() && this.snap().capabilities.canSeek) {
      this.core.seekBy(10);
    }
  }

  private handleTrackEnded(): void {
    const list = this.playlist();
    if (list.length === 0) return;
    const current = this.activeTrack();
    if (current) this.markTrackPlayed(current.id, true);
    if (this.repeatMode() === 'one') return;
    const nextTrack = this.pickNextPlaylistTrack(false);
    if (nextTrack) {
      this.selectTrack(nextTrack.id, true, true);
    }
  }

  private pickNextPlaylistTrack(userTriggered: boolean): CoAudioPlaylistItem | null {
    const list = this.playlist();
    if (list.length === 0) return null;
    const currentId = this.activeTrack()?.id ?? null;

    if (this.shuffleActive() && list.length > 1) {
      const played = this.playedTrackIds();
      const unplayedCandidates = list.filter((t) => t.id !== currentId && !played.has(t.id));
      const pool =
        unplayedCandidates.length > 0
          ? unplayedCandidates
          : this.repeatMode() === 'all' || userTriggered
            ? list.filter((t) => t.id !== currentId)
            : [];
      if (pool.length === 0) return null;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return pick ?? null;
    }

    const currentIdx = list.findIndex((t) => t.id === currentId);
    if (currentIdx >= 0 && currentIdx < list.length - 1) {
      return list[currentIdx + 1] ?? null;
    }
    if (this.repeatMode() === 'all' || userTriggered) {
      return list[0] ?? null;
    }
    return null;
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

  private async decodeVodWaveform(url: string): Promise<void> {
    if (typeof AudioContext === 'undefined' || typeof fetch !== 'function') return;
    if (/\.m3u8(\?|$)/i.test(url) || /\.mpd(\?|$)/i.test(url)) return;

    const controller = new AbortController();
    this.waveformAbort = controller;

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return;
      const declaredLength = Number(response.headers.get('content-length') ?? '0');
      if (Number.isFinite(declaredLength) && declaredLength > MAX_DECODE_BYTES) return;

      const arrayBuf = await response.arrayBuffer();
      if (controller.signal.aborted || arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_DECODE_BYTES) {
        return;
      }

      const ctx = new AudioContext();
      try {
        const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (!controller.signal.aborted) {
          this.decodedBars.set(extractWaveformPeaks(audioBuffer, DEFAULT_BAR_COUNT));
        }
      } finally {
        void ctx.close().catch(() => undefined);
      }
    } catch {
      // Cross-origin or unsupported codec: keep deterministic acoustic fallback silently
    }
  }

  private startLiveStreamAnalyser(stream: MediaStream): void {
    if (typeof AudioContext === 'undefined' || typeof requestAnimationFrame === 'undefined') return;
    try {
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      let rafId = 0;
      let active = true;

      const tick = () => {
        if (!active) return;
        analyser.getByteFrequencyData(bins);
        const bars: number[] = [];
        for (let i = 0; i < DEFAULT_BAR_COUNT; i += 1) {
          const binIndex = Math.min(
            bins.length - 1,
            Math.floor((i / DEFAULT_BAR_COUNT) * Math.min(bins.length, 48)),
          );
          const normalized = (bins[binIndex] ?? 0) / 255;
          bars.push(Number(Math.min(1, Math.max(0.14, normalized)).toFixed(3)));
        }
        this.liveSpectrumBars.set(bars);
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
      this.liveAnalyserCleanup = () => {
        active = false;
        cancelAnimationFrame(rafId);
        source.disconnect();
        analyser.disconnect();
        void ctx.close().catch(() => undefined);
        this.liveSpectrumBars.set(null);
      };
    } catch {
      this.liveSpectrumBars.set(null);
    }
  }

  private stopLiveSpectrum(): void {
    this.liveAnalyserCleanup?.();
    this.liveAnalyserCleanup = null;
  }
}
