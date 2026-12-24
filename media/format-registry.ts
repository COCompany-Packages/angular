import type { MediaProtocolHint, MediaSource } from './types';

export type MediaContainerFamily =
  | 'mp4'
  | 'webm'
  | 'mkv'
  | 'mov'
  | 'ogg'
  | '3gp'
  | 'mpeg-ts'
  | 'flv'
  | 'avi'
  | 'wmv'
  | 'hls'
  | 'dash'
  | 'webrtc'
  | 'icecast'
  | 'youtube'
  | 'mp3'
  | 'aac'
  | 'wav'
  | 'flac'
  | 'opus'
  | 'unknown';

export interface MediaFormatDescriptor {
  readonly family: MediaContainerFamily;
  readonly label: string;
  readonly kind: 'video' | 'audio' | 'adaptive';
  readonly extensions: readonly string[];
  readonly mimeTypes: readonly string[];
  /** Browser-friendly probe MIME types for `HTMLMediaElement.canPlayType`. */
  readonly probeMimeTypes: readonly string[];
  readonly requiresAdapter:
    | 'none'
    | 'hls'
    | 'dash'
    | 'webrtc'
    | 'mpegts'
    | 'youtube'
    | 'server-remux';
}

export interface YouTubeSourceInfo {
  readonly videoId: string;
  readonly listId?: string;
  readonly startSeconds?: number;
  readonly isLiveUrl: boolean;
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

function parseYouTubeTimestamp(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) return Number.parseInt(trimmed, 10);
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i.exec(trimmed);
  if (!match) return undefined;
  const h = Number.parseInt(match[1] ?? '0', 10);
  const m = Number.parseInt(match[2] ?? '0', 10);
  const s = Number.parseInt(match[3] ?? '0', 10);
  const total = h * 3600 + m * 60 + s;
  return total > 0 ? total : undefined;
}

/**
 * Parses standard YouTube URLs (`watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`,
 * `music.youtube.com`, and `youtube-nocookie.com`) into a validated `YouTubeSourceInfo`.
 */
export function parseYouTubeUrl(rawUrl: string): YouTubeSourceInfo | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);
  let videoId: string | null = null;
  let isLiveUrl = false;

  if (host === 'youtu.be') {
    videoId = segments[0] ?? null;
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    if (segments[0] === 'watch') {
      videoId = parsed.searchParams.get('v');
    } else if (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'v') {
      videoId = segments[1] ?? null;
    } else if (segments[0] === 'live') {
      videoId = segments[1] ?? null;
      isLiveUrl = true;
    }
  } else {
    return null;
  }

  if (!videoId || !YOUTUBE_ID_RE.test(videoId)) return null;

  const listId = parsed.searchParams.get('list')?.trim() || undefined;
  const startSeconds =
    parseYouTubeTimestamp(parsed.searchParams.get('t')) ??
    parseYouTubeTimestamp(parsed.searchParams.get('start'));

  return {
    videoId,
    ...(listId ? { listId } : {}),
    ...(startSeconds !== undefined ? { startSeconds } : {}),
    isLiveUrl,
  };
}

/**
 * Builds an official privacy-enhanced YouTube embed URL suitable for `<iframe>` playback.
 */
export function buildYouTubeEmbedUrl(
  info: YouTubeSourceInfo,
  options?: {
    readonly autoplay?: boolean;
    readonly muted?: boolean;
    readonly controls?: boolean;
    readonly privacyEnhanced?: boolean;
    readonly origin?: string;
  },
): string {
  const host =
    options?.privacyEnhanced === false
      ? 'https://www.youtube.com'
      : 'https://www.youtube-nocookie.com';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    enablejsapi: '1',
  });
  if (options?.controls === false) params.set('controls', '0');
  if (options?.autoplay) params.set('autoplay', '1');
  if (options?.muted) params.set('mute', '1');
  if (info.listId) params.set('list', info.listId);
  if (info.startSeconds !== undefined && info.startSeconds > 0) {
    params.set('start', String(info.startSeconds));
  }
  if (options?.origin) params.set('origin', options.origin);

  return `${host}/embed/${info.videoId}?${params.toString()}`;
}

/**
 * Comprehensive registry of video/audio containers and streaming protocols
 * recognized by `@co-company/angular/media`.
 */
export const SUPPORTED_MEDIA_FORMATS: readonly MediaFormatDescriptor[] = [
  // Adaptive & live streaming protocols
  {
    family: 'hls',
    label: 'HLS',
    kind: 'adaptive',
    extensions: ['.m3u8'],
    mimeTypes: ['application/vnd.apple.mpegurl', 'application/x-mpegurl', 'audio/mpegurl'],
    probeMimeTypes: ['application/vnd.apple.mpegurl'],
    requiresAdapter: 'hls',
  },
  {
    family: 'dash',
    label: 'MPEG-DASH',
    kind: 'adaptive',
    extensions: ['.mpd'],
    mimeTypes: ['application/dash+xml'],
    probeMimeTypes: ['application/dash+xml'],
    requiresAdapter: 'dash',
  },
  {
    family: 'webrtc',
    label: 'WebRTC WHEP',
    kind: 'adaptive',
    extensions: [],
    mimeTypes: ['application/sdp'],
    probeMimeTypes: [],
    requiresAdapter: 'webrtc',
  },
  {
    family: 'icecast',
    label: 'Live Audio Stream',
    kind: 'audio',
    extensions: [],
    mimeTypes: [],
    probeMimeTypes: ['audio/mpeg', 'audio/aac', 'audio/ogg'],
    requiresAdapter: 'none',
  },
  {
    family: 'youtube',
    label: 'YouTube',
    kind: 'adaptive',
    extensions: [],
    mimeTypes: [],
    probeMimeTypes: [],
    requiresAdapter: 'youtube',
  },
  // Video containers
  {
    family: 'mp4',
    label: 'MP4',
    kind: 'video',
    extensions: ['.mp4', '.m4v', '.f4v'],
    mimeTypes: ['video/mp4', 'video/x-m4v'],
    probeMimeTypes: ['video/mp4; codecs="avc1.42E01E, mp4a.40.2"', 'video/mp4'],
    requiresAdapter: 'none',
  },
  {
    family: 'webm',
    label: 'WebM',
    kind: 'video',
    extensions: ['.webm'],
    mimeTypes: ['video/webm', 'audio/webm'],
    probeMimeTypes: ['video/webm; codecs="vp9, opus"', 'video/webm'],
    requiresAdapter: 'none',
  },
  {
    family: 'mkv',
    label: 'MKV',
    kind: 'video',
    extensions: ['.mkv', '.mk3d', '.mka'],
    mimeTypes: ['video/x-matroska', 'video/matroska', 'audio/x-matroska'],
    probeMimeTypes: ['video/x-matroska', 'video/webm'],
    requiresAdapter: 'none',
  },
  {
    family: 'mov',
    label: 'MOV',
    kind: 'video',
    extensions: ['.mov', '.qt'],
    mimeTypes: ['video/quicktime'],
    probeMimeTypes: ['video/quicktime', 'video/mp4'],
    requiresAdapter: 'none',
  },
  {
    family: 'ogg',
    label: 'OGG',
    kind: 'video',
    extensions: ['.ogv', '.ogg', '.oga', '.ogx'],
    mimeTypes: ['video/ogg', 'audio/ogg', 'application/ogg'],
    probeMimeTypes: ['video/ogg', 'audio/ogg'],
    requiresAdapter: 'none',
  },
  {
    family: '3gp',
    label: '3GP',
    kind: 'video',
    extensions: ['.3gp', '.3g2'],
    mimeTypes: ['video/3gpp', 'video/3gpp2'],
    probeMimeTypes: ['video/3gpp', 'video/mp4'],
    requiresAdapter: 'none',
  },
  {
    family: 'mpeg-ts',
    label: 'MPEG-TS',
    kind: 'video',
    extensions: ['.ts', '.m2ts', '.mts'],
    mimeTypes: ['video/mp2t'],
    probeMimeTypes: ['video/mp2t'],
    requiresAdapter: 'mpegts',
  },
  {
    family: 'flv',
    label: 'FLV',
    kind: 'video',
    extensions: ['.flv'],
    mimeTypes: ['video/x-flv'],
    probeMimeTypes: ['video/x-flv'],
    requiresAdapter: 'mpegts',
  },
  {
    family: 'avi',
    label: 'AVI',
    kind: 'video',
    extensions: ['.avi'],
    mimeTypes: ['video/x-msvideo', 'video/avi'],
    probeMimeTypes: ['video/x-msvideo'],
    requiresAdapter: 'server-remux',
  },
  {
    family: 'wmv',
    label: 'WMV',
    kind: 'video',
    extensions: ['.wmv', '.asf'],
    mimeTypes: ['video/x-ms-wmv', 'video/x-ms-asf'],
    probeMimeTypes: ['video/x-ms-wmv'],
    requiresAdapter: 'server-remux',
  },
  // Audio containers
  {
    family: 'mp3',
    label: 'MP3',
    kind: 'audio',
    extensions: ['.mp3'],
    mimeTypes: ['audio/mpeg', 'audio/mp3'],
    probeMimeTypes: ['audio/mpeg'],
    requiresAdapter: 'none',
  },
  {
    family: 'aac',
    label: 'AAC',
    kind: 'audio',
    extensions: ['.aac', '.m4a', '.m4b'],
    mimeTypes: ['audio/aac', 'audio/mp4', 'audio/x-m4a'],
    probeMimeTypes: ['audio/mp4; codecs="mp4a.40.2"', 'audio/aac'],
    requiresAdapter: 'none',
  },
  {
    family: 'wav',
    label: 'WAV',
    kind: 'audio',
    extensions: ['.wav', '.wave'],
    mimeTypes: ['audio/wav', 'audio/x-wav', 'audio/wave'],
    probeMimeTypes: ['audio/wav'],
    requiresAdapter: 'none',
  },
  {
    family: 'flac',
    label: 'FLAC',
    kind: 'audio',
    extensions: ['.flac'],
    mimeTypes: ['audio/flac', 'audio/x-flac'],
    probeMimeTypes: ['audio/flac'],
    requiresAdapter: 'none',
  },
  {
    family: 'opus',
    label: 'Opus',
    kind: 'audio',
    extensions: ['.opus', '.weba'],
    mimeTypes: ['audio/opus', 'audio/webm; codecs="opus"'],
    probeMimeTypes: ['audio/ogg; codecs="opus"', 'audio/webm; codecs="opus"'],
    requiresAdapter: 'none',
  },
];

const UNKNOWN_FORMAT: MediaFormatDescriptor = {
  family: 'unknown',
  label: 'HTML5 Media',
  kind: 'video',
  extensions: [],
  mimeTypes: [],
  probeMimeTypes: [],
  requiresAdapter: 'none',
};

function byFamily(family: MediaContainerFamily): MediaFormatDescriptor {
  return SUPPORTED_MEDIA_FORMATS.find((f) => f.family === family) ?? UNKNOWN_FORMAT;
}

function protocolHintToFamily(hint?: MediaProtocolHint): MediaContainerFamily | null {
  switch (hint) {
    case 'hls':
      return 'hls';
    case 'dash':
      return 'dash';
    case 'webrtc':
      return 'webrtc';
    case 'icecast':
      return 'icecast';
    case 'mpegts':
      return 'mpeg-ts';
    case 'flv':
      return 'flv';
    case 'youtube':
      return 'youtube';
    default:
      return null;
  }
}

function extractCleanPathname(rawUrl: string): string {
  const withoutHash = rawUrl.split('#')[0] ?? rawUrl;
  const withoutQuery = withoutHash.split('?')[0] ?? withoutHash;
  return withoutQuery.toLowerCase();
}

/**
 * Detects the media container or streaming protocol from explicit protocol hint,
 * MIME type, or URL file extension.
 */
export function detectMediaFormat(
  source: Pick<MediaSource, 'src' | 'mimeType' | 'protocol'>,
): MediaFormatDescriptor {
  const hinted = protocolHintToFamily(source.protocol);
  if (hinted) {
    return byFamily(hinted);
  }

  if (parseYouTubeUrl(source.src)) {
    return byFamily('youtube');
  }

  const mime = source.mimeType?.split(';')[0]?.trim().toLowerCase();
  if (mime) {
    const mimeMatch = SUPPORTED_MEDIA_FORMATS.find((f) =>
      f.mimeTypes.some((m) => m.split(';')[0]?.toLowerCase() === mime),
    );
    if (mimeMatch) return mimeMatch;
  }

  const cleanPath = extractCleanPathname(source.src || '');
  if (/\/whep$/i.test(cleanPath)) {
    return byFamily('webrtc');
  }

  for (const format of SUPPORTED_MEDIA_FORMATS) {
    if (format.extensions.some((ext) => cleanPath.endsWith(ext))) {
      return format;
    }
  }

  return UNKNOWN_FORMAT;
}

/**
 * Queries the browser's `HTMLMediaElement.canPlayType()` across a format's probe MIME list.
 */
export function getBrowserPlayability(
  mediaEl: HTMLMediaElement,
  format: MediaFormatDescriptor,
): 'probably' | 'maybe' | '' {
  if (typeof mediaEl.canPlayType !== 'function') return '';
  let best: 'probably' | 'maybe' | '' = '';
  for (const mime of format.probeMimeTypes) {
    const res = mediaEl.canPlayType(mime);
    if (res === 'probably') return 'probably';
    if (res === 'maybe') best = 'maybe';
  }
  return best;
}

/**
 * Produces an actionable human-readable error message from a browser `MediaError` and source format.
 */
export function describeMediaError(
  error: MediaError | null | undefined,
  source: MediaSource | null,
): string {
  const format = source ? detectMediaFormat(source) : UNKNOWN_FORMAT;
  const label = format.family !== 'unknown' ? format.label : 'media';

  if (!error) {
    return `Unable to play ${label} source.`;
  }

  if (error.message && error.message.trim().length > 0) {
    return error.message;
  }

  switch (error.code) {
    case 1:
      return 'Playback was aborted before completion.';
    case 2:
      return `Network error while loading ${label} stream.`;
    case 3:
      return `Browser failed to decode ${label} codecs (unsupported video/audio codec in container).`;
    case 4:
      if (format.family === 'mkv' || format.family === 'avi' || format.family === 'wmv') {
        return `This browser cannot natively decode the ${label} container/codecs. Remux to MP4 (H.264/AAC) or WebM for universal playback.`;
      }
      if (format.requiresAdapter === 'mpegts') {
        return `${label} playback requires the optional mpegts.js adapter (createMpegTsAdapter).`;
      }
      return `Unsupported ${label} source or inaccessible media URL.`;
    default:
      return `Media playback error (code ${error.code}).`;
  }
}
