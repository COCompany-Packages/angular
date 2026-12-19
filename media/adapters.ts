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

/**
 * Zero-dependency HTML5 native adapter supporting MP4, WebM, MP3, AAC, WAV, OGG,
 * progressive Icecast streams, and native Safari HLS.
 */
export class NativeHtml5Adapter implements MediaProtocolAdapter {
  readonly name = 'native-html5';

  canHandle(source: MediaSource, mediaEl: HTMLMediaElement): boolean {
    if (isWebRtcSource(source) || isDashSource(source)) return false;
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
      protocolLabel: isIcecast ? 'Live Audio Stream' : isHlsSource(source) ? 'Native HLS' : 'HTML5 Media',
      ...(isIcecast ? { isLive: true, dvrWindowSeconds: 0, supportsPause: false, supportsSeek: false } : {}),
    });
    mediaEl.src = source.src;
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

/**
 * Zero-dependency WebRTC WHEP adapter using standard browser `RTCPeerConnection`.
 */
export class WebRtcWhepAdapter implements MediaProtocolAdapter {
  readonly name = 'webrtc-whep';
  private pc: RTCPeerConnection | null = null;
  private readonly includeVideo: boolean;

  constructor(options: { readonly includeVideo: boolean }) {
    this.includeVideo = options.includeVideo;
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
      protocolLabel: 'WebRTC WHEP',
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
    pc.ontrack = (event) => {
      stream.addTrack(event.track);
      if (mediaEl.srcObject !== stream) {
        mediaEl.srcObject = stream;
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        hooks.onError('WebRTC connection interrupted.', true);
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const response = await fetch(source.src, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/sdp',
        ...(source.headers ?? {}),
      },
      body: offer.sdp ?? '',
    });

    if (!response.ok) {
      this.detach(mediaEl);
      hooks.onError(`WHEP signaling failed (HTTP ${response.status}).`, true);
      return;
    }

    const answerSdp = await response.text();
    await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
  }

  detach(mediaEl: HTMLMediaElement): void {
    this.pc?.close();
    this.pc = null;
    mediaEl.srcObject = null;
  }
}

async function importOptionalPeer(specifier: string): Promise<{ default?: unknown }> {
  return (await import(/* @vite-ignore */ specifier)) as { default?: unknown };
}

/**
 * Optional pluggable HLS.js adapter factory. Only loads `hls.js` dynamically
 * when explicitly registered by a consumer application.
 */
export function createHlsJsAdapter(
  hlsLoader?: () => Promise<{ default?: unknown }>,
): MediaProtocolAdapter {
  let hlsInstance: {
    destroy(): void;
    currentLevel: number;
    liveSyncPosition?: number | null;
  } | null = null;

  return {
    name: 'hls.js',
    canHandle(source: MediaSource): boolean {
      return isHlsSource(source);
    },
    async attach(mediaEl, source, hooks) {
      const mod = hlsLoader ? await hlsLoader() : await importOptionalPeer('hls.js');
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
        hooks.onError('HLS playback is not supported in this browser.', false);
        return;
      }

      const hls = new HlsCtor({
        enableWorker: true,
        lowLatencyMode: source.isLive !== false,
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
          protocolLabel: isLive && dvrWindowSeconds >= 15 ? 'HLS DVR' : isLive ? 'HLS Live' : 'HLS VOD',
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

      hls.loadSource(source.src);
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

/**
 * Optional pluggable Shaka Player adapter factory for MPEG-DASH / Multi-DRM.
 */
export function createShakaAdapter(
  shakaLoader?: () => Promise<{ default?: unknown }>,
): MediaProtocolAdapter {
  let shakaPlayer: {
    destroy(): Promise<void>;
    isLive(): boolean;
    seekRange(): { start: number; end: number };
    getVariantTracks(): Array<{ id: number; height?: number; bandwidth?: number }>;
    selectVariantTrack(track: unknown, clearBuffer: boolean): void;
    configure(cfg: Record<string, unknown>): void;
  } | null = null;

  return {
    name: 'shaka-dash',
    canHandle(source: MediaSource): boolean {
      return isDashSource(source);
    },
    async attach(mediaEl, source, hooks) {
      const mod = shakaLoader ? await shakaLoader() : await importOptionalPeer('shaka-player');
      const shaka = (mod.default ?? mod) as {
        polyfill?: { installAll?: () => void };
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
        hooks.onError('MPEG-DASH playback is not supported in this browser.', false);
        return;
      }

      const player = new shaka.Player();
      await player.attach(mediaEl);
      shakaPlayer = player;
      player.addEventListener('error', () => {
        hooks.onError('DASH playback error occurred.', true);
      });

      await player.load(source.src);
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

      hooks.onMetadata({
        protocolLabel: isLive ? 'DASH Live' : 'DASH VOD',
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
