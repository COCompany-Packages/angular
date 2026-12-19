import { signal, type Signal } from '@angular/core';
import { NativeHtml5Adapter, WebRtcWhepAdapter } from './adapters';
import {
  createIdleCapabilities,
  detectPlaybackModeAndCapabilities,
  type AdapterStreamMetadata,
  type MediaPlaybackEvent,
  type MediaPlaybackEventName,
  type MediaPlaybackSnapshot,
  type MediaProtocolAdapter,
  type MediaSource,
  type PlaybackCapabilities,
  type PlaybackMode,
  type PlaybackModeConfig,
  type PlaybackState,
} from './types';

export interface MediaLiveOptions {
  readonly maxReconnectAttempts?: number;
  readonly reconnectBaseDelayMs?: number;
  readonly liveEdgeThresholdSeconds?: number;
  readonly minDvrWindowSeconds?: number;
}

export interface MediaPlaybackCoreOptions extends MediaLiveOptions {
  readonly mediaKind: 'audio' | 'video';
  readonly adapters?: readonly MediaProtocolAdapter[];
  readonly onEvent?: (event: MediaPlaybackEvent) => void;
}

function secondsToTemporalDuration(seconds: number): Temporal.Duration {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return Temporal.Duration.from({ seconds: safe }).round({ largestUnit: 'hours' });
}

function capabilitiesEqual(a: PlaybackCapabilities, b: PlaybackCapabilities): boolean {
  return (
    a.canPlay === b.canPlay &&
    a.canPause === b.canPause &&
    a.canStop === b.canStop &&
    a.canSeek === b.canSeek &&
    a.canGoLive === b.canGoLive &&
    a.canChangePlaybackRate === b.canChangePlaybackRate &&
    a.hasTimeline === b.hasTimeline &&
    a.hasDuration === b.hasDuration &&
    a.hasDvrWindow === b.hasDvrWindow &&
    a.hasVolumeControl === b.hasVolumeControl &&
    a.hasFullscreen === b.hasFullscreen &&
    a.hasSubtitles === b.hasSubtitles &&
    a.hasQualitySelection === b.hasQualitySelection
  );
}

/**
 * Shared smart playback core powering both `CoAudioPlayerComponent` and `CoVideoPlayerComponent`.
 * Separates `PlaybackMode`, `PlaybackState`, and `PlaybackCapabilities`, computes all timestamps
 * and durations via TC39 `Temporal`, and adapts controls dynamically to real source behavior.
 */
export class MediaPlaybackCore {
  private readonly mediaKind: 'audio' | 'video';
  private adapters: readonly MediaProtocolAdapter[];
  private maxReconnectAttempts: number;
  private reconnectBaseDelayMs: number;
  private liveEdgeThresholdSeconds: number;
  private minDvrWindowSeconds: number;
  private readonly onEvent?: (event: MediaPlaybackEvent) => void;

  private mediaEl: HTMLMediaElement | null = null;
  private activeAdapter: MediaProtocolAdapter | null = null;
  private activeSource: MediaSource | null = null;
  private requestedMode: PlaybackModeConfig = 'auto';
  private adapterMeta: AdapterStreamMetadata = {};
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectAttempt = 0;
  private isReconnecting = false;
  private loadSequence = 0;
  private unbindDomListeners: (() => void) | null = null;

  private readonly snapshotState: ReturnType<typeof signal<MediaPlaybackSnapshot>>;
  readonly snapshot: Signal<MediaPlaybackSnapshot>;

  constructor(options: MediaPlaybackCoreOptions) {
    this.mediaKind = options.mediaKind;
    this.adapters = options.adapters ?? this.buildDefaultAdapters();
    this.maxReconnectAttempts = options.maxReconnectAttempts ?? 4;
    this.reconnectBaseDelayMs = options.reconnectBaseDelayMs ?? 1500;
    this.liveEdgeThresholdSeconds = options.liveEdgeThresholdSeconds ?? 6;
    this.minDvrWindowSeconds = options.minDvrWindowSeconds ?? 15;
    if (options.onEvent) {
      this.onEvent = options.onEvent;
    }

    this.snapshotState = signal<MediaPlaybackSnapshot>(this.buildInitialSnapshot());
    this.snapshot = this.snapshotState.asReadonly();
  }

  /**
   * Replaces the protocol adapter registry used for subsequent `load()` calls.
   */
  setAdapters(adapters?: readonly MediaProtocolAdapter[]): void {
    this.adapters = adapters && adapters.length > 0 ? adapters : this.buildDefaultAdapters();
  }

  /**
   * Updates LIVE/DVR detection and reconnection thresholds at runtime.
   */
  configureLiveOptions(options?: MediaLiveOptions): void {
    if (!options) return;
    if (options.maxReconnectAttempts !== undefined) {
      this.maxReconnectAttempts = Math.max(0, options.maxReconnectAttempts);
    }
    if (options.reconnectBaseDelayMs !== undefined) {
      this.reconnectBaseDelayMs = Math.max(100, options.reconnectBaseDelayMs);
    }
    if (options.liveEdgeThresholdSeconds !== undefined) {
      this.liveEdgeThresholdSeconds = Math.max(1, options.liveEdgeThresholdSeconds);
    }
    if (options.minDvrWindowSeconds !== undefined) {
      this.minDvrWindowSeconds = Math.max(1, options.minDvrWindowSeconds);
    }
    if (this.activeSource) {
      this.recomputeMetricsAndCapabilities();
    }
  }

  private buildDefaultAdapters(): readonly MediaProtocolAdapter[] {
    return [
      new WebRtcWhepAdapter({ includeVideo: this.mediaKind === 'video' }),
      new NativeHtml5Adapter(),
    ];
  }

  attachElement(mediaEl: HTMLMediaElement): void {
    if (this.mediaEl === mediaEl) return;
    this.detachElement();
    this.mediaEl = mediaEl;

    const listeners: Array<[string, EventListener]> = [
      ['loadstart', () => this.transitionState('loading')],
      [
        'loadedmetadata',
        () => {
          this.recomputeMetricsAndCapabilities();
          if (this.snapshotState().state === 'loading') {
            this.transitionState('ready');
          }
        },
      ],
      [
        'canplay',
        () => {
          this.recomputeMetricsAndCapabilities();
          const cur = this.snapshotState().state;
          if (cur === 'loading' || cur === 'buffering' || cur === 'reconnecting' || this.isReconnecting) {
            if (cur === 'reconnecting' || this.isReconnecting) {
              this.isReconnecting = false;
              this.reconnectAttempt = 0;
              this.emit('reconnected', { source: this.activeSource });
            }
            this.transitionState(mediaEl.paused ? 'ready' : 'playing');
          }
        },
      ],
      [
        'playing',
        () => {
          if (this.snapshotState().state === 'reconnecting' || this.isReconnecting) {
            this.isReconnecting = false;
            this.reconnectAttempt = 0;
            this.emit('reconnected', { source: this.activeSource });
          }
          this.recomputeMetricsAndCapabilities();
          this.transitionState('playing');
          this.emit('play', { currentTime: this.snapshotState().currentTime });
        },
      ],
      [
        'pause',
        () => {
          if (mediaEl.ended) return;
          this.transitionState('paused');
          this.emit('pause', { currentTime: this.snapshotState().currentTime });
        },
      ],
      [
        'waiting',
        () => {
          this.transitionState('buffering');
          this.emit('buffering', { buffering: true });
        },
      ],
      [
        'ended',
        () => {
          this.transitionState('ended');
          this.emit('ended', { currentTime: this.snapshotState().currentTime });
        },
      ],
      [
        'timeupdate',
        () => {
          this.recomputeMetricsAndCapabilities();
          this.emit('timeupdate', { currentTime: this.snapshotState().currentTime });
        },
      ],
      [
        'durationchange',
        () => {
          this.recomputeMetricsAndCapabilities();
          this.emit('durationchange', { duration: this.snapshotState().duration });
        },
      ],
      ['progress', () => this.recomputeMetricsAndCapabilities()],
      [
        'ratechange',
        () => this.patchSnapshot({ playbackRate: mediaEl.playbackRate || 1 }),
      ],
      [
        'volumechange',
        () => this.patchSnapshot({ volume: mediaEl.volume, muted: mediaEl.muted }),
      ],
      [
        'error',
        () => {
          const message = mediaEl.error?.message || 'Media playback error occurred.';
          this.handleRecoverableOrFatalError(message, this.snapshotState().detectedMode !== 'vod');
        },
      ],
    ];

    for (const [eventName, listener] of listeners) {
      mediaEl.addEventListener(eventName, listener);
    }

    this.unbindDomListeners = () => {
      for (const [eventName, listener] of listeners) {
        mediaEl.removeEventListener(eventName, listener);
      }
    };
  }

  async load(
    source: MediaSource | null,
    options?: {
      readonly mode?: PlaybackModeConfig;
      readonly autoplay?: boolean;
      readonly isReconnect?: boolean;
    },
  ): Promise<void> {
    this.clearReconnectTimer();
    const seq = ++this.loadSequence;
    const isReconnect = options?.isReconnect === true;

    if (options?.mode !== undefined) {
      this.requestedMode = options.mode;
    }

    if (this.activeAdapter && this.mediaEl) {
      this.activeAdapter.detach(this.mediaEl);
      this.activeAdapter = null;
    }

    this.activeSource = source;
    this.adapterMeta = {};
    if (!isReconnect) {
      this.reconnectAttempt = 0;
      this.isReconnecting = false;
    }

    this.emit('sourcechange', { source });

    if (!source || !source.src.trim()) {
      this.patchSnapshot({
        requestedMode: this.requestedMode,
        state: 'idle',
        capabilities: createIdleCapabilities(this.mediaKind),
        protocolLabel: '',
        errorMessage: null,
        qualities: [],
        activeQualityId: 'auto',
      });
      return;
    }

    this.patchSnapshot({
      requestedMode: this.requestedMode,
      errorMessage: null,
    });
    if (!isReconnect) {
      this.transitionState('loading');
    }

    if (!this.mediaEl) {
      this.recomputeMetricsAndCapabilities();
      return;
    }

    const adapter = this.adapters.find((candidate) => candidate.canHandle(source, this.mediaEl!));
    if (!adapter) {
      this.handleRecoverableOrFatalError('No compatible playback adapter found for this source.', false);
      return;
    }

    this.activeAdapter = adapter;
    try {
      await adapter.attach(this.mediaEl, source, {
        onMetadata: (meta) => {
          if (seq !== this.loadSequence) return;
          this.adapterMeta = { ...this.adapterMeta, ...meta };
          this.recomputeMetricsAndCapabilities();
        },
        onBuffering: (buffering) => {
          if (seq !== this.loadSequence) return;
          if (buffering) {
            this.transitionState('buffering');
            this.emit('buffering', { buffering: true });
          }
        },
        onError: (message, recoverable) => {
          if (seq !== this.loadSequence) return;
          this.handleRecoverableOrFatalError(message, recoverable);
        },
      });
      if (seq !== this.loadSequence) return;
      this.recomputeMetricsAndCapabilities();

      if (options?.autoplay) {
        await this.play();
      }
    } catch (err) {
      if (seq !== this.loadSequence) return;
      const msg = err instanceof Error ? err.message : 'Failed to initialize media source.';
      this.handleRecoverableOrFatalError(msg, this.snapshotState().detectedMode !== 'vod');
    }
  }

  setMode(mode: PlaybackModeConfig): void {
    this.requestedMode = mode;
    this.recomputeMetricsAndCapabilities();
  }

  async play(): Promise<boolean> {
    const mediaEl = this.mediaEl;
    if (!mediaEl || !this.snapshotState().capabilities.canPlay) return false;
    try {
      const res: unknown = mediaEl.play();
      if (res && typeof (res as Promise<unknown>).then === 'function') {
        await (res as Promise<unknown>);
      }
      return !mediaEl.paused;
    } catch {
      return false;
    }
  }

  pause(): void {
    const mediaEl = this.mediaEl;
    if (!mediaEl || !this.snapshotState().capabilities.canPause) return;
    try {
      mediaEl.pause();
    } catch {
      // Ignore in headless environments
    }
  }

  stop(): void {
    const mediaEl = this.mediaEl;
    if (!mediaEl || !this.snapshotState().capabilities.canStop) return;
    try {
      mediaEl.pause();
      if (this.snapshotState().capabilities.canSeek) {
        mediaEl.currentTime = this.snapshotState().seekableStartSeconds;
      }
    } catch {
      // Ignore
    }
    this.transitionState('ready');
  }

  seek(targetSeconds: number): void {
    const mediaEl = this.mediaEl;
    const snap = this.snapshotState();
    if (!mediaEl || !snap.capabilities.canSeek) return;
    const min = snap.seekableStartSeconds;
    const max = snap.seekableEndSeconds > min ? snap.seekableEndSeconds : snap.durationSeconds ?? targetSeconds;
    const clamped = Math.min(max, Math.max(min, targetSeconds));
    mediaEl.currentTime = clamped;
    this.recomputeMetricsAndCapabilities();
  }

  seekBy(deltaSeconds: number): void {
    this.seek(this.snapshotState().currentTimeSeconds + deltaSeconds);
  }

  goLive(): void {
    const mediaEl = this.mediaEl;
    const snap = this.snapshotState();
    if (!mediaEl || !snap.capabilities.canGoLive) return;
    if (this.activeAdapter?.seekToLive) {
      this.activeAdapter.seekToLive(mediaEl);
    } else if (snap.seekableEndSeconds > 0) {
      mediaEl.currentTime = snap.seekableEndSeconds;
    }
    void this.play();
    this.recomputeMetricsAndCapabilities();
  }

  setPlaybackRate(rate: number): void {
    if (!this.mediaEl || !this.snapshotState().capabilities.canChangePlaybackRate) return;
    const clamped = Math.min(2, Math.max(0.5, rate));
    this.mediaEl.playbackRate = clamped;
    this.patchSnapshot({ playbackRate: clamped });
  }

  setVolume(volume: number): void {
    const clamped = Math.min(1, Math.max(0, volume));
    if (this.mediaEl) {
      this.mediaEl.volume = clamped;
      this.mediaEl.muted = clamped === 0;
    }
    this.patchSnapshot({ volume: clamped, muted: clamped === 0 });
  }

  setMuted(muted: boolean): void {
    if (this.mediaEl) {
      this.mediaEl.muted = muted;
    }
    this.patchSnapshot({ muted });
  }

  setQuality(qualityId: string): void {
    if (!this.snapshotState().capabilities.hasQualitySelection) return;
    this.activeAdapter?.setQuality?.(qualityId);
    this.patchSnapshot({ activeQualityId: qualityId });
  }

  /**
   * Allows tests or external metadata hooks to synchronize capabilities immediately
   * after media properties change.
   */
  refreshCapabilities(): void {
    this.recomputeMetricsAndCapabilities();
  }

  detachElement(): void {
    this.clearReconnectTimer();
    this.unbindDomListeners?.();
    this.unbindDomListeners = null;
    if (this.activeAdapter && this.mediaEl) {
      this.activeAdapter.detach(this.mediaEl);
    }
    this.activeAdapter = null;
    this.mediaEl = null;
  }

  destroy(): void {
    this.loadSequence += 1;
    this.detachElement();
  }

  private recomputeMetricsAndCapabilities(): void {
    const prev = this.snapshotState();
    const el = this.mediaEl;

    const rawDuration = el ? el.duration : Number.NaN;
    let seekableStart = 0;
    let seekableEnd = 0;
    if (el && el.seekable && el.seekable.length > 0) {
      seekableStart = el.seekable.start(0);
      seekableEnd = el.seekable.end(el.seekable.length - 1);
    } else if (Number.isFinite(rawDuration) && rawDuration > 0) {
      seekableEnd = rawDuration;
    }

    const currentTimeSeconds = el && Number.isFinite(el.currentTime) ? el.currentTime : 0;
    const hasSubtitles =
      (this.activeSource?.subtitles?.length ?? 0) > 0 ||
      Boolean(el?.textTracks && el.textTracks.length > 0);
    const fullscreenSupported =
      typeof document !== 'undefined' &&
      typeof document.documentElement?.requestFullscreen === 'function';

    const { detectedMode, capabilities } = detectPlaybackModeAndCapabilities({
      mediaKind: this.mediaKind,
      requestedMode: this.requestedMode,
      source: this.activeSource,
      adapterMeta: this.adapterMeta,
      mediaDuration: rawDuration,
      seekableStart,
      seekableEnd,
      hasSubtitles,
      fullscreenSupported,
      minDvrWindowSeconds: this.minDvrWindowSeconds,
    });

    const durationSeconds =
      capabilities.hasDuration && Number.isFinite(rawDuration) && rawDuration > 0
        ? rawDuration
        : null;
    const dvrSpan =
      capabilities.hasDvrWindow
        ? Math.max(seekableEnd - seekableStart, this.adapterMeta.dvrWindowSeconds ?? this.activeSource?.dvrWindowSeconds ?? 0)
        : 0;
    const liveEdgeRef =
      this.adapterMeta.liveSyncPositionSeconds ??
      (seekableEnd > 0 ? seekableEnd : currentTimeSeconds);
    const liveEdgeOffsetSeconds =
      detectedMode === 'live-dvr' ? Math.max(0, liveEdgeRef - currentTimeSeconds) : detectedMode === 'live' ? 0 : null;
    const isAtLiveEdge =
      detectedMode === 'live'
        ? true
        : detectedMode === 'live-dvr'
          ? (liveEdgeOffsetSeconds ?? 0) <= this.liveEdgeThresholdSeconds
          : false;

    this.patchSnapshot({
      requestedMode: this.requestedMode,
      detectedMode,
      capabilities,
      currentTimeSeconds,
      currentTime: secondsToTemporalDuration(currentTimeSeconds),
      durationSeconds,
      duration: durationSeconds !== null ? secondsToTemporalDuration(durationSeconds) : null,
      seekableStartSeconds: seekableStart,
      seekableEndSeconds: seekableEnd,
      dvrWindow: dvrSpan > 0 ? secondsToTemporalDuration(dvrSpan) : null,
      liveEdgeOffsetSeconds,
      liveEdgeOffset:
        liveEdgeOffsetSeconds !== null ? secondsToTemporalDuration(liveEdgeOffsetSeconds) : null,
      isAtLiveEdge,
      protocolLabel: this.adapterMeta.protocolLabel ?? prev.protocolLabel,
      qualities: this.adapterMeta.qualities ?? prev.qualities,
    });

    if (prev.detectedMode !== detectedMode) {
      this.emit('modechange', { previous: prev.detectedMode, current: detectedMode });
    }
    if (!capabilitiesEqual(prev.capabilities, capabilities)) {
      this.emit('capabilitieschange', { capabilities });
    }
    if (prev.isAtLiveEdge !== isAtLiveEdge && detectedMode !== 'vod') {
      this.emit('liveedge', { isAtLiveEdge, offsetSeconds: liveEdgeOffsetSeconds });
    }
  }

  private handleRecoverableOrFatalError(message: string, recoverable: boolean): void {
    this.emit('error', { message, recoverable });

    if (recoverable && this.activeSource && this.reconnectAttempt < this.maxReconnectAttempts) {
      this.isReconnecting = true;
      this.reconnectAttempt += 1;
      const delayMs = this.reconnectBaseDelayMs * Math.pow(2, this.reconnectAttempt - 1);
      this.patchSnapshot({ errorMessage: message, reconnectAttempt: this.reconnectAttempt });
      this.transitionState('reconnecting');
      this.emit('reconnecting', { attempt: this.reconnectAttempt, delayMs });

      this.clearReconnectTimer();
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        if (this.activeSource) {
          void this.load(this.activeSource, {
            mode: this.requestedMode,
            autoplay: true,
            isReconnect: true,
          });
        }
      }, delayMs);
      return;
    }

    this.isReconnecting = false;
    this.patchSnapshot({ errorMessage: message });
    this.transitionState('error');
  }

  private transitionState(next: PlaybackState): void {
    const prev = this.snapshotState().state;
    if (prev === next) return;
    this.patchSnapshot({ state: next });
    this.emit('statechange', { previous: prev, current: next });
  }

  private patchSnapshot(patch: Partial<MediaPlaybackSnapshot>): void {
    this.snapshotState.update((current) => ({
      ...current,
      ...patch,
      updatedAt: Temporal.Now.instant(),
    }));
  }

  private emit(type: MediaPlaybackEventName, payload: unknown): void {
    this.onEvent?.({
      type,
      timestamp: Temporal.Now.instant(),
      payload,
    });
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private buildInitialSnapshot(): MediaPlaybackSnapshot {
    return {
      mediaKind: this.mediaKind,
      requestedMode: 'auto',
      detectedMode: 'vod',
      state: 'idle',
      capabilities: createIdleCapabilities(this.mediaKind),
      currentTimeSeconds: 0,
      currentTime: Temporal.Duration.from({ seconds: 0 }),
      durationSeconds: null,
      duration: null,
      seekableStartSeconds: 0,
      seekableEndSeconds: 0,
      dvrWindow: null,
      liveEdgeOffsetSeconds: null,
      liveEdgeOffset: null,
      isAtLiveEdge: false,
      playbackRate: 1,
      volume: 1,
      muted: false,
      protocolLabel: '',
      qualities: [],
      activeQualityId: 'auto',
      errorMessage: null,
      reconnectAttempt: 0,
      updatedAt: Temporal.Now.instant(),
    };
  }
}
