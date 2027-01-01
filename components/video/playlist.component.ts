import { CoColorDirective } from '@co-company/angular/directives';
import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  model,
  output,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { CoBadge, CoIcon } from '@co-company/angular/components/ui';
import {
  parseYouTubeUrl,
  type CoPlayerLabels,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistItemStatus,
  type MediaLiveOptions,
  type MediaPlaybackEvent,
  type MediaProtocolAdapter,
  type PlaybackModeConfig,
} from '@co-company/angular/media';
import { CoVideoPlayerComponent, type CoVideoLivePosition } from './video-player.component';

export type CoVideoRepeatMode = 'off' | 'all' | 'one';

export type CoVideoPlaylistLayout = 'sidebar' | 'overlay';

export type CoVideoLiveConnectivityChecker = (
  item: CoVideoPlaylistItem,
) => Promise<boolean> | boolean;

function isLivePlaylistItem(item: CoVideoPlaylistItem): boolean {
  if (item.source.mode === 'live' || item.source.mode === 'live-dvr') return true;
  if (item.source.isLive === true) return true;
  if (item.source.protocol === 'webrtc' || item.source.protocol === 'icecast') return true;
  const yt = parseYouTubeUrl(item.source.src);
  return Boolean(yt?.isLiveUrl);
}

function getPlaylistItemBadge(item: CoVideoPlaylistItem): {
  readonly label: string;
  readonly variant: 'live' | 'info' | 'warning' | 'neutral';
} {
  const yt = parseYouTubeUrl(item.source.src);
  if (yt) {
    return yt.isLiveUrl
      ? { label: 'YouTube LIVE', variant: 'live' }
      : { label: 'YouTube', variant: 'info' };
  }
  if (item.source.mode === 'live-dvr' || (item.source.isLive && (item.source.dvrWindowSeconds ?? 0) > 0)) {
    return { label: 'LIVE DVR', variant: 'warning' };
  }
  if (isLivePlaylistItem(item)) {
    return { label: 'LIVE', variant: 'live' };
  }
  return { label: 'VOD', variant: 'neutral' };
}

/**
 * Standalone Video Playlist Player (`co-video-playlist`) combining `CoVideoPlayerComponent`
 * with an interactive queue supporting mixed VOD, LIVE, LIVE-DVR, and YouTube sources.
 *
 * - Automatically skips to the next item when a LIVE stream loses connection or ends.
 * - During `repeat = 'all'` cycles, verifies connectivity of LIVE items and only includes
 *   online LIVE streams in the repeat loop.
 * - Dims already-watched items while keeping all items freely reorderable (drag & drop + buttons).
 */
@Component({
  selector: 'co-video-playlist',
  standalone: true,
  hostDirectives: [{ directive: CoColorDirective, inputs: ['color'] }],
  imports: [MatButtonModule, NgTemplateOutlet, CoBadge, CoIcon, CoVideoPlayerComponent],
  host: { '[attr.title]': 'null' },
  template: `
    <section
      class="co-vpl"
      [class.co-vpl--expanded]="queueLayout() === 'overlay' || !queueOpen()"
      [style.--co-player-live-color]="liveColor() || null"
      [style.--co-player-live-bg]="liveBgStyle()"
      [attr.aria-label]="title() || 'Video playlist'"
    >
      <div class="co-vpl-stage">
        <co-video-player
          [title]="activeItem()?.title || title()"
          [showTitle]="showTitle()"
          [livePosition]="livePosition()"
          [liveColor]="liveColor()"
          [source]="activeItem()?.source ?? null"
          [mode]="activeItem()?.source?.mode ?? 'auto'"
          [posterUrl]="posterUrl()"
          [autoplay]="effectiveAutoplay()"
          [showControls]="showControls()"
          [volume]="volume()"
          [muted]="muted()"
          [disablePictureInPicture]="disablePictureInPicture()"
          [disableRemotePlayback]="disableRemotePlayback()"
          [controlsList]="controlsList()"
          [blurred]="blurred()"
          [showDisabledPause]="showDisabledPause()"
          [playbackRates]="playbackRates()"
          [showPlaylistControls]="items().length > 0"
          [showShuffleControl]="allowSkip()"
          [shuffleActive]="shuffleActive()"
          [shuffleDisabled]="!allowSkip()"
          [previousDisabled]="isPreviousDisabled()"
          [nextDisabled]="isNextDisabled()"
          [repeatMode]="repeatMode()"
          [showQueueToggle]="true"
          [queueOpen]="queueOpen()"
          [labels]="labels()"
          [liveOptions]="effectiveLiveOptions()"
          [adapters]="adapters()"
          (shuffleToggle)="toggleShuffle()"
          (previousClick)="previous()"
          (nextClick)="next()"
          (repeatCycle)="cycleRepeatMode()"
          (queueToggle)="toggleQueue()"
          (mediaEvent)="onPlayerMediaEvent($event)"
          (streamDropped)="onPlayerStreamDropped()"
          (playbackError)="onPlayerError($event)"
        >
          @if (queueLayout() === 'overlay' && queueOpen()) {
            <aside
              coVideoQueueOverlay
              class="co-vpl-overlay"
              role="region"
              [attr.aria-label]="labels().playlist || title() || 'Video playlist queue'"
              (click)="$event.stopPropagation()"
            >
              <ng-container *ngTemplateOutlet="queuePanel" />
            </aside>
          }
        </co-video-player>
      </div>

      @if (queueLayout() === 'sidebar' && queueOpen()) {
        <aside class="co-vpl-sidebar" aria-label="Video playlist queue">
          <ng-container *ngTemplateOutlet="queuePanel" />
        </aside>
      }

      <ng-template #queuePanel>
        <header class="co-vpl-header">
          <div class="co-vpl-heading">
            <strong class="co-vpl-title">{{ title() }}</strong>
            <span class="co-vpl-count">
              {{ activeIndex() >= 0 ? activeIndex() + 1 : 0 }} / {{ items().length }}
            </span>
          </div>

          <div class="co-vpl-controls">
            @if (allowSkip()) {
              <button
                mat-icon-button
                type="button"
                class="co-vpl-btn"
                [class.co-vpl-btn--active]="shuffleActive()"
                [attr.aria-pressed]="shuffleActive()"
                [attr.aria-label]="labels().shuffle || 'Shuffle'"
                (click)="toggleShuffle()"
              >
                <co-icon icon="shuffle" size="1.1rem" />
              </button>
            }
            <button
              mat-icon-button
              type="button"
              class="co-vpl-btn"
              [disabled]="isPreviousDisabled()"
              [attr.aria-label]="labels().previous || 'Previous video'"
              (click)="previous()"
            >
              <co-icon icon="skip_previous" size="1.25rem" />
            </button>
            <button
              mat-icon-button
              type="button"
              class="co-vpl-btn"
              [disabled]="isNextDisabled()"
              [attr.aria-label]="labels().next || 'Next video'"
              (click)="next()"
            >
              <co-icon icon="skip_next" size="1.25rem" />
            </button>
            <button
              mat-icon-button
              type="button"
              class="co-vpl-btn"
              [class.co-vpl-btn--active]="repeatMode() !== 'off'"
              [attr.aria-label]="labels().repeat || 'Repeat playlist'"
              [attr.title]="'Repeat: ' + repeatMode()"
              (click)="cycleRepeatMode()"
            >
              <co-icon
                [icon]="repeatMode() === 'one' ? 'repeat_one' : 'repeat'"
                size="1.1rem"
              />
            </button>
            @if (queueLayout() === 'overlay') {
              <button
                mat-icon-button
                type="button"
                class="co-vpl-btn"
                aria-label="Close playlist"
                (click)="queueOpen.set(false)"
              >
                <co-icon icon="close" size="1.05rem" />
              </button>
            }
          </div>
        </header>

        @if (effectiveAllowAdd()) {
          <form class="co-vpl-add" (submit)="onAddFormSubmit($event)">
            <input
              type="url"
              class="co-vpl-input"
              aria-label="Video URL (VOD, LIVE, or YouTube)"
              placeholder="Paste VOD, LIVE, or YouTube URL..."
              [value]="draftUrl()"
              (input)="onDraftUrlInput($event)"
            />
            <div class="co-vpl-add-row">
              <input
                type="text"
                class="co-vpl-input co-vpl-input--title"
                aria-label="Optional video title"
                placeholder="Title (optional)"
                [value]="draftTitle()"
                (input)="onDraftTitleInput($event)"
              />
              <select
                class="co-vpl-select"
                aria-label="Video mode"
                [value]="draftMode()"
                (change)="onDraftModeChange($event)"
              >
                <option value="auto">Auto</option>
                <option value="vod">VOD</option>
                <option value="live">LIVE</option>
                <option value="live-dvr">LIVE DVR</option>
              </select>
              @if (allowFileUpload()) {
                <label class="co-vpl-file-btn" title="Add local video file(s)">
                  <co-icon icon="upload_file" size="1rem" />
                  <span>File</span>
                  <input
                    type="file"
                    accept="video/*,.mkv"
                    multiple
                    hidden
                    (change)="onVideoFilesSelected($event)"
                  />
                </label>
              }
              <button type="submit" class="co-vpl-add-btn" [disabled]="!draftUrl().trim()">
                Add
              </button>
            </div>
          </form>
        }

        @if (statusNotice()) {
          <p class="co-vpl-notice" role="status">{{ statusNotice() }}</p>
        }

        @if (items().length === 0) {
          <p class="co-vpl-empty">{{ labels().playlistEmpty || 'No videos in playlist yet.' }}</p>
        } @else {
          <ul
            class="co-vpl-list"
            [style.--co-vpl-visible-items]="maxVisibleItems()"
          >
            @for (item of items(); track item.id; let idx = $index) {
              <li
                class="co-vpl-item"
                [class.co-vpl-item--active]="activeItem()?.id === item.id"
                [class.co-vpl-item--played]="isItemPlayed(item.id) && activeItem()?.id !== item.id"
                [class.co-vpl-item--locked]="!canSelectItemAt(idx)"
                [class.co-vpl-item--offline]="getItemStatus(item.id) === 'live-offline'"
                [class.co-vpl-item--drag-over]="dragOverIndex() === idx"
                [attr.draggable]="effectiveAllowReorder()"
                (dragstart)="onDragStart(idx, $event)"
                (dragover)="onDragOver(idx, $event)"
                (dragleave)="onDragLeave(idx)"
                (drop)="onDrop(idx, $event)"
                (dragend)="onDragEnd()"
              >
                @if (effectiveAllowReorder()) {
                  <span class="co-vpl-drag" aria-hidden="true">
                    <co-icon icon="drag_indicator" size="1rem" />
                  </span>
                }

                <button
                  type="button"
                  class="co-vpl-select-btn"
                  [disabled]="!canSelectItemAt(idx)"
                  (click)="selectItem(item.id, true)"
                >
                  <span class="co-vpl-index">
                    @if (activeItem()?.id === item.id) {
                      <co-icon
                        icon="play_arrow"
                        size="0.95rem"
                        color="var(--co-player-accent, var(--co-accent, #1652cc))"
                      />
                    } @else if (!canSelectItemAt(idx)) {
                      <co-icon icon="lock" size="0.88rem" />
                    } @else {
                      {{ idx + 1 }}
                    }
                  </span>

                  <span class="co-vpl-meta">
                    <span class="co-vpl-item-title">{{ item.title }}</span>
                    <span class="co-vpl-item-tags">
                      <co-badge
                        [text]="getBadge(item).label"
                        [variant]="getBadge(item).variant"
                      />
                      @if (getItemStatus(item.id) === 'live-offline') {
                        <co-badge text="OFFLINE" variant="neutral" />
                      } @else if (item.durationLabel) {
                        <span class="co-vpl-dur">{{ item.durationLabel }}</span>
                      }
                    </span>
                  </span>
                </button>

                <div class="co-vpl-item-actions">
                  @if (getItemStatus(item.id) === 'live-offline') {
                    <button
                      type="button"
                      class="co-vpl-icon-btn"
                      aria-label="Retry live connection"
                      title="Retry live connection"
                      (click)="retryLiveItem(item.id)"
                    >
                      <co-icon icon="refresh" size="0.95rem" />
                    </button>
                  }
                  @if (effectiveAllowReorder()) {
                    <button
                      type="button"
                      class="co-vpl-icon-btn"
                      [disabled]="idx === 0"
                      [attr.aria-label]="labels().moveUp || 'Move up'"
                      (click)="moveItem(idx, idx - 1)"
                    >
                      <co-icon icon="keyboard_arrow_up" size="1rem" />
                    </button>
                    <button
                      type="button"
                      class="co-vpl-icon-btn"
                      [disabled]="idx === items().length - 1"
                      [attr.aria-label]="labels().moveDown || 'Move down'"
                      (click)="moveItem(idx, idx + 1)"
                    >
                      <co-icon icon="keyboard_arrow_down" size="1rem" />
                    </button>
                  }
                  @if (effectiveAllowRemove()) {
                    <button
                      type="button"
                      class="co-vpl-icon-btn"
                      [attr.aria-label]="labels().removeItem || 'Remove video'"
                      (click)="removeItem(item.id)"
                    >
                      <co-icon icon="close" size="0.95rem" />
                    </button>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </ng-template>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        container-type: inline-size;
        container-name: co-vpl;
      }
      .co-vpl {
        display: grid;
        grid-template-columns: minmax(0, 1.85fr) minmax(290px, 1fr);
        gap: var(--co-space-4, 1rem);
        align-items: start;
        font-family: var(--co-font-sans, 'Poppins', system-ui, sans-serif);
      }
      .co-vpl--expanded {
        grid-template-columns: minmax(0, 1fr);
      }
      .co-vpl-stage {
        min-width: 0;
      }
      .co-vpl-sidebar {
        display: flex;
        flex-direction: column;
        gap: 0.65rem;
        padding: 0.85rem;
        background: var(--co-player-bg, var(--co-surface-layer-1, #ffffff));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        border-radius: var(--co-player-radius, var(--co-radius-md, 6px));
        min-width: 0;
      }
      .co-vpl-overlay {
        position: absolute;
        right: 0.75rem;
        bottom: max(5.25rem, calc(4.75rem + env(safe-area-inset-bottom)));
        z-index: 8;
        width: min(400px, calc(100% - 1.5rem));
        max-height: calc(100% - 6.75rem);
        display: flex;
        flex-direction: column;
        gap: 0.55rem;
        padding: 0.75rem;
        background: color-mix(in srgb, #181817 94%, transparent);
        backdrop-filter: blur(14px);
        color: #f6f6f6;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: var(--co-player-radius, var(--co-radius-md, 6px));
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        --co-player-bg: rgba(24, 24, 23, 0.94);
        --co-player-surface: rgba(255, 255, 255, 0.09);
        --co-player-border: rgba(255, 255, 255, 0.14);
        --co-player-text: #f6f6f6;
        --co-player-text-muted: rgba(246, 246, 246, 0.72);
      }
      .co-vpl-overlay .co-vpl-list {
        max-height: min(260px, 100%);
        flex: 1;
        min-height: 0;
      }
      .co-vpl-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }
      .co-vpl-heading {
        display: inline-flex;
        align-items: center;
        gap: 0.45rem;
        min-width: 0;
      }
      .co-vpl-title {
        font-size: 0.9rem;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-vpl-count {
        font-size: 0.74rem;
        font-variant-numeric: tabular-nums;
        padding: 0.08rem 0.5rem;
        border-radius: 999px;
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
      }
      .co-vpl-controls {
        display: inline-flex;
        align-items: center;
        gap: 0.1rem;
      }
      .co-vpl-btn {
        position: relative;
        --mdc-icon-button-state-layer-size: 32px;
        --mat-icon-button-state-layer-size: 32px;
        width: 32px;
        height: 32px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 999px;
        color: var(--co-player-text-muted, var(--co-text-secondary, #8a8a84)) !important;
        transition: color 140ms ease, background-color 140ms ease;
      }
      .co-vpl-btn:hover:not(:disabled) {
        color: var(--co-player-accent, var(--co-accent, #1652cc)) !important;
        --mat-icon-button-icon-color: var(--co-player-accent, var(--co-accent, #1652cc));
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 14%, transparent);
      }
      .co-vpl-btn--active {
        color: var(--co-player-accent, var(--co-accent, #1652cc)) !important;
      }
      .co-vpl-btn:disabled {
        opacity: 0.34;
        cursor: not-allowed;
      }
      .co-vpl-btn--active::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 3px;
        width: 4px;
        height: 4px;
        border-radius: 999px;
        background: currentColor;
        transform: translateX(-50%);
      }

      /* Add video form */
      .co-vpl-add {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
        padding-bottom: 0.55rem;
        border-bottom: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
      }
      .co-vpl-add-row {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem;
      }
      .co-vpl-input,
      .co-vpl-select {
        min-width: 0;
        padding: 0.36rem 0.55rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid var(--co-player-border, var(--co-border-subtle, #deded9));
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text, var(--co-text-primary, #1d1d1b));
        font-family: inherit;
        font-size: 0.76rem;
      }
      .co-vpl-input--title {
        flex: 1;
      }
      .co-vpl-add-btn {
        border: 0;
        border-radius: var(--co-radius-sm, 4px);
        padding: 0.36rem 0.75rem;
        background: var(--co-player-accent, var(--co-accent, #1652cc));
        color: var(--co-player-accent-contrast, var(--co-accent-contrast, #f6f6f6));
        font-family: inherit;
        font-size: 0.76rem;
        font-weight: 500;
        cursor: pointer;
      }
      .co-vpl-add-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .co-vpl-file-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        padding: 0.36rem 0.65rem;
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
      .co-vpl-file-btn:hover {
        border-color: var(--co-player-accent, var(--co-accent, #1652cc));
        color: var(--co-player-accent, var(--co-accent, #1652cc));
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 12%, transparent);
      }

      .co-vpl-notice {
        margin: 0;
        font-size: 0.74rem;
        padding: 0.35rem 0.55rem;
        border-radius: var(--co-radius-sm, 4px);
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-vpl-empty {
        margin: 0.4rem 0;
        font-size: 0.8rem;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
      }

      .co-vpl-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        max-height: calc(
          var(--co-vpl-visible-items, 5) * 56px + (var(--co-vpl-visible-items, 5) - 1) * 4px
        );
        overflow-y: auto;
      }
      .co-vpl-item {
        box-sizing: border-box;
        height: 56px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.32rem 0.45rem;
        border-radius: var(--co-radius-sm, 4px);
        border: 1px solid transparent;
        transition: opacity 180ms ease, background-color 140ms ease, border-color 140ms ease;
      }
      .co-vpl-item:hover {
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        border-color: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 45%, transparent);
      }
      .co-vpl-item--active {
        background: var(--co-player-surface, var(--co-surface-layer-2, #ecece9));
        border-color: var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-vpl-item--played,
      .co-vpl-item--locked,
      .co-vpl-item--offline {
        opacity: 0.5;
      }
      .co-vpl-select-btn:disabled {
        cursor: not-allowed;
      }
      .co-vpl-item--played:hover,
      .co-vpl-item--offline:hover {
        opacity: 0.88;
      }
      .co-vpl-item--drag-over {
        border-top: 2px solid var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-vpl-drag {
        display: inline-flex;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        cursor: grab;
        flex-shrink: 0;
      }
      .co-vpl-select-btn {
        flex: 1;
        min-width: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font-family: inherit;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 0.45rem;
        padding: 0.1rem 0;
        cursor: pointer;
      }
      .co-vpl-index {
        width: 20px;
        text-align: center;
        font-size: 0.74rem;
        font-variant-numeric: tabular-nums;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
        flex-shrink: 0;
      }
      .co-vpl-meta {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.18rem;
      }
      .co-vpl-item-title {
        font-size: 0.8rem;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .co-vpl-item-tags {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        flex-wrap: wrap;
        --co-status-live: var(--co-player-live-color, #fb7185);
        --co-status-live-bg: var(--co-player-live-bg, rgba(251, 113, 133, 0.18));
      }
      .co-vpl-dur {
        font-size: 0.72rem;
        font-variant-numeric: tabular-nums;
        color: var(--co-player-text-muted, var(--co-text-secondary, #4a4a46));
      }
      .co-vpl-item-actions {
        display: inline-flex;
        align-items: center;
        gap: 0.08rem;
        flex-shrink: 0;
      }
      .co-vpl-icon-btn {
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
      .co-vpl-icon-btn:hover:not(:disabled) {
        background: color-mix(in srgb, var(--co-player-accent, var(--co-accent, #1652cc)) 16%, transparent);
        color: var(--co-player-accent, var(--co-accent, #1652cc));
      }
      .co-vpl-icon-btn:disabled {
        opacity: 0.3;
        cursor: default;
      }

      @container co-vpl (max-width: 820px) {
        .co-vpl {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      @container co-vpl (max-width: 440px) {
        .co-vpl-sidebar {
          padding: 0.65rem;
        }
        .co-vpl-header {
          flex-wrap: wrap;
        }
        .co-vpl-controls {
          margin-left: auto;
        }
        .co-vpl-item {
          height: auto;
          min-height: 52px;
          padding: 0.35rem 0.38rem;
        }
        .co-vpl-index {
          width: 18px;
        }
      }
      @media (max-height: 520px) {
        .co-vpl-list {
          max-height: min(240px, 55dvh);
        }
      }
    `,
  ],
})
export class CoVideoPlaylistComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input<string>('Video Playlist');
  readonly showTitle = input<boolean>(true);
  readonly livePosition = input<CoVideoLivePosition | undefined>(undefined);
  readonly liveColor = input<string | null | undefined>(undefined);
  /** Mixed list of VOD, LIVE, LIVE-DVR, and YouTube items. Supports `[(items)]`. */
  readonly items = model<readonly CoVideoPlaylistItem[]>([]);
  /** Active video item ID. Supports `[(activeItemId)]`. */
  readonly activeItemId = model<string | null>(null);
  readonly repeatMode = model<CoVideoRepeatMode>('off');
  readonly shuffleActive = model<boolean>(false);
  /** Where the queue renders: 'sidebar' beside the video or 'overlay' floating inside the player. */
  readonly queueLayout = model<CoVideoPlaylistLayout>('sidebar');
  /** Controls whether the playlist queue panel is visible. */
  readonly queueOpen = model<boolean>(true);
  readonly autoplay = input<boolean>(false);
  readonly showControls = input<boolean>(true);
  /** Convenience flag to lock the playlist against adding, removing, and reordering videos. */
  readonly readOnly = input<boolean>(false);
  /** Shows the built-in form to append videos by URL or local files (default: false). */
  readonly allowAdd = input<boolean>(false);
  /** Allows picking local video files from disk when `allowAdd` is enabled (default: true). */
  readonly allowFileUpload = input<boolean>(true);
  /** Allows drag-and-drop and button reordering of playlist videos. */
  readonly allowReorder = input<boolean>(true);
  /** Allows removing videos from the playlist. */
  readonly allowRemove = input<boolean>(true);
  /**
   * Allows skipping ahead to unplayed videos before finishing the current one (default: true).
   * When `false`, users must finish the current video before unlocking the next one.
   */
  readonly allowSkip = input<boolean>(true);
  /** Maximum number of visible videos before vertical scroll activates (default: 5). */
  readonly maxVisibleItems = input<number>(5);
  readonly volume = input<number>(1);
  readonly muted = input<boolean>(false);
  readonly posterUrl = input<string | undefined>(undefined);
  readonly disablePictureInPicture = input<boolean | undefined>(undefined);
  readonly disableRemotePlayback = input<boolean | undefined>(undefined);
  readonly controlsList = input<string | null | undefined>(undefined);
  readonly blurred = input<boolean>(false);
  readonly showDisabledPause = input<boolean>(false);
  readonly playbackRates = input<readonly number[] | undefined>(undefined);
  readonly labels = input<CoPlayerLabels>({});
  readonly liveOptions = input<MediaLiveOptions | undefined>(undefined);
  readonly adapters = input<readonly MediaProtocolAdapter[] | undefined>(undefined);
  /**
   * Optional connectivity probe used before re-including a LIVE item during a `repeat = 'all'` cycle.
   * When omitted, falls back to a lightweight `HEAD` request against `healthCheckUrl || source.src`.
   */
  readonly liveConnectivityCheck = input<CoVideoLiveConnectivityChecker | null>(null);

  readonly itemChange = output<CoVideoPlaylistItem>();
  readonly orderChange = output<readonly CoVideoPlaylistItem[]>();
  readonly filesAdded = output<readonly File[]>();
  readonly liveSkipped = output<{ readonly item: CoVideoPlaylistItem; readonly reason: string }>();

  protected readonly itemStatuses = signal<Readonly<Record<string, CoVideoPlaylistItemStatus>>>({});
  protected readonly playedIds = signal<ReadonlySet<string>>(new Set());
  protected readonly statusNotice = signal<string>('');
  protected readonly dragOverIndex = signal<number | null>(null);
  protected readonly draftUrl = signal<string>('');
  protected readonly draftTitle = signal<string>('');
  protected readonly draftMode = signal<PlaybackModeConfig>('auto');
  protected readonly pendingAutoplay = signal<boolean>(false);

  private draggingIndex: number | null = null;
  private isAdvancing = false;
  private destroyed = false;
  private readonly ownedBlobUrls: string[] = [];

  protected readonly effectiveAutoplay = computed(
    () => this.autoplay() || this.pendingAutoplay(),
  );

  protected readonly liveBgStyle = computed(() => {
    const c = this.liveColor()?.trim();
    return c ? `color-mix(in srgb, ${c} 20%, transparent)` : null;
  });

  /** Fail over quickly to the next playlist item when a LIVE stream drops. */
  protected readonly effectiveLiveOptions = computed<MediaLiveOptions>(() => ({
    maxReconnectAttempts: 1,
    reconnectBaseDelayMs: 800,
    ...this.liveOptions(),
  }));

  protected readonly activeItem = computed<CoVideoPlaylistItem | null>(() => {
    const list = this.items();
    if (list.length === 0) return null;
    const id = this.activeItemId();
    return (id ? list.find((item) => item.id === id) : null) ?? list[0] ?? null;
  });

  protected readonly activeIndex = computed(() => {
    const active = this.activeItem();
    if (!active) return -1;
    return this.items().findIndex((item) => item.id === active.id);
  });

  protected readonly effectiveAllowAdd = computed(() => !this.readOnly() && this.allowAdd());
  protected readonly effectiveAllowReorder = computed(
    () => !this.readOnly() && this.allowReorder(),
  );
  protected readonly effectiveAllowRemove = computed(() => !this.readOnly() && this.allowRemove());

  protected readonly isPreviousDisabled = computed(
    () => this.items().length === 0 || this.activeIndex() <= 0,
  );

  protected readonly isNextDisabled = computed(() => {
    const list = this.items();
    const idx = this.activeIndex();
    if (list.length === 0 || idx >= list.length - 1) return true;
    if (!this.allowSkip()) {
      const current = this.activeItem();
      return Boolean(current && !this.isItemPlayed(current.id) && !this.canSelectItemAt(idx + 1));
    }
    return false;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      if (typeof URL !== 'undefined') {
        for (const blobUrl of this.ownedBlobUrls) {
          URL.revokeObjectURL(blobUrl);
        }
        this.ownedBlobUrls.length = 0;
      }
    });

    effect(() => {
      const list = this.items();
      untracked(() => {
        const curId = this.activeItemId();
        if (list.length > 0 && (!curId || !list.some((it) => it.id === curId))) {
          const first = list[0];
          if (first) this.activeItemId.set(first.id);
        }
      });
    });
  }

  /** Toggles visibility of the playlist queue panel (sidebar or overlay). */
  toggleQueue(): void {
    this.queueOpen.update((open) => !open);
  }

  /** Appends a video item (VOD, LIVE, LIVE-DVR, or YouTube) to the playlist. */
  addItem(item: CoVideoPlaylistItem): void {
    this.addItems([item]);
  }

  /** Appends multiple video items to the playlist. */
  addItems(newItems: readonly CoVideoPlaylistItem[]): void {
    if (newItems.length === 0) return;
    const current = this.items();
    const existing = new Set(current.map((i) => i.id));
    const unique = newItems.filter((i) => !existing.has(i.id));
    if (unique.length === 0) return;
    const next = [...current, ...unique];
    this.items.set(next);
    if (!this.activeItemId() && next[0]) {
      this.activeItemId.set(next[0].id);
    }
    this.orderChange.emit(next);
  }

  /** Removes a video item by ID. */
  removeItem(id: string): void {
    const current = this.items();
    const idx = current.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const next = current.filter((i) => i.id !== id);
    this.items.set(next);
    if (this.activeItemId() === id) {
      const replacement = next[idx] ?? next[idx - 1] ?? null;
      this.activeItemId.set(replacement?.id ?? null);
      if (replacement) this.itemChange.emit(replacement);
    }
    this.orderChange.emit(next);
  }

  /** Selects and plays a video item by ID (respects `allowSkip`). */
  selectItem(id: string, autoplay = true, bypassSkipGuard = false): void {
    const list = this.items();
    const targetIdx = list.findIndex((i) => i.id === id);
    const target = targetIdx >= 0 ? list[targetIdx] : null;
    if (!target) return;
    if (!bypassSkipGuard && !this.canSelectItemAt(targetIdx)) return;

    const prev = this.activeItem();
    if (prev && prev.id !== target.id && this.allowSkip()) {
      this.markPlayed(prev.id);
    }
    this.statusNotice.set('');
    this.pendingAutoplay.set(autoplay);
    this.setItemStatus(target.id, 'playing');
    this.activeItemId.set(target.id);
    this.itemChange.emit(target);
  }

  /** Reorders any video item (including watched or offline items) to a new index. */
  moveItem(fromIndex: number, toIndex: number): void {
    if (!this.effectiveAllowReorder()) return;
    const current = this.items();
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
    this.items.set(next);
    this.orderChange.emit(next);
  }

  /** Returns whether the video at `index` is unlocked for user selection. */
  protected canSelectItemAt(index: number): boolean {
    if (this.allowSkip()) return true;
    const list = this.items();
    const target = list[index];
    if (!target) return false;
    if (target.id === this.activeItem()?.id) return true;
    if (this.isItemPlayed(target.id)) return true;
    for (let i = 0; i < index; i += 1) {
      const prev = list[i];
      if (prev && !this.isItemPlayed(prev.id)) return false;
    }
    return true;
  }

  /** Toggles shuffle mode for the video playlist. */
  toggleShuffle(): void {
    this.shuffleActive.set(!this.shuffleActive());
  }

  /** Cycles playlist repeat mode (`off` -> `all` -> `one`). */
  cycleRepeatMode(): void {
    const cur = this.repeatMode();
    this.repeatMode.set(cur === 'off' ? 'all' : cur === 'all' ? 'one' : 'off');
  }

  /** Moves to the previous video item in the playlist. */
  previous(): void {
    const list = this.items();
    if (list.length === 0) return;
    const idx = this.activeIndex();
    const prevIdx = idx > 0 ? idx - 1 : this.repeatMode() === 'all' ? list.length - 1 : 0;
    const target = list[prevIdx];
    if (target) this.selectItem(target.id, true);
  }

  /** Advances to the next playable video item (respects `allowSkip` when user-triggered). */
  async next(userTriggered = true): Promise<void> {
    if (userTriggered && this.isNextDisabled()) return;
    if (this.isAdvancing) return;
    this.isAdvancing = true;
    try {
      await this.advanceToNextPlayable(userTriggered);
    } finally {
      this.isAdvancing = false;
    }
  }

  /** Re-checks connectivity for an offline LIVE item and restores it if online. */
  async retryLiveItem(id: string): Promise<boolean> {
    const item = this.items().find((i) => i.id === id);
    if (!item) return false;
    const online = await this.checkLiveConnectivity(item);
    if (this.destroyed) return false;
    if (online) {
      this.setItemStatus(item.id, 'live-online');
      this.statusNotice.set(`"${item.title}" is back online.`);
      return true;
    }
    this.setItemStatus(item.id, 'live-offline');
    this.statusNotice.set(`"${item.title}" is still offline.`);
    return false;
  }

  /** Checks whether a LIVE playlist item is currently reachable before repeating it. */
  async checkLiveConnectivity(item: CoVideoPlaylistItem): Promise<boolean> {
    if (!isLivePlaylistItem(item)) return true;

    const customCheck = this.liveConnectivityCheck();
    if (customCheck) {
      try {
        return Boolean(await customCheck(item));
      } catch {
        return false;
      }
    }

    // YouTube live URLs cannot be probed via CORS HEAD; trust unless previously marked offline
    if (parseYouTubeUrl(item.source.src)) {
      return this.getItemStatus(item.id) !== 'live-offline';
    }

    const probeUrl = (item.healthCheckUrl || item.source.src).trim();
    if (!probeUrl || !this.isBrowser || typeof fetch !== 'function') {
      return this.getItemStatus(item.id) !== 'live-offline';
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch(probeUrl, { method: 'HEAD', signal: controller.signal });
      return response.ok;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  protected getBadge(item: CoVideoPlaylistItem) {
    return getPlaylistItemBadge(item);
  }

  protected getItemStatus(id: string): CoVideoPlaylistItemStatus {
    return this.itemStatuses()[id] ?? 'idle';
  }

  protected isItemPlayed(id: string): boolean {
    return this.playedIds().has(id);
  }

  protected onPlayerMediaEvent(event: MediaPlaybackEvent): void {
    const current = this.activeItem();
    if (!current) return;

    if (event.type === 'play') {
      this.setItemStatus(current.id, isLivePlaylistItem(current) ? 'live-online' : 'playing');
    } else if (event.type === 'ended') {
      this.markPlayed(current.id);
      if (isLivePlaylistItem(current)) {
        this.handleLiveEndedOrDropped(current, 'ended');
      } else if (this.repeatMode() === 'one') {
        this.selectItem(current.id, true);
      } else {
        void this.next(false);
      }
    }
  }

  protected onPlayerStreamDropped(): void {
    const current = this.activeItem();
    if (!current) return;
    if (isLivePlaylistItem(current)) {
      this.handleLiveEndedOrDropped(current, 'connection-lost');
    }
  }

  protected onPlayerError(message: string): void {
    const current = this.activeItem();
    if (!current) return;
    if (isLivePlaylistItem(current)) {
      this.handleLiveEndedOrDropped(current, message || 'connection-lost');
    } else {
      this.setItemStatus(current.id, 'error');
    }
  }

  protected onDraftUrlInput(event: Event): void {
    this.draftUrl.set((event.target as HTMLInputElement).value);
  }

  protected onDraftTitleInput(event: Event): void {
    this.draftTitle.set((event.target as HTMLInputElement).value);
  }

  protected onDraftModeChange(event: Event): void {
    this.draftMode.set((event.target as HTMLSelectElement).value as PlaybackModeConfig);
  }

  protected onAddFormSubmit(event: Event): void {
    event.preventDefault();
    if (!this.effectiveAllowAdd()) return;
    const url = this.draftUrl().trim();
    if (!url) return;
    const mode = this.draftMode();
    const yt = parseYouTubeUrl(url);
    const isLive = mode === 'live' || mode === 'live-dvr' || Boolean(yt?.isLiveUrl);
    const label =
      this.draftTitle().trim() ||
      (yt ? `YouTube (${yt.videoId})` : url.split('/').pop()?.split('?')[0] || 'Video');

    this.addItem({
      id: `vpl-${Temporal.Now.instant().epochMilliseconds}-${this.items().length + 1}`,
      title: label,
      source: {
        src: url,
        mode,
        ...(isLive ? { isLive: true } : {}),
        ...(mode === 'live-dvr' ? { dvrWindowSeconds: 1800 } : {}),
      },
    });
    this.draftUrl.set('');
    this.draftTitle.set('');
    this.draftMode.set('auto');
  }

  protected onVideoFilesSelected(event: Event): void {
    if (!this.effectiveAllowAdd() || !this.allowFileUpload()) return;
    const inputEl = event.target as HTMLInputElement;
    const files = inputEl.files ? Array.from(inputEl.files) : [];
    if (files.length === 0 || typeof URL === 'undefined') return;
    const now = Temporal.Now.instant().epochMilliseconds;
    const added: CoVideoPlaylistItem[] = files.map((file, idx) => {
      const blobUrl = URL.createObjectURL(file);
      this.ownedBlobUrls.push(blobUrl);
      return {
        id: `vpl-file-${now}-${idx}`,
        title: this.draftTitle().trim() && files.length === 1 ? this.draftTitle().trim() : file.name,
        source: {
          src: blobUrl,
          ...(file.type ? { mimeType: file.type } : {}),
          mode: 'vod',
          isLive: false,
          protocol: 'native',
        },
      };
    });
    this.addItems(added);
    this.filesAdded.emit(files);
    this.draftTitle.set('');
    inputEl.value = '';
  }

  protected onDragStart(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder()) return;
    this.draggingIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  protected onDragOver(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder() || this.draggingIndex === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dragOverIndex.set(index);
  }

  protected onDragLeave(index: number): void {
    if (this.dragOverIndex() === index) this.dragOverIndex.set(null);
  }

  protected onDrop(index: number, event: DragEvent): void {
    if (!this.effectiveAllowReorder()) return;
    event.preventDefault();
    const from = this.draggingIndex;
    this.draggingIndex = null;
    this.dragOverIndex.set(null);
    if (from !== null && from !== index) {
      this.moveItem(from, index);
    }
  }

  protected onDragEnd(): void {
    this.draggingIndex = null;
    this.dragOverIndex.set(null);
  }

  private handleLiveEndedOrDropped(item: CoVideoPlaylistItem, reason: string): void {
    this.markPlayed(item.id);
    this.setItemStatus(item.id, 'live-offline');
    this.statusNotice.set(`Live "${item.title}" ended or disconnected. Skipping to next video.`);
    this.liveSkipped.emit({ item, reason });
    void this.next(false);
  }

  private async advanceToNextPlayable(userTriggered: boolean): Promise<void> {
    const list = this.items();
    if (list.length === 0) return;

    const current = this.activeItem();
    const currentIdx = this.activeIndex();
    if (current) this.markPlayed(current.id);

    const repeatAll = this.repeatMode() === 'all';
    const candidates: Array<{ readonly item: CoVideoPlaylistItem; readonly isRepeatWrap: boolean }> =
      [];

    if (this.shuffleActive() && list.length > 1) {
      const others = list.filter((it) => it.id !== current?.id);
      const unplayed = others.filter((it) => !this.playedIds().has(it.id));
      const pool = unplayed.length > 0 ? unplayed : repeatAll || userTriggered ? others : [];
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      for (const item of shuffled) {
        candidates.push({ item, isRepeatWrap: unplayed.length === 0 });
      }
    } else {
      for (let i = currentIdx + 1; i < list.length; i += 1) {
        const item = list[i];
        if (item) candidates.push({ item, isRepeatWrap: false });
      }
      if (repeatAll || userTriggered) {
        for (let i = 0; i <= currentIdx; i += 1) {
          const item = list[i];
          if (item && (item.id !== current?.id || list.length === 1)) {
            candidates.push({ item, isRepeatWrap: true });
          }
        }
      }
    }

    for (const { item, isRepeatWrap } of candidates) {
      if (this.destroyed) return;

      if (isLivePlaylistItem(item)) {
        const wasOffline = this.getItemStatus(item.id) === 'live-offline';
        if (isRepeatWrap || wasOffline) {
          const online = await this.checkLiveConnectivity(item);
          if (this.destroyed) return;
          if (!online) {
            this.setItemStatus(item.id, 'live-offline');
            this.liveSkipped.emit({ item, reason: 'offline-during-repeat' });
            continue;
          }
          this.setItemStatus(item.id, 'live-online');
        }
      }

      this.pendingAutoplay.set(true);
      this.activeItemId.set(item.id);
      this.itemChange.emit(item);
      return;
    }

    if (repeatAll) {
      this.statusNotice.set('No online videos available to repeat right now.');
    }
  }

  private setItemStatus(id: string, status: CoVideoPlaylistItemStatus): void {
    this.itemStatuses.update((map) => ({ ...map, [id]: status }));
  }

  private markPlayed(id: string): void {
    this.playedIds.update((set) => {
      const next = new Set(set);
      next.add(id);
      return next;
    });
  }
}
