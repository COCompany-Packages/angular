import type {
  MediaProtocolAdapter,
  MediaProtocolAdapterHooks,
  MediaQualityLevel,
  MediaSource,
} from './types';

function isHlsSource(source: MediaSource): boolean {
  if (source.protocol === 'hls') return true;
  if (source.mimeType?.toLowerCase().includes('mpegurl')) return true;
  return /\.m3u8(\?|$)/i.test(source.src);
}

function isDashSource(source: MediaSource): boolean {
  if (source.protocol === 'dash') return true;
  if (source.mimeType?.toLowerCase().includes('dash+xml')) return true;
  return /\.mpd(\?|$)/i.test(source.src);
}

function isWebRtcSource(source: MediaSource): boolean {
  return source.protocol === 'webrtc' || /\/whep(\?|$)/i.test(source.src);
}

function resolveSourceUrl(
  url: string,
  source: MediaSource,
  fallbackTransform?: (url: string) => string,
): string {
  const fn = source.transformUrl ?? fallbackTransform;
  return fn ? fn(url) : url;
}

/**
 * Zero-dependency HTML5 native adapter supporting MP4, WebM, MP3, AAC, WAV, OGG,
 * progressive Icecast streams, and native Safari HLS.
 */
export class NativeHtml5Adapter implements MediaProtocolAdapter {
  readonly name = 'native-html5';

  canHandle(source: MediaSource, mediaEl: HTMLMediaElement): boolean {
    if (source.drm || isWebRtcSource(source) || isDashSource(source)) return false;
    if (isHlsSource(source)) {
      return Boolean(mediaEl.canPlayType?.('application/vnd.apple.mpegurl'));
    }
    return true;
  }

  async attach(
    mediaEl: HTMLMediaElement,
    source: MediaSource,
    hooks: MediaProtocolAdapterHooks,
  ): Promise<void> {
    const isIcecast = source.protocol === 'icecast';
    hooks.onMetadata({
      protocolLabel: isIcecast
        ? 'Live Audio Stream'
        : isHlsSource(source)
          ? 'Native HLS'
          : 'HTML5 Media',
      ...(isIcecast
        ? { isLive: true, dvrWindowSeconds: 0, supportsPause: false, supportsSeek: false }
        : {}),
    });
    mediaEl.src = resolveSourceUrl(source.src, source);
    if (typeof mediaEl.load === 'function') {
      mediaEl.load();
    }
  }

  detach(mediaEl: HTMLMediaElement): void {
    try {
      mediaEl.pause();
    } catch {
      // Ignore in headless environments
    }
    mediaEl.removeAttribute('src');
    if (typeof mediaEl.load === 'function') {
      try {
        mediaEl.load();
      } catch {
        // Ignore in headless environments
      }
    }
  }
}

export interface WebRtcWhepAdapterOptions {
  readonly includeVideo: boolean;
  /** Maximum milliseconds to wait for media tracks after SDP answer (default: 7500). */
  readonly trackTimeoutMs?: number;
}

/**
 * Zero-dependency WebRTC WHEP adapter using standard browser `RTCPeerConnection`,
 * with media track watchdog and connection-drop detection.
 */
export class WebRtcWhepAdapter implements MediaProtocolAdapter {
  readonly name = 'webrtc-whep';
  private pc: RTCPeerConnection | null = null;
  private trackWatchdog: ReturnType<typeof setTimeout> | null = null;
  private readonly includeVideo: boolean;
  private readonly trackTimeoutMs: number;

  constructor(options: WebRtcWhepAdapterOptions) {
    this.includeVideo = options.includeVideo;
    this.trackTimeoutMs = options.trackTimeoutMs ?? 7_500;
  }

  canHandle(source: MediaSource): boolean {
    return isWebRtcSource(source) && typeof RTCPeerConnection !== 'undefined';
  }

  async attach(
    mediaEl: HTMLMediaElement,
    source: MediaSource,
    hooks: MediaProtocolAdapterHooks,
  ): Promise<void> {
    this.detach(mediaEl);
    hooks.onMetadata({
      protocolLabel: this.includeVideo ? 'WebRTC WHEP' : 'WebRTC Audio',
      isLive: true,
      dvrWindowSeconds: 0,
      supportsPause: false,
      supportsSeek: false,
      supportsRateChange: false,
    });

    const pc = new RTCPeerConnection();
    this.pc = pc;
    if (this.includeVideo) {
      pc.addTransceiver('video', { direction: 'recvonly' });
    }
    pc.addTransceiver('audio', { direction: 'recvonly' });

    const stream = new MediaStream();
    let receivedTrack = false;

    pc.ontrack = (event) => {
      receivedTrack = true;
      this.clearWatchdog();
      stream.addTrack(event.track);
      if (mediaEl.srcObject !== stream) {
        mediaEl.srcObject = stream;
      }
    };

    const handleDisconnect = () => {
      if (
        pc.connectionState === 'failed' ||
        pc.connectionState === 'disconnected' ||
        pc.iceConnectionState === 'failed'
      ) {
        this.clearWatchdog();
        hooks.onError('WebRTC connection interrupted.', true);
      }
    };
    pc.onconnectionstatechange = handleDisconnect;
    pc.oniceconnectionstatechange = handleDisconnect;

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const targetUrl = resolveSourceUrl(source.src, source);
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/sdp',
        ...(source.headers ?? {}),
      },
      body: offer.sdp ?? '',
    });

    if (!response.ok) {
      this.detach(mediaEl);
      throw new Error(`WHEP signaling failed (HTTP ${response.status}).`);
    }

    const answerSdp = await response.text();
    await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

    if (this.trackTimeoutMs > 0) {
      this.clearWatchdog();
      this.trackWatchdog = setTimeout(() => {
        this.trackWatchdog = null;
        if (!receivedTrack && this.pc === pc) {
          hooks.onError('WebRTC media track timeout.', true);
        }
      }, this.trackTimeoutMs);
    }
  }

  detach(mediaEl: HTMLMediaElement): void {
    this.clearWatchdog();
    this.pc?.close();
    this.pc = null;
    mediaEl.srcObject = null;
  }

  private clearWatchdog(): void {
    if (this.trackWatchdog !== null) {
      clearTimeout(this.trackWatchdog);
      this.trackWatchdog = null;
    }
  }
}

async function importOptionalPeer(specifier: string): Promise<{ default?: unknown }> {
  return (await import(/* @vite-ignore */ specifier)) as { default?: unknown };
}

export interface HlsJsAdapterOptions {
  readonly loader?: () => Promise<{ default?: unknown }>;
  readonly transformUrl?: (url: string) => string;
}

/**
 * Optional pluggable HLS.js adapter factory. Supports dynamic URL transformation
 * (e.g., query-string tokens on sub-playlists and segments) and adaptive quality levels.
 */
export function createHlsJsAdapter(
  loaderOrOptions?: (() => Promise<{ default?: unknown }>) | HlsJsAdapterOptions,
): MediaProtocolAdapter {
  const options: HlsJsAdapterOptions =
    typeof loaderOrOptions === 'function' ? { loader: loaderOrOptions } : (loaderOrOptions ?? {});

  let hlsInstance: {
    destroy(): void;
    currentLevel: number;
    liveSyncPosition?: number | null;
  } | null = null;

  return {
    name: 'hls.js',
    canHandle(source: MediaSource): boolean {
      return !source.drm && isHlsSource(source);
    },
    async attach(mediaEl, source, hooks) {
      const mod = options.loader ? await options.loader() : await importOptionalPeer('hls.js');
      const HlsCtor = ((mod as { default?: unknown }).default ?? mod) as {
        isSupported(): boolean;
        Events: Record<string, string>;
        new (cfg: Record<string, unknown>): {
          loadSource(url: string): void;
          attachMedia(el: HTMLMediaElement): void;
          on(ev: string, cb: (event: string, data: Record<string, unknown>) => void): void;
          destroy(): void;
          currentLevel: number;
          liveSyncPosition?: number | null;
        };
      };

      if (!HlsCtor.isSupported()) {
        throw new Error('HLS playback is not supported in this browser.');
      }

      const urlTransform = source.transformUrl ?? options.transformUrl;
      const hls = new HlsCtor({
        enableWorker: true,
        lowLatencyMode: source.isLive !== false,
        ...(urlTransform
          ? {
              xhrSetup: (xhr: XMLHttpRequest, url: string) => {
                xhr.open('GET', urlTransform(url), true);
              },
            }
          : {}),
      });
      hlsInstance = hls;

      hls.on(HlsCtor.Events['MANIFEST_PARSED']!, (_ev, data) => {
        const rawLevels = (data['levels'] as Array<{ height?: number; bitrate?: number }>) ?? [];
        const qualities: MediaQualityLevel[] = [
          { id: 'auto', label: 'Auto' },
          ...rawLevels.map((lvl, idx) => ({
            id: String(idx),
            label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
            ...(lvl.height !== undefined ? { height: lvl.height } : {}),
            ...(lvl.bitrate !== undefined ? { bitrate: lvl.bitrate } : {}),
          })),
        ];
        hooks.onMetadata({ protocolLabel: 'HLS', qualities });
      });

      hls.on(HlsCtor.Events['LEVEL_LOADED']!, (_ev, data) => {
        const details = data['details'] as { live?: boolean; totalduration?: number } | undefined;
        if (!details) return;
        const isLive = Boolean(details.live);
        const dvrWindowSeconds = isLive ? Math.floor(details.totalduration ?? 0) : 0;
        hooks.onMetadata({
          protocolLabel:
            isLive && dvrWindowSeconds >= 15 ? 'HLS DVR' : isLive ? 'HLS Live' : 'HLS VOD',
          isLive,
          dvrWindowSeconds,
          ...(typeof hls.liveSyncPosition === 'number'
            ? { liveSyncPositionSeconds: hls.liveSyncPosition }
            : {}),
        });
      });

      hls.on(HlsCtor.Events['ERROR']!, (_ev, data) => {
        if (data['fatal']) {
          hooks.onError('Fatal HLS playback error.', true);
        }
      });

      hls.loadSource(resolveSourceUrl(source.src, source, options.transformUrl));
      hls.attachMedia(mediaEl);
    },
    setQuality(qualityId: string) {
      if (!hlsInstance) return;
      hlsInstance.currentLevel = qualityId === 'auto' ? -1 : Number.parseInt(qualityId, 10);
    },
    seekToLive(mediaEl: HTMLMediaElement) {
      if (hlsInstance && typeof hlsInstance.liveSyncPosition === 'number') {
        mediaEl.currentTime = hlsInstance.liveSyncPosition;
      }
    },
    detach() {
      hlsInstance?.destroy();
      hlsInstance = null;
    },
  };
}

export interface ShakaAdapterOptions {
  readonly loader?: () => Promise<{ default?: unknown }>;
  readonly transformUrl?: (url: string) => string;
}

/**
 * Optional pluggable Shaka Player adapter factory for MPEG-DASH and Multi-DRM (DASH / HLS EME).
 */
export function createShakaAdapter(
  loaderOrOptions?: (() => Promise<{ default?: unknown }>) | ShakaAdapterOptions,
): MediaProtocolAdapter {
  const options: ShakaAdapterOptions =
    typeof loaderOrOptions === 'function' ? { loader: loaderOrOptions } : (loaderOrOptions ?? {});

  let shakaPlayer: {
    destroy(): Promise<void>;
    isLive(): boolean;
    seekRange(): { start: number; end: number };
    getVariantTracks(): Array<{ id: number; height?: number; bandwidth?: number }>;
    selectVariantTrack(track: unknown, clearBuffer: boolean): void;
    configure(cfg: Record<string, unknown>): void;
    getNetworkingEngine?(): {
      registerRequestFilter(
        filter: (
          type: number,
          request: { uris: string[]; headers: Record<string, string> },
        ) => void,
      ): void;
    } | null;
  } | null = null;

  return {
    name: 'shaka-dash',
    canHandle(source: MediaSource): boolean {
      return isDashSource(source) || Boolean(source.drm);
    },
    async attach(mediaEl, source, hooks) {
      const mod = options.loader
        ? await options.loader()
        : await importOptionalPeer('shaka-player');
      const shaka = (mod.default ?? mod) as {
        polyfill?: { installAll?: () => void };
        net?: {
          NetworkingEngine?: {
            RequestType?: { LICENSE: number; MANIFEST: number; SEGMENT: number };
          };
        };
        Player: {
          isBrowserSupported(): boolean;
          new (): NonNullable<typeof shakaPlayer> & {
            attach(el: HTMLMediaElement): Promise<void>;
            load(url: string): Promise<void>;
            addEventListener(type: string, cb: () => void): void;
          };
        };
      };

      shaka.polyfill?.installAll?.();
      if (!shaka.Player.isBrowserSupported()) {
        throw new Error('Protected MPEG-DASH / EME playback is not supported in this browser.');
      }

      const player = new shaka.Player();
      await player.attach(mediaEl);
      shakaPlayer = player;

      if (source.drm) {
        player.configure({
          drm: {
            servers: source.drm.servers,
            ...(source.drm.advanced ? { advanced: source.drm.advanced } : {}),
          },
        });
      }

      const urlTransform = source.transformUrl ?? options.transformUrl;
      const licenseHeadersProvider = source.drm?.licenseHeaders;
      const reqTypes = shaka.net?.NetworkingEngine?.RequestType;
      if ((urlTransform || licenseHeadersProvider) && player.getNetworkingEngine && reqTypes) {
        player.getNetworkingEngine()?.registerRequestFilter((type, request) => {
          if (type === reqTypes.LICENSE && licenseHeadersProvider) {
            const headers =
              typeof licenseHeadersProvider === 'function'
                ? licenseHeadersProvider()
                : licenseHeadersProvider;
            for (const [k, v] of Object.entries(headers)) {
              request.headers[k] = v;
            }
          } else if (
            urlTransform &&
            (type === reqTypes.MANIFEST || type === reqTypes.SEGMENT)
          ) {
            request.uris = request.uris.map((u) => urlTransform(u));
          }
        });
      }

      player.addEventListener('error', () => {
        hooks.onError(
          source.drm
            ? 'DRM license or HDCP validation failed.'
            : 'DASH playback error occurred.',
          !source.drm,
        );
      });

      await player.load(resolveSourceUrl(source.src, source, options.transformUrl));
      const isLive = player.isLive();
      const range = player.seekRange();
      const dvrWindowSeconds = isLive ? Math.max(0, Math.floor(range.end - range.start)) : 0;
      const tracks = player.getVariantTracks();
      const qualities: MediaQualityLevel[] = [
        { id: 'auto', label: 'Auto' },
        ...tracks.map((t) => ({
          id: String(t.id),
          label: t.height ? `${t.height}p` : `Track ${t.id}`,
          ...(t.height !== undefined ? { height: t.height } : {}),
          ...(t.bandwidth !== undefined ? { bitrate: t.bandwidth } : {}),
        })),
      ];

      const protocolLabel = source.drm
        ? isHlsSource(source)
          ? 'Multi-DRM HLS'
          : 'Multi-DRM DASH'
        : isLive
          ? 'DASH Live'
          : 'DASH VOD';

      hooks.onMetadata({
        protocolLabel,
        isLive,
        dvrWindowSeconds,
        qualities,
        ...(isLive ? { liveSyncPositionSeconds: range.end } : {}),
      });
    },
    setQuality(qualityId: string) {
      if (!shakaPlayer) return;
      if (qualityId === 'auto') {
        shakaPlayer.configure({ abr: { enabled: true } });
        return;
      }
      const id = Number.parseInt(qualityId, 10);
      const match = shakaPlayer.getVariantTracks().find((t) => t.id === id);
      if (match) {
        shakaPlayer.configure({ abr: { enabled: false } });
        shakaPlayer.selectVariantTrack(match, true);
      }
    },
    seekToLive(mediaEl: HTMLMediaElement) {
      if (!shakaPlayer) return;
      const range = shakaPlayer.seekRange();
      if (Number.isFinite(range.end) && range.end > 0) {
        mediaEl.currentTime = range.end;
      }
    },
    detach() {
      const current = shakaPlayer;
      shakaPlayer = null;
      if (current) {
        void current.destroy().catch(() => undefined);
      }
    },
  };
}
