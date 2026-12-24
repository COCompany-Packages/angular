export type PlaybackMode = 'vod' | 'live' | 'live-dvr';

export type PlaybackModeConfig = 'auto' | PlaybackMode;

export type PlaybackState =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'playing'
  | 'paused'
  | 'buffering'
  | 'ended'
  | 'error'
  | 'reconnecting';

export interface PlaybackCapabilities {
  readonly canPlay: boolean;
  readonly canPause: boolean;
  readonly canStop: boolean;
  readonly canSeek: boolean;
  readonly canGoLive: boolean;
  readonly canChangePlaybackRate: boolean;
  readonly hasTimeline: boolean;
  readonly hasDuration: boolean;
  readonly hasDvrWindow: boolean;
  readonly hasVolumeControl: boolean;
  readonly hasFullscreen: boolean;
  readonly hasSubtitles: boolean;
  readonly hasQualitySelection: boolean;
}

export type MediaProtocolHint =
  | 'native'
  | 'hls'
  | 'dash'
  | 'webrtc'
  | 'icecast'
  | 'mpegts'
  | 'flv'
  | 'youtube';

export interface MediaSubtitleTrack {
  readonly id: string;
  readonly label: string;
  readonly language: string;
  readonly src?: string;
  readonly default?: boolean;
}

export interface MediaQualityLevel {
  readonly id: string;
  readonly label: string;
  readonly height?: number;
  readonly bitrate?: number;
}

export interface MediaDrmConfig {
  readonly servers: Readonly<Record<string, string>>;
  readonly advanced?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly licenseHeaders?:
    | Readonly<Record<string, string>>
    | (() => Readonly<Record<string, string>>);
}

export interface MediaSource {
  readonly src: string;
  readonly mimeType?: string;
  readonly protocol?: MediaProtocolHint;
  readonly mode?: PlaybackModeConfig;
  readonly isLive?: boolean;
  readonly dvrWindowSeconds?: number;
  readonly allowPause?: boolean;
  readonly allowSeek?: boolean;
  readonly allowFallbackOnError?: boolean;
  readonly title?: string;
  readonly posterUrl?: string;
  readonly subtitles?: readonly MediaSubtitleTrack[];
  readonly headers?: Readonly<Record<string, string>>;
  readonly drm?: MediaDrmConfig;
  readonly transformUrl?: (url: string) => string;
  /** Optional fallback source (e.g. a server-remuxed MP4 stream) used if native decoding fails. */
  readonly fallbackSrc?: string;
}

export interface CoAudioPlaylistItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly artworkUrl?: string;
  readonly durationLabel?: string;
  readonly source: MediaSource;
  readonly played?: boolean;
}

export type CoVideoPlaylistItemStatus =
  | 'idle'
  | 'playing'
  | 'played'
  | 'live-online'
  | 'live-offline'
  | 'error';

export interface CoVideoPlaylistItem {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly thumbnailUrl?: string;
  readonly durationLabel?: string;
  readonly source: MediaSource;
  /** Optional probe URL checked before re-including a LIVE item in a repeat cycle. */
  readonly healthCheckUrl?: string;
}

export interface CoPlayerLabels {
  readonly live?: string;
  readonly liveDvr?: string;
  readonly buffering?: string;
  readonly reconnecting?: string;
  readonly play?: string;
  readonly pause?: string;
  readonly pauseDisabled?: string;
  readonly stop?: string;
  readonly rewind?: string;
  readonly forward?: string;
  readonly previous?: string;
  readonly next?: string;
  readonly shuffle?: string;
  readonly repeat?: string;
  readonly goLive?: string;
  readonly mute?: string;
  readonly unmute?: string;
  readonly volume?: string;
  readonly playbackSpeed?: string;
  readonly subtitlesEnable?: string;
  readonly subtitlesDisable?: string;
  readonly subtitlesUnavailable?: string;
  readonly quality?: string;
  readonly fullscreenEnter?: string;
  readonly fullscreenExit?: string;
  readonly expandToBar?: string;
  readonly collapseToCard?: string;
  readonly pinBar?: string;
  readonly unpinBar?: string;
  readonly playlist?: string;
  readonly playlistEmpty?: string;
  readonly played?: string;
  readonly moveUp?: string;
  readonly moveDown?: string;
  readonly removeItem?: string;
  readonly position?: string;
}

export interface AdapterStreamMetadata {
  readonly protocolLabel?: string;
  readonly isLive?: boolean;
  readonly dvrWindowSeconds?: number;
  readonly supportsPause?: boolean;
  readonly supportsSeek?: boolean;
  readonly supportsRateChange?: boolean;
  readonly qualities?: readonly MediaQualityLevel[];
  readonly liveSyncPositionSeconds?: number;
}

export interface MediaPlaybackSnapshot {
  readonly mediaKind: 'audio' | 'video';
  readonly requestedMode: PlaybackModeConfig;
  readonly detectedMode: PlaybackMode;
  readonly state: PlaybackState;
  readonly capabilities: PlaybackCapabilities;
  readonly currentTimeSeconds: number;
  readonly currentTime: Temporal.Duration;
  readonly bufferedEndSeconds: number;
  readonly durationSeconds: number | null;
  readonly duration: Temporal.Duration | null;
  readonly seekableStartSeconds: number;
  readonly seekableEndSeconds: number;
  readonly dvrWindow: Temporal.Duration | null;
  readonly liveEdgeOffsetSeconds: number | null;
  readonly liveEdgeOffset: Temporal.Duration | null;
  readonly isAtLiveEdge: boolean;
  readonly playbackRate: number;
  readonly volume: number;
  readonly muted: boolean;
  readonly protocolLabel: string;
  readonly qualities: readonly MediaQualityLevel[];
  readonly activeQualityId: string;
  readonly errorMessage: string | null;
  readonly reconnectAttempt: number;
  readonly updatedAt: Temporal.Instant;
}

export type MediaPlaybackEventName =
  | 'play'
  | 'pause'
  | 'ended'
  | 'timeupdate'
  | 'durationchange'
  | 'buffering'
  | 'error'
  | 'sourcechange'
  | 'modechange'
  | 'statechange'
  | 'capabilitieschange'
  | 'liveedge'
  | 'reconnecting'
  | 'reconnected'
  | 'protocolchange'
  | 'streamdrop'
  | 'automuted';

export interface MediaPlaybackEvent<TPayload = unknown> {
  readonly type: MediaPlaybackEventName;
  readonly timestamp: Temporal.Instant;
  readonly payload: TPayload;
}

export interface MediaProtocolAdapterHooks {
  readonly onMetadata: (meta: AdapterStreamMetadata) => void;
  readonly onBuffering: (buffering: boolean) => void;
  readonly onError: (message: string, recoverable: boolean) => void;
}

export interface MediaProtocolAdapter {
  readonly name: string;
  canHandle(source: MediaSource, mediaEl: HTMLMediaElement): boolean;
  attach(
    mediaEl: HTMLMediaElement,
    source: MediaSource,
    hooks: MediaProtocolAdapterHooks,
  ): Promise<void>;
  setQuality?(qualityId: string): void;
  seekToLive?(mediaEl: HTMLMediaElement): void;
  detach(mediaEl: HTMLMediaElement): void;
}

export interface ModeDetectionInput {
  readonly mediaKind: 'audio' | 'video';
  readonly requestedMode: PlaybackModeConfig;
  readonly source: MediaSource | null;
  readonly adapterMeta: AdapterStreamMetadata;
  readonly mediaDuration: number;
  readonly seekableStart: number;
  readonly seekableEnd: number;
  readonly hasSubtitles: boolean;
  readonly fullscreenSupported: boolean;
  readonly minDvrWindowSeconds?: number;
}

export interface ModeDetectionResult {
  readonly detectedMode: PlaybackMode;
  readonly capabilities: PlaybackCapabilities;
}

export function createIdleCapabilities(mediaKind: 'audio' | 'video'): PlaybackCapabilities {
  return {
    canPlay: false,
    canPause: false,
    canStop: false,
    canSeek: false,
    canGoLive: false,
    canChangePlaybackRate: false,
    hasTimeline: false,
    hasDuration: false,
    hasDvrWindow: false,
    hasVolumeControl: true,
    hasFullscreen: mediaKind === 'video',
    hasSubtitles: false,
    hasQualitySelection: false,
  };
}

/**
 * Pure multi-signal detector that separates requested mode, detected mode,
 * and real runtime capabilities without assuming every live stream has DVR.
 */
export function detectPlaybackModeAndCapabilities(
  input: ModeDetectionInput,
): ModeDetectionResult {
  const minDvrWindow = input.minDvrWindowSeconds ?? 15;
  const seekableSpan = Math.max(0, input.seekableEnd - input.seekableStart);
  const finiteDuration = Number.isFinite(input.mediaDuration) && input.mediaDuration > 0;
  const infiniteDuration = input.mediaDuration === Number.POSITIVE_INFINITY;

  const reportedDvrSeconds =
    input.adapterMeta.dvrWindowSeconds ?? input.source?.dvrWindowSeconds ?? 0;
  const effectiveDvrSeconds = Math.max(reportedDvrSeconds, infiniteDuration ? seekableSpan : 0);

  let detectedMode: PlaybackMode;
  if (input.requestedMode !== 'auto') {
    detectedMode = input.requestedMode;
  } else if (input.source?.mode && input.source.mode !== 'auto') {
    detectedMode = input.source.mode;
  } else {
    const adapterSaysLive = input.adapterMeta.isLive;
    const sourceSaysLive = input.source?.isLive;
    const protocolIsLiveByNature =
      input.source?.protocol === 'webrtc' || input.source?.protocol === 'icecast';

    const isLive =
      adapterSaysLive ??
      sourceSaysLive ??
      (protocolIsLiveByNature ? true : infiniteDuration ? true : finiteDuration ? false : false);

    if (!isLive) {
      detectedMode = 'vod';
    } else if (effectiveDvrSeconds >= minDvrWindow) {
      detectedMode = 'live-dvr';
    } else {
      detectedMode = 'live';
    }
  }

  const hasSource = Boolean(input.source?.src?.trim());
  const hasQualities = (input.adapterMeta.qualities?.length ?? 0) > 1;
  const hasFullscreen = input.mediaKind === 'video' && input.fullscreenSupported;

  if (!hasSource) {
    return {
      detectedMode,
      capabilities: createIdleCapabilities(input.mediaKind),
    };
  }

  if (detectedMode === 'vod') {
    const canSeek = input.source?.allowSeek ?? input.adapterMeta.supportsSeek ?? true;
    return {
      detectedMode,
      capabilities: {
        canPlay: true,
        canPause: input.source?.allowPause ?? input.adapterMeta.supportsPause ?? true,
        canStop: true,
        canSeek,
        canGoLive: false,
        canChangePlaybackRate: input.adapterMeta.supportsRateChange ?? true,
        hasTimeline: canSeek || finiteDuration,
        hasDuration: finiteDuration,
        hasDvrWindow: false,
        hasVolumeControl: true,
        hasFullscreen,
        hasSubtitles: input.hasSubtitles,
        hasQualitySelection: hasQualities,
      },
    };
  }

  if (detectedMode === 'live-dvr') {
    const hasWindow = effectiveDvrSeconds >= minDvrWindow || seekableSpan > 0;
    const canSeek = (input.source?.allowSeek ?? input.adapterMeta.supportsSeek ?? true) && hasWindow;
    return {
      detectedMode,
      capabilities: {
        canPlay: true,
        canPause: input.source?.allowPause ?? input.adapterMeta.supportsPause ?? true,
        canStop: true,
        canSeek,
        canGoLive: true,
        canChangePlaybackRate: input.adapterMeta.supportsRateChange ?? false,
        hasTimeline: hasWindow,
        hasDuration: false,
        hasDvrWindow: hasWindow,
        hasVolumeControl: true,
        hasFullscreen,
        hasSubtitles: input.hasSubtitles,
        hasQualitySelection: hasQualities,
      },
    };
  }

  // Pure LIVE (no DVR window)
  const canPause = input.source?.allowPause ?? input.adapterMeta.supportsPause ?? false;
  return {
    detectedMode: 'live',
    capabilities: {
      canPlay: true,
      canPause,
      canStop: true,
      canSeek: false,
      canGoLive: false,
      canChangePlaybackRate: false,
      hasTimeline: false,
      hasDuration: false,
      hasDvrWindow: false,
      hasVolumeControl: true,
      hasFullscreen,
      hasSubtitles: input.hasSubtitles,
      hasQualitySelection: hasQualities,
    },
  };
}
