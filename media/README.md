# `@co-company/angular/media`

Núcleo agnóstico de reproducción multimedia, registro de formatos, adaptadores de protocolos y tipos compartidos que impulsan tanto a `CoAudioPlayerComponent` como a `CoVideoPlayerComponent`. Separa explícitamente el **modo solicitado** (`PlaybackModeConfig`), el **modo detectado** (`PlaybackMode`), el **estado de ciclo de vida** (`PlaybackState`) y las **capacidades reales** (`PlaybackCapabilities`), calculando todas las duraciones y marcas de tiempo exclusivamente con **TC39 Temporal API**.

```ts
import {
  // Núcleo de reproducción
  MediaPlaybackCore,
  type MediaLiveOptions,
  type MediaPlaybackCoreOptions,
  // Adaptadores de protocolo
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createShakaAdapter,
  createMpegTsAdapter,
  type WebRtcWhepAdapterOptions,
  type HlsJsAdapterOptions,
  type ShakaAdapterOptions,
  type MpegTsAdapterOptions,
  // Registro de formatos y utilidades YouTube
  SUPPORTED_MEDIA_FORMATS,
  detectMediaFormat,
  getBrowserPlayability,
  describeMediaError,
  parseYouTubeUrl,
  buildYouTubeEmbedUrl,
  type MediaContainerFamily,
  type MediaFormatDescriptor,
  type YouTubeSourceInfo,
  // Detección de capacidades y tipos
  createIdleCapabilities,
  detectPlaybackModeAndCapabilities,
  type PlaybackMode,
  type PlaybackModeConfig,
  type PlaybackState,
  type PlaybackCapabilities,
  type MediaProtocolHint,
  type MediaSubtitleTrack,
  type MediaQualityLevel,
  type MediaDrmConfig,
  type MediaSource,
  type CoAudioPlaylistItem,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistItemStatus,
  type CoPlayerLabels,
  type AdapterStreamMetadata,
  type MediaPlaybackSnapshot,
  type MediaPlaybackEventName,
  type MediaPlaybackEvent,
  type MediaProtocolAdapterHooks,
  type MediaProtocolAdapter,
  type ModeDetectionInput,
  type ModeDetectionResult,
} from '@co-company/angular/media';
```

---

## 1. `MediaPlaybackCore`

Motor reactivo basado en Angular Signals (`snapshot: Signal<MediaPlaybackSnapshot>`) para gestionar un `<audio>` o `<video>` HTML5 con failover multi-fuente, reconexión exponencial automática en transmisiones en vivo, detección de subtítulos, control de calidades adaptativas y respaldo automático a silencio cuando el navegador bloquea `autoplay`.

### Opciones del constructor (`MediaPlaybackCoreOptions` extiende `MediaLiveOptions`)

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `mediaKind` *(requerido)* | `'audio' \| 'video'` | — | Define si el núcleo gestiona audio o video (afecta capacidades como pantalla completa y transceptores WebRTC). |
| `adapters` | `readonly MediaProtocolAdapter[]` | `[WebRtcWhepAdapter, NativeHtml5Adapter]` | Lista ordenada de adaptadores evaluados con `canHandle()`. |
| `onEvent` | `(event: MediaPlaybackEvent) => void` | `undefined` | Listener de eventos tipados con `timestamp: Temporal.Instant`. |
| `maxReconnectAttempts` | `number` | `4` | Reintentos automáticos ante errores recuperables en LIVE/LIVE-DVR. |
| `reconnectBaseDelayMs` | `number` | `1500` | Retardo base (ms) del retroceso exponencial (`base * 2^(attempt-1)`). |
| `liveEdgeThresholdSeconds` | `number` | `6` | Margen en segundos desde el borde en vivo para considerar `isAtLiveEdge === true`. |
| `minDvrWindowSeconds` | `number` | `15` | Duración mínima de ventana buscable para clasificar un stream como `'live-dvr'` en lugar de `'live'`. |
| `mutedFallbackOnAutoplay` | `boolean` | `true` para `'video'`, `false` para `'audio'` | Si el navegador rechaza `play()` con audio, silencia y reintenta emitiendo el evento `'automuted'`. |

### Propiedades y métodos públicos de `MediaPlaybackCore`

| Miembro | Firma | Qué hace |
| --- | --- | --- |
| `snapshot` | `Signal<MediaPlaybackSnapshot>` | Estado reactivo inmutable con tiempos `Temporal.Duration`, `updatedAt: Temporal.Instant`, capacidades, calidades y errores. |
| `setAdapters(adapters?)` | `(adapters?: readonly MediaProtocolAdapter[]) => void` | Reemplaza la lista de adaptadores para futuras cargas. |
| `configureLiveOptions(options?)` | `(options?: MediaLiveOptions) => void` | Actualiza dinámicamente umbrales de reconexión, borde LIVE y DVR. |
| `attachElement(mediaEl)` | `(mediaEl: HTMLMediaElement) => void` | Conecta el `<audio>` o `<video>` y sus listeners DOM/TextTracks. |
| `load(source, options?)` | `(source: MediaSource \| null, options?) => Promise<void>` | Carga una fuente individual (`{ mode?, autoplay?, isReconnect? }`). |
| `loadSources(sources, options?)` | `(sources: readonly MediaSource[], options?) => Promise<void>` | Intenta cargar fuentes candidatas en orden con respaldo automático (respetando `allowFallbackOnError`). |
| `reload()` | `() => Promise<void>` | Recarga desde cero las fuentes candidatas actuales. |
| `setMode(mode)` | `(mode: PlaybackModeConfig) => void` | Cambia el modo solicitado y recalcula capacidades. |
| `play(options?)` | `(options?: { allowMutedFallback?: boolean }) => Promise<boolean>` | Inicia reproducción; devuelve `true` si el medio quedó reproduciendo. |
| `pause()` / `stop()` | `() => void` | Pausa la reproducción (si `canPause`) o detiene y rebobina al inicio (si `canStop`). |
| `seek(targetSeconds)` / `seekBy(deltaSeconds)` | `(s: number) => void` | Desplaza el tiempo dentro del rango buscable (si `canSeek`). |
| `goLive()` | `() => void` | Salta al borde en vivo (`seekToLive` del adaptador o `seekableEndSeconds`) y reanuda reproducción. |
| `setPlaybackRate(rate)` | `(rate: number) => void` | Cambia la velocidad acotada entre `0.5` y `2.0` (si `canChangePlaybackRate`). |
| `setVolume(volume)` / `setMuted(muted)` | `(v: number) => void` / `(m: boolean) => void` | Ajusta volumen (`0..1`) o silencio sincronizado con el elemento DOM. |
| `setQuality(qualityId)` | `(qualityId: string) => void` | Selecciona pista de calidad (`'auto'` o ID de nivel) en el adaptador activo. |
| `refreshCapabilities()` | `() => void` | Fuerza el recálculo inmediato de métricas y capacidades. |
| `detachElement()` / `destroy()` | `() => void` | Limpia temporizadores, listeners DOM y destruye el adaptador activo. |

---

## 2. Adaptadores de protocolo (`adapters.ts`)

Todos implementan `MediaProtocolAdapter` (`name`, `canHandle`, `attach`, `setQuality?`, `seekToLive?`, `detach`).

| Adaptador / Fábrica | Dependencia peer | Protocolos soportados | Qué hace |
| --- | --- | --- | --- |
| `NativeHtml5Adapter` | Ninguna | MP4, M4V, WebM, MKV, MOV, OGG/OGV, 3GP, MP3, AAC/M4A, WAV, FLAC, Opus, Icecast y HLS nativo (Safari) | Reproduce fuentes directamente sobre `<audio>`/`<video>` y aplica `source.transformUrl`. |
| `WebRtcWhepAdapter` | Ninguna (`RTCPeerConnection`) | WebRTC WHEP (`/whep` o `protocol: 'webrtc'`) | Negocia SDP `POST application/sdp` con `headers` opcionales, vigila la llegada de pistas (`trackTimeoutMs`, defecto `7500 ms`) y detecta caídas ICE/conexión. |
| `createHlsJsAdapter(loaderOrOptions?)` | `hls.js` *(opcional)* | HLS (`.m3u8`, sin DRM) | Carga `hls.js` bajo demanda, expone niveles de calidad (`Auto`, `720p`, `1080p`), detecta `HLS VOD` / `HLS Live` / `HLS DVR`, soporta `transformUrl` en sub-playlists/segmentos y `seekToLive()`. |
| `createShakaAdapter(loaderOrOptions?)` | `shaka-player` *(opcional)* | MPEG-DASH (`.mpd`) y Multi-DRM (DASH/HLS con `source.drm`) | Configura servidores DRM/EME, inyecta cabeceras dinámicas en peticiones `LICENSE` (`drm.licenseHeaders`), transforma URLs de `MANIFEST`/`SEGMENT`, expone variantes ABR y `seekToLive()`. |
| `createMpegTsAdapter(loaderOrOptions?)` | `mpegts.js` *(opcional)* | MPEG-TS (`.ts`, `.m2ts`, `.mts`) y HTTP-FLV (`.flv`) | Demuxea streams MPEG-TS/FLV VOD y en vivo de baja latencia usando Worker. |

### Opciones de adaptadores

| Interfaz | Propiedades | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `WebRtcWhepAdapterOptions` | `includeVideo: boolean`, `trackTimeoutMs?: number` | `trackTimeoutMs = 7500` | Configura transceptores de video y tiempo límite para recibir pistas WebRTC. |
| `HlsJsAdapterOptions` / `ShakaAdapterOptions` / `MpegTsAdapterOptions` | `loader?: () => Promise<{ default?: unknown }>`, `transformUrl?: (url: string) => string` | Importación dinámica del peer | Permite inyectar un cargador personalizado (útil en tests o bundlers) y firmar/transformar URLs de manifiestos y segmentos. |

---

## 3. Registro de formatos y YouTube (`format-registry.ts`)

| Símbolo | Tipo / Firma | Qué hace |
| --- | --- | --- |
| `SUPPORTED_MEDIA_FORMATS` | `readonly MediaFormatDescriptor[]` | Catálogo de 20 familias (`hls`, `dash`, `webrtc`, `icecast`, `youtube`, `mp4`, `webm`, `mkv`, `mov`, `ogg`, `3gp`, `mpeg-ts`, `flv`, `avi`, `wmv`, `mp3`, `aac`, `wav`, `flac`, `opus`) con extensiones, MIME, `probeMimeTypes` y `requiresAdapter`. |
| `detectMediaFormat(source)` | `(source: Pick<MediaSource, 'src' \| 'mimeType' \| 'protocol'>) => MediaFormatDescriptor` | Identifica el contenedor o protocolo por prioridad: `protocol` explícito → YouTube → `mimeType` → ruta `/whep` → extensión de URL. |
| `getBrowserPlayability(mediaEl, format)` | `(mediaEl: HTMLMediaElement, format: MediaFormatDescriptor) => 'probably' \| 'maybe' \| ''` | Consulta `HTMLMediaElement.canPlayType()` con los `probeMimeTypes` del formato. |
| `describeMediaError(error, source)` | `(error: MediaError \| null \| undefined, source: MediaSource \| null) => string` | Traduce códigos `MediaError` (`1..4`) en mensajes claros orientados al formato (incluye recomendaciones para MKV/AVI/WMV o `mpegts.js`). |
| `parseYouTubeUrl(rawUrl)` | `(rawUrl: string) => YouTubeSourceInfo \| null` | Analiza URLs de `watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`, `music.youtube.com` y `youtube-nocookie.com` extrayendo `videoId`, `listId`, `startSeconds` e `isLiveUrl`. |
| `buildYouTubeEmbedUrl(info, options?)` | `(info: YouTubeSourceInfo, options?) => string` | Genera la URL segura de `<iframe>` (usa `youtube-nocookie.com` por defecto con `privacyEnhanced !== false`). |

---

## 4. Detección de capacidades y tipos clave (`types.ts`)

### Funciones puras

| Función | Firma | Qué hace |
| --- | --- | --- |
| `createIdleCapabilities(mediaKind)` | `(mediaKind: 'audio' \| 'video') => PlaybackCapabilities` | Construye el objeto de capacidades iniciales en estado `idle`. |
| `detectPlaybackModeAndCapabilities(input)` | `(input: ModeDetectionInput) => ModeDetectionResult` | Determina `detectedMode` (`'vod' \| 'live' \| 'live-dvr'`) y las 13 banderas de `PlaybackCapabilities` combinando pistas de fuente, metadatos del adaptador, `duration` y ventana `seekable`. |

### Propiedades clave de `MediaSource`

| Propiedad | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `src` *(requerido)* | `string` | — | URL del medio, manifiesto o endpoint WHEP. |
| `mimeType` | `string` | Inferido | Tipo MIME explícito para desambiguar URLs sin extensión. |
| `protocol` | `MediaProtocolHint` (`'native' \| 'hls' \| 'dash' \| 'webrtc' \| 'icecast' \| 'mpegts' \| 'flv' \| 'youtube'`) | Inferido | Fuerza el protocolo sin depender de la extensión. |
| `mode` | `PlaybackModeConfig` (`'auto' \| 'vod' \| 'live' \| 'live-dvr'`) | `'auto'` | Sobrescribe la detección automática para esta fuente. |
| `isLive` | `boolean` | Inferido | Indica explícitamente si la fuente es en vivo. |
| `dvrWindowSeconds` | `number` | `0` | Tamaño de ventana DVR en segundos cuando el manifiesto no lo reporta. |
| `allowPause` / `allowSeek` | `boolean` | Según modo | Permite sobrescribir si el usuario puede pausar o desplazarse. |
| `allowFallbackOnError` | `boolean` | `true` | En `false`, detiene el failover multi-fuente si esta fuente falla (útil para errores estrictos de DRM). |
| `title` / `posterUrl` | `string` | `undefined` | Metadatos de respaldo usados por los componentes de audio/video. |
| `subtitles` | `readonly MediaSubtitleTrack[]` | `undefined` | Pistas externas WebVTT (`{ id, label, language, src?, default? }`). |
| `headers` | `Readonly<Record<string, string>>` | `undefined` | Cabeceras HTTP adicionales (ej. autorización Bearer en WebRTC WHEP). |
| `drm` | `MediaDrmConfig` | `undefined` | Configuración Multi-DRM (`servers`, `advanced?`, `licenseHeaders?`) atendida por `createShakaAdapter`. |
| `transformUrl` | `(url: string) => string` | `undefined` | Firma o reescribe URLs de manifiestos y segmentos en tiempo de ejecución. |
| `fallbackSrc` | `string` | `undefined` | URL alternativa (ej. MP4 remuxado) a cargar automáticamente si el elemento `<video>`/`<audio>` emite error de decodificación. |

---

## Ejemplo práctico completo

```ts
import {
  MediaPlaybackCore,
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createShakaAdapter,
  detectMediaFormat,
  type MediaSource,
} from '@co-company/angular/media';

// 1. Construye un motor personalizado con failover WebRTC -> HLS -> Shaka DRM -> Nativo
const core = new MediaPlaybackCore({
  mediaKind: 'video',
  maxReconnectAttempts: 3,
  reconnectBaseDelayMs: 1000,
  liveEdgeThresholdSeconds: 5,
  minDvrWindowSeconds: 20,
  adapters: [
    new WebRtcWhepAdapter({ includeVideo: true, trackTimeoutMs: 6000 }),
    createHlsJsAdapter({
      transformUrl: (url) => `${url}${url.includes('?') ? '&' : '?'}token=demo`,
    }),
    createShakaAdapter(),
    new NativeHtml5Adapter(),
  ],
  onEvent: (event) => {
    // event.timestamp es siempre Temporal.Instant
    console.debug(`[${event.timestamp.toString()}] ${event.type}`, event.payload);
  },
});

// 2. Inspección de formato antes de cargar
const candidates: readonly MediaSource[] = [
  {
    src: 'https://edge.example.com/live/studio/whep',
    protocol: 'webrtc',
    mode: 'live',
    headers: { Authorization: 'Bearer <token>' },
  },
  {
    src: 'https://cdn.example.com/live/studio/index.m3u8',
    mode: 'live-dvr',
    dvrWindowSeconds: 1800,
  },
];

console.info('Formato principal:', detectMediaFormat(candidates[0]).label);

// 3. Adjuntar un <video> y cargar con failover automático
export async function mountVideo(videoEl: HTMLVideoElement): Promise<() => void> {
  core.attachElement(videoEl);
  await core.loadSources(candidates, { mode: 'auto', autoplay: true });

  // Snapshot reactivo (Angular Signal) con duraciones Temporal.Duration
  const snap = core.snapshot();
  console.info('Modo detectado:', snap.detectedMode, 'Protocolo:', snap.protocolLabel);

  return () => core.destroy();
}
```
