> **Idioma:** [English](./playback-core.md) | **Español** · [README del paquete](../../README.es.md)

# Núcleo de Reproducción Multimedia (`@co-company/angular/media`)

```ts
import {
  // Motor principal y opciones
  MediaPlaybackCore,
  type MediaLiveOptions,
  type MediaPlaybackCoreOptions,
  // Adaptadores y opciones
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createShakaAdapter,
  createMpegTsAdapter,
  type WebRtcWhepAdapterOptions,
  type HlsJsAdapterOptions,
  type ShakaAdapterOptions,
  type MpegTsAdapterOptions,
  // Registro de formatos y utilidades de YouTube
  SUPPORTED_MEDIA_FORMATS,
  parseYouTubeUrl,
  buildYouTubeEmbedUrl,
  detectMediaFormat,
  getBrowserPlayability,
  describeMediaError,
  type MediaContainerFamily,
  type MediaFormatDescriptor,
  type YouTubeSourceInfo,
  // Tipos compartidos y detección de modo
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
  type CoVideoPlaylistItemStatus,
  type CoVideoPlaylistItem,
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

`@co-company/angular/media` es el motor de reproducción, registro de formatos, capa de adaptadores de protocolo y contrato TypeScript compartido que impulsa tanto a `CoAudioPlayerComponent` como a `CoVideoPlayerComponent`. Separa el modo solicitado (`'auto' | 'vod' | 'live' | 'live-dvr'`), el modo detectado en tiempo de ejecución, el estado del ciclo de vida y las capacidades reales para que la interfaz nunca asuma que una transmisión en vivo permite pausar, buscar o usar DVR.

Todas las marcas de tiempo, posiciones, duraciones, ventanas DVR y desfases respecto al borde en vivo dentro de `MediaPlaybackSnapshot` y `MediaPlaybackEvent` usan TC39 `Temporal` (`Temporal.Instant` y `Temporal.Duration`).

### Cuándo usarlo
- Cuando construyes interfaces de audio o video personalizadas en Angular sobre `MediaPlaybackCore` sin usar las plantillas preconstruidas.
- Cuando registras adaptadores opcionales para streaming adaptativo o DRM (`hls.js`, `shaka-player`, `mpegts.js`) o creas tu propio `MediaProtocolAdapter`.
- Cuando compartes modelos tipados (`MediaSource`, `CoAudioPlaylistItem`, `CoVideoPlaylistItem`, `CoPlayerLabels`) entre servicios, resolvers y componentes reproductores.
- Cuando necesitas detectar contenedores/protocolos, validar URLs de YouTube, generar URLs embed con privacidad mejorada o traducir errores `MediaError` del navegador a mensajes accionables.

---

## Referencia de API

### Resumen de Símbolos Exportados

| Símbolo | Tipo | Archivo Fuente | Descripción |
| --- | --- | --- | --- |
| `PlaybackMode` | `type` | `types.ts` | `'vod' \| 'live' \| 'live-dvr'` |
| `PlaybackModeConfig` | `type` | `types.ts` | `'auto' \| PlaybackMode` |
| `PlaybackState` | `type` | `types.ts` | Unión de estados del ciclo de vida (`'idle'` hasta `'reconnecting'`). |
| `PlaybackCapabilities` | `interface` | `types.ts` | Banderas booleanas en tiempo de ejecución que describen controles y línea de tiempo soportados. |
| `MediaProtocolHint` | `type` | `types.ts` | Sugerencia explícita de protocolo (`'native'`, `'hls'`, `'dash'`, `'webrtc'`, `'icecast'`, `'mpegts'`, `'flv'`, `'youtube'`). |
| `MediaSubtitleTrack` | `interface` | `types.ts` | Metadatos de una pista de subtítulos o captions. |
| `MediaQualityLevel` | `interface` | `types.ts` | Descriptor de nivel de calidad adaptativa. |
| `MediaDrmConfig` | `interface` | `types.ts` | Servidores de licencias EME / Multi-DRM, configuración avanzada y encabezados. |
| `MediaSource` | `interface` | `types.ts` | Definición completa de fuente multimedia con respaldo opcional, encabezados, DRM y transformación de URL. |
| `CoAudioPlaylistItem` | `interface` | `types.ts` | Elemento de cola de audio que envuelve un `MediaSource`. |
| `CoVideoPlaylistItemStatus` | `type` | `types.ts` | Estado en tiempo de ejecución de un elemento en la playlist de video. |
| `CoVideoPlaylistItem` | `interface` | `types.ts` | Elemento de playlist de video con `healthCheckUrl` opcional. |
| `CoPlayerLabels` | `interface` | `types.ts` | Etiquetas i18n opcionales compartidas entre reproductores de audio y video. |
| `AdapterStreamMetadata` | `interface` | `types.ts` | Metadatos dinámicos reportados por un `MediaProtocolAdapter`. |
| `MediaPlaybackSnapshot` | `interface` | `types.ts` | Instantánea reactiva de solo lectura con valores `Temporal`. |
| `MediaPlaybackEventName` | `type` | `types.ts` | Unión de los 17 nombres de eventos emitidos por `MediaPlaybackCore`. |
| `MediaPlaybackEvent<TPayload>` | `interface` | `types.ts` | Sobre tipado con `type`, `timestamp: Temporal.Instant` y `payload`. |
| `MediaProtocolAdapterHooks` | `interface` | `types.ts` | Hooks entregados a `adapter.attach()`. |
| `MediaProtocolAdapter` | `interface` | `types.ts` | Contrato para adaptadores de protocolo conectables. |
| `ModeDetectionInput` | `interface` | `types.ts` | Objeto puro de entrada para `detectPlaybackModeAndCapabilities()`. |
| `ModeDetectionResult` | `interface` | `types.ts` | Resultado `{ detectedMode, capabilities }`. |
| `createIdleCapabilities` | `function` | `types.ts` | Devuelve `PlaybackCapabilities` en reposo para `'audio'` o `'video'`. |
| `detectPlaybackModeAndCapabilities` | `function` | `types.ts` | Detector puro multi-señal que calcula `PlaybackMode` y `PlaybackCapabilities`. |
| `MediaContainerFamily` | `type` | `format-registry.ts` | Familia de contenedor o protocolo reconocido (21 valores incluyendo `'unknown'`). |
| `MediaFormatDescriptor` | `interface` | `format-registry.ts` | Entrada de metadatos en `SUPPORTED_MEDIA_FORMATS`. |
| `YouTubeSourceInfo` | `interface` | `format-registry.ts` | Información validada extraída de una URL de YouTube (`videoId`, `listId`, `startSeconds`, `isLiveUrl`). |
| `SUPPORTED_MEDIA_FORMATS` | `const` | `format-registry.ts` | Arreglo de solo lectura con 20 descriptores de contenedores y protocolos. |
| `parseYouTubeUrl` | `function` | `format-registry.ts` | Analiza y valida URLs estándar de YouTube. |
| `buildYouTubeEmbedUrl` | `function` | `format-registry.ts` | Construye una URL embed oficial de YouTube (`youtube-nocookie.com` por defecto). |
| `detectMediaFormat` | `function` | `format-registry.ts` | Resuelve `MediaFormatDescriptor` por sugerencia de protocolo, URL de YouTube, MIME o extensión. |
| `getBrowserPlayability` | `function` | `format-registry.ts` | Consulta `HTMLMediaElement.canPlayType()` sobre los MIME de prueba del formato. |
| `describeMediaError` | `function` | `format-registry.ts` | Genera un mensaje de error accionable a partir de `MediaError` y `MediaSource`. |
| `NativeHtml5Adapter` | `class` | `adapters.ts` | Adaptador HTML5 nativo sin dependencias. |
| `WebRtcWhepAdapterOptions` | `interface` | `adapters.ts` | Opciones para `WebRtcWhepAdapter`. |
| `WebRtcWhepAdapter` | `class` | `adapters.ts` | Adaptador WebRTC WHEP sin dependencias basado en `RTCPeerConnection`. |
| `HlsJsAdapterOptions` | `interface` | `adapters.ts` | Opciones para `createHlsJsAdapter()`. |
| `createHlsJsAdapter` | `function` | `adapters.ts` | Fábrica opcional de adaptador `hls.js`. |
| `ShakaAdapterOptions` | `interface` | `adapters.ts` | Opciones para `createShakaAdapter()`. |
| `createShakaAdapter` | `function` | `adapters.ts` | Fábrica opcional de adaptador `shaka-player` para DASH y Multi-DRM. |
| `MpegTsAdapterOptions` | `interface` | `adapters.ts` | Opciones para `createMpegTsAdapter()`. |
| `createMpegTsAdapter` | `function` | `adapters.ts` | Fábrica opcional de adaptador `mpegts.js` para MPEG-TS y FLV. |
| `MediaLiveOptions` | `interface` | `playback-core.ts` | Umbrales LIVE/DVR, reconexión y respaldo de reproducción automática silenciada. |
| `MediaPlaybackCoreOptions` | `interface` | `playback-core.ts` | Opciones del constructor de `MediaPlaybackCore`. |
| `MediaPlaybackCore` | `class` | `playback-core.ts` | Orquestador reactivo basado en señales con fallback y reconexión automática. |

---

### Tipos y Contratos Principales (`types.ts`)

#### Tipos Unión

| Tipo | Definición |
| --- | --- |
| `PlaybackMode` | `'vod' \| 'live' \| 'live-dvr'` |
| `PlaybackModeConfig` | `'auto' \| PlaybackMode` |
| `PlaybackState` | `'idle' \| 'loading' \| 'ready' \| 'playing' \| 'paused' \| 'buffering' \| 'ended' \| 'error' \| 'reconnecting'` |
| `MediaProtocolHint` | `'native' \| 'hls' \| 'dash' \| 'webrtc' \| 'icecast' \| 'mpegts' \| 'flv' \| 'youtube'` |
| `CoVideoPlaylistItemStatus` | `'idle' \| 'playing' \| 'played' \| 'live-online' \| 'live-offline' \| 'error'` |
| `MediaPlaybackEventName` | `'play' \| 'pause' \| 'ended' \| 'timeupdate' \| 'durationchange' \| 'buffering' \| 'error' \| 'sourcechange' \| 'modechange' \| 'statechange' \| 'capabilitieschange' \| 'liveedge' \| 'reconnecting' \| 'reconnected' \| 'protocolchange' \| 'streamdrop' \| 'automuted'` |

#### `PlaybackCapabilities`

| Propiedad | Tipo | Descripción |
| --- | --- | --- |
| `canPlay` | `boolean` | La acción de reproducir está disponible. |
| `canPause` | `boolean` | La pausa está permitida por el modo, la fuente o el adaptador. |
| `canStop` | `boolean` | La acción de detener está disponible. |
| `canSeek` | `boolean` | Se permite buscar en la línea de tiempo. |
| `canGoLive` | `boolean` | Se permite saltar al borde en vivo (modo `'live-dvr'`). |
| `canChangePlaybackRate` | `boolean` | Permite cambiar la velocidad de reproducción. |
| `hasTimeline` | `boolean` | Debe mostrarse la barra de progreso/scrubber. |
| `hasDuration` | `boolean` | Existe una duración total finita conocida. |
| `hasDvrWindow` | `boolean` | La transmisión en vivo expone una ventana DVR navegable. |
| `hasVolumeControl` | `boolean` | Debe mostrarse control de volumen/silencio (`true` por defecto). |
| `hasFullscreen` | `boolean` | Pantalla completa soportada (solo `'video'` cuando `fullscreenSupported` es `true`). |
| `hasSubtitles` | `boolean` | Hay al menos una pista válida de subtítulos o captions. |
| `hasQualitySelection` | `boolean` | El adaptador reporta más de un nivel de calidad (`qualities.length > 1`). |

#### `MediaSource`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `src` | `string` | Sí | URL multimedia (HTTP(S), blob URL, endpoint WHEP o URL de YouTube). |
| `mimeType` | `string` | No | Sugerencia opcional de tipo MIME (p. ej. `'video/mp4'`, `'application/vnd.apple.mpegurl'`). |
| `protocol` | `MediaProtocolHint` | No | Protocolo explícito que omite la detección por MIME o extensión. |
| `mode` | `PlaybackModeConfig` | No | Anulación de modo por fuente (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `isLive` | `boolean` | No | Indica si la fuente es una transmisión en vivo. |
| `dvrWindowSeconds` | `number` | No | Duración declarada de la ventana DVR en segundos. |
| `allowPause` | `boolean` | No | Anula la capacidad predeterminada de pausa. |
| `allowSeek` | `boolean` | No | Anula la capacidad predeterminada de búsqueda. |
| `allowFallbackOnError` | `boolean` | No | Si es `false`, detiene `loadSources()` ante un error sin probar candidatos siguientes. |
| `title` | `string` | No | Título de respaldo si el componente no recibe `[title]`. |
| `posterUrl` | `string` | No | URL de póster de respaldo para `<video>`. |
| `subtitles` | `readonly MediaSubtitleTrack[]` | No | Pistas externas WebVTT renderizadas como `<track>`. |
| `headers` | `Readonly<Record<string, string>>` | No | Encabezados HTTP extra (enviados por `WebRtcWhepAdapter` en el `POST` de señalización). |
| `drm` | `MediaDrmConfig` | No | Configuración Multi-DRM (obliga a usar `createShakaAdapter`). |
| `transformUrl` | `(url: string) => string` | No | Transformador dinámico de URLs para manifiestos, sub-playlists y segmentos. |
| `fallbackSrc` | `string` | No | URL alternativa (p. ej. MP4 remuxeado en servidor) usada si falla la decodificación nativa. |

#### `MediaSubtitleTrack`, `MediaQualityLevel` y `MediaDrmConfig`

| Interfaz | Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- | --- |
| `MediaSubtitleTrack` | `id` | `string` | Sí | Identificador único de la pista. |
| `MediaSubtitleTrack` | `label` | `string` | Sí | Etiqueta legible para el usuario. |
| `MediaSubtitleTrack` | `language` | `string` | Sí | Código de idioma BCP 47 (`srclang`). |
| `MediaSubtitleTrack` | `src` | `string` | No | URL del archivo de subtítulos (WebVTT). |
| `MediaSubtitleTrack` | `default` | `boolean` | No | Marca la pista como predeterminada. |
| `MediaQualityLevel` | `id` | `string` | Sí | Identificador (`'auto'` o ID del nivel/pista). |
| `MediaQualityLevel` | `label` | `string` | Sí | Etiqueta visible (p. ej. `'Auto'`, `'1080p'`, `'Level 1'`). |
| `MediaQualityLevel` | `height` | `number` | No | Altura de video en píxeles. |
| `MediaQualityLevel` | `bitrate` | `number` | No | Tasa de bits en bits por segundo. |
| `MediaDrmConfig` | `servers` | `Readonly<Record<string, string>>` | Sí | Mapa de key-systems DRM a URLs de servidores de licencias. |
| `MediaDrmConfig` | `advanced` | `Readonly<Record<string, Readonly<Record<string, unknown>>>>` | No | Configuración DRM avanzada de Shaka por key-system. |
| `MediaDrmConfig` | `licenseHeaders` | `Readonly<Record<string, string>> \| (() => Readonly<Record<string, string>>)` | No | Encabezados estáticos o fábrica dinámica inyectados en solicitudes `LICENSE`. |

#### Interfaces de Playlist e i18n

| Interfaz | Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- | --- |
| `CoAudioPlaylistItem` | `id` | `string` | Sí | ID único del elemento de audio. |
| `CoAudioPlaylistItem` | `title` | `string` | Sí | Título de la pista. |
| `CoAudioPlaylistItem` | `subtitle` | `string` | No | Artista, álbum o subtítulo. |
| `CoAudioPlaylistItem` | `artworkUrl` | `string` | No | URL de portada. |
| `CoAudioPlaylistItem` | `durationLabel` | `string` | No | Duración formateada mostrada en la cola. |
| `CoAudioPlaylistItem` | `source` | `MediaSource` | Sí | Fuente multimedia. |
| `CoAudioPlaylistItem` | `played` | `boolean` | No | Marca inicial como ya reproducido. |
| `CoVideoPlaylistItem` | `id` | `string` | Sí | ID único del video. |
| `CoVideoPlaylistItem` | `title` | `string` | Sí | Título del video. |
| `CoVideoPlaylistItem` | `subtitle` | `string` | No | Subtítulo opcional. |
| `CoVideoPlaylistItem` | `thumbnailUrl` | `string` | No | Miniatura opcional. |
| `CoVideoPlaylistItem` | `durationLabel` | `string` | No | Duración formateada en la lista. |
| `CoVideoPlaylistItem` | `source` | `MediaSource` | Sí | Fuente multimedia. |
| `CoVideoPlaylistItem` | `healthCheckUrl` | `string` | No | URL opcional de verificación antes de re-incluir un item LIVE en ciclos de repetición. |

`CoPlayerLabels` agrupa las etiquetas opcionales `readonly string`: `live`, `liveDvr`, `buffering`, `reconnecting`, `play`, `pause`, `pauseDisabled`, `stop`, `rewind`, `forward`, `previous`, `next`, `shuffle`, `repeat`, `goLive`, `mute`, `unmute`, `volume`, `playbackSpeed`, `subtitlesEnable`, `subtitlesDisable`, `subtitlesUnavailable`, `quality`, `fullscreenEnter`, `fullscreenExit`, `expandToBar`, `collapseToCard`, `pinBar`, `unpinBar`, `playlist`, `playlistEmpty`, `played`, `moveUp`, `moveDown`, `removeItem`, `position`.

#### `AdapterStreamMetadata`, `MediaPlaybackSnapshot`, `MediaPlaybackEvent` y Contratos de Adaptadores

| Interfaz | Propiedades Clave |
| --- | --- |
| `AdapterStreamMetadata` | `protocolLabel?`, `isLive?`, `dvrWindowSeconds?`, `supportsPause?`, `supportsSeek?`, `supportsRateChange?`, `qualities?`, `liveSyncPositionSeconds?` |
| `MediaPlaybackSnapshot` | `mediaKind`, `requestedMode`, `detectedMode`, `state`, `capabilities`, `currentTimeSeconds`, `currentTime: Temporal.Duration`, `bufferedEndSeconds`, `durationSeconds: number \| null`, `duration: Temporal.Duration \| null`, `seekableStartSeconds`, `seekableEndSeconds`, `dvrWindow: Temporal.Duration \| null`, `liveEdgeOffsetSeconds: number \| null`, `liveEdgeOffset: Temporal.Duration \| null`, `isAtLiveEdge`, `playbackRate`, `volume`, `muted`, `protocolLabel`, `qualities`, `activeQualityId`, `errorMessage: string \| null`, `reconnectAttempt`, `updatedAt: Temporal.Instant` |
| `MediaPlaybackEvent<TPayload = unknown>` | `readonly type: MediaPlaybackEventName`, `readonly timestamp: Temporal.Instant`, `readonly payload: TPayload` |
| `MediaProtocolAdapterHooks` | `onMetadata(meta: AdapterStreamMetadata): void`, `onBuffering(buffering: boolean): void`, `onError(message: string, recoverable: boolean): void` |
| `MediaProtocolAdapter` | `readonly name: string`, `canHandle(source, mediaEl): boolean`, `attach(mediaEl, source, hooks): Promise<void>`, `setQuality?(qualityId: string): void`, `seekToLive?(mediaEl): void`, `detach(mediaEl): void` |

#### `ModeDetectionInput`, `ModeDetectionResult` y Funciones Puras

| Símbolo | Firma | Comportamiento |
| --- | --- | --- |
| `createIdleCapabilities` | `(mediaKind: 'audio' \| 'video') => PlaybackCapabilities` | Devuelve todas las banderas en `false`, excepto `hasVolumeControl: true` y `hasFullscreen: mediaKind === 'video'`. |
| `detectPlaybackModeAndCapabilities` | `(input: ModeDetectionInput) => ModeDetectionResult` | Orden de prioridad para `detectedMode`: `requestedMode` (si no es `'auto'`), `source.mode` (si no es `'auto'`), `isLive` del adaptador, `isLive` de la fuente, naturaleza del protocolo (`'webrtc'`/`'icecast'`), duración infinita, duración finita. Clasifica como `'live-dvr'` cuando `effectiveDvrSeconds >= minDvrWindowSeconds` (por defecto `15`); en caso contrario `'live'`. |

Campos de `ModeDetectionInput`: `mediaKind`, `requestedMode`, `source: MediaSource | null`, `adapterMeta`, `mediaDuration`, `seekableStart`, `seekableEnd`, `hasSubtitles`, `fullscreenSupported`, `minDvrWindowSeconds?` (por defecto `15`).

Campos de `ModeDetectionResult`: `detectedMode: PlaybackMode`, `capabilities: PlaybackCapabilities`.

---

### Registro de Formatos y Utilidades de YouTube (`format-registry.ts`)

| Símbolo | Firma / Tipo | Descripción |
| --- | --- | --- |
| `MediaContainerFamily` | `'mp4' \| 'webm' \| 'mkv' \| 'mov' \| 'ogg' \| '3gp' \| 'mpeg-ts' \| 'flv' \| 'avi' \| 'wmv' \| 'hls' \| 'dash' \| 'webrtc' \| 'icecast' \| 'youtube' \| 'mp3' \| 'aac' \| 'wav' \| 'flac' \| 'opus' \| 'unknown'` | Identificador de familia de contenedor o protocolo. |
| `MediaFormatDescriptor` | `{ family, label, kind: 'video' \| 'audio' \| 'adaptive', extensions, mimeTypes, probeMimeTypes, requiresAdapter: 'none' \| 'hls' \| 'dash' \| 'webrtc' \| 'mpegts' \| 'youtube' \| 'server-remux' }` | Descriptor de metadatos de un formato multimedia soportado. |
| `YouTubeSourceInfo` | `{ readonly videoId: string; readonly listId?: string; readonly startSeconds?: number; readonly isLiveUrl: boolean }` | Referencia validada de YouTube (`videoId` coincide con `/^[A-Za-z0-9_-]{11}$/`). |
| `SUPPORTED_MEDIA_FORMATS` | `readonly MediaFormatDescriptor[]` | Registro de 20 formatos: `hls`, `dash`, `webrtc`, `icecast`, `youtube`, `mp4`, `webm`, `mkv`, `mov`, `ogg`, `3gp`, `mpeg-ts`, `flv`, `avi`, `wmv`, `mp3`, `aac`, `wav`, `flac`, `opus`. |
| `parseYouTubeUrl` | `(rawUrl: string) => YouTubeSourceInfo \| null` | Analiza `watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`, `v/`, `m.youtube.com`, `music.youtube.com` y `youtube-nocookie.com`. Acepta marcas de tiempo numéricas o `1h2m3s` mediante `t` o `start`. |
| `buildYouTubeEmbedUrl` | `(info: YouTubeSourceInfo, options?: { autoplay?; muted?; controls?; privacyEnhanced?; origin? }) => string` | Usa `https://www.youtube-nocookie.com` salvo que `privacyEnhanced === false`. Siempre incluye `rel=0`, `modestbranding=1`, `playsinline=1`, `enablejsapi=1`. |
| `detectMediaFormat` | `(source: Pick<MediaSource, 'src' \| 'mimeType' \| 'protocol'>) => MediaFormatDescriptor` | Prioridad: sugerencia `protocol` → URL de YouTube → `mimeType` → sufijo `/whep` → extensión de archivo → `'unknown'` (`HTML5 Media`). |
| `getBrowserPlayability` | `(mediaEl: HTMLMediaElement, format: MediaFormatDescriptor) => 'probably' \| 'maybe' \| ''` | Devuelve el mejor resultado de `canPlayType()` entre `format.probeMimeTypes`. |
| `describeMediaError` | `(error: MediaError \| null \| undefined, source: MediaSource \| null) => string` | Devuelve `error.message` si existe; si no, mapea códigos `1` (abortado), `2` (red), `3` (decodificación fallida) y `4` (contenedor/códec no soportado, con guía específica para MKV/AVI/WMV y MPEG-TS/FLV). |

---

### Adaptadores de Protocolo (`adapters.ts`)

| Adaptador / Fábrica | `name` | Opciones | Criterio de `canHandle()` | Errores Lanzados / Notas |
| --- | --- | --- | --- | --- |
| `NativeHtml5Adapter` | `'native-html5'` | *(ninguna)* | Sin DRM, no WebRTC/DASH/MPEG-TS/FLV/YouTube; HLS solo si `mediaEl.canPlayType('application/vnd.apple.mpegurl')` devuelve valor verdadero. | Sin dependencias. Maneja Icecast (`isLive: true, supportsPause: false, supportsSeek: false`) y HLS nativo en Safari. |
| `WebRtcWhepAdapter` | `'webrtc-whep'` | `WebRtcWhepAdapterOptions`: `includeVideo: boolean`, `trackTimeoutMs?: number` (por defecto `7500`) | Familia `'webrtc'` y `typeof RTCPeerConnection !== 'undefined'`. | Lanza `Error('WHEP signaling failed (HTTP <status>).')` si la respuesta HTTP falla. Emite error recuperable `'WebRTC connection interrupted.'` o `'WebRTC media track timeout.'`. |
| `createHlsJsAdapter` | `'hls.js'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| HlsJsAdapterOptions` (`loader?`, `transformUrl?`) | `!source.drm` y familia `'hls'`. | Importa dinámicamente `'hls.js'` si no se provee `loader`. Lanza `Error('HLS playback is not supported in this browser.')` si `Hls.isSupported()` es falso. Reporta `'HLS DVR'`, `'HLS Live'` o `'HLS VOD'`, calidades y `seekToLive()`. |
| `createShakaAdapter` | `'shaka-dash'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| ShakaAdapterOptions` (`loader?`, `transformUrl?`) | Familia `'dash'` o `Boolean(source.drm)`. | Importa dinámicamente `'shaka-player'` si no se provee `loader`. Lanza `Error('Protected MPEG-DASH / EME playback is not supported in this browser.')` si no hay soporte. Inyecta `licenseHeaders` en solicitudes `LICENSE` y `transformUrl` en `MANIFEST`/`SEGMENT`. Los errores DRM son **no recuperables**. |
| `createMpegTsAdapter` | `'mpegts.js'` | `loaderOrOptions?: (() => Promise<{ default?: unknown }>) \| MpegTsAdapterOptions` (`loader?`, `transformUrl?`) | `!source.drm` y familia `'mpeg-ts'` o `'flv'`. | Importa dinámicamente `'mpegts.js'` si no se provee `loader`. Lanza `Error('MPEG-TS / FLV playback is not supported in this browser.')` si no hay soporte. Usa `enableWorker: true` y `enableStashBuffer: !isLive`. |

> [!NOTE]
> Las tres fábricas de adaptadores opcionales (`createHlsJsAdapter`, `createShakaAdapter`, `createMpegTsAdapter`) aceptan tanto una función `loader` directa como un objeto `{ loader, transformUrl }`. Pasar un `loader` explícito (p. ej. `() => import('hls.js')`) mantiene la resolución del bundler controlada.

---

### `MediaPlaybackCore` (`playback-core.ts`)

#### Opciones del Constructor

| Interfaz | Opción | Tipo | Por Defecto | Descripción |
| --- | --- | --- | --- | --- |
| `MediaLiveOptions` | `maxReconnectAttempts` | `number` | `4` | Máximo de reintentos automáticos ante errores recuperables. |
| `MediaLiveOptions` | `reconnectBaseDelayMs` | `number` | `1500` | Retardo base en ms para backoff exponencial (`base * 2^(intento - 1)`). |
| `MediaLiveOptions` | `liveEdgeThresholdSeconds` | `number` | `6` | Segundos respecto al borde en vivo considerados "en directo" en modo `'live-dvr'`. |
| `MediaLiveOptions` | `minDvrWindowSeconds` | `number` | `15` | Ventana mínima navegable (s) para clasificar un stream en vivo como `'live-dvr'`. |
| `MediaLiveOptions` | `mutedFallbackOnAutoplay` | `boolean` | `true` para `'video'`, `false` para `'audio'` | Reintenta `play()` silenciado si el navegador bloquea autoplay con sonido, emitiendo `'automuted'`. |
| `MediaPlaybackCoreOptions` | `mediaKind` | `'audio' \| 'video'` | *(requerida)* | Tipo de elemento multimedia destino. |
| `MediaPlaybackCoreOptions` | `adapters` | `readonly MediaProtocolAdapter[]` | `[WebRtcWhepAdapter, NativeHtml5Adapter]` | Registro ordenado de adaptadores. Gana el primero donde `canHandle()` devuelva `true`. |
| `MediaPlaybackCoreOptions` | `onEvent` | `(event: MediaPlaybackEvent) => void` | `undefined` | Callback opcional ejecutado en cada evento de reproducción. |

#### Propiedades y Métodos Públicos

| Miembro | Firma | Descripción |
| --- | --- | --- |
| `snapshot` | `readonly Signal<MediaPlaybackSnapshot>` | Señal Angular de solo lectura actualizada ante cambios de estado, capacidades, tiempo o metadatos. |
| `setAdapters` | `(adapters?: readonly MediaProtocolAdapter[]) => void` | Reemplaza los adaptadores para futuras llamadas a `load()` / `loadSources()`. Si se omite o queda vacío, restaura los predeterminados. |
| `configureLiveOptions` | `(options?: MediaLiveOptions) => void` | Actualiza umbrales LIVE/DVR en caliente (limita `maxReconnectAttempts >= 0`, `reconnectBaseDelayMs >= 100`, `liveEdgeThresholdSeconds >= 1`, `minDvrWindowSeconds >= 1`). |
| `attachElement` | `(mediaEl: HTMLMediaElement) => void` | Enlaza listeners DOM y de `textTracks` al `<audio>` o `<video>`. |
| `load` | `(source: MediaSource \| null, options?: { mode?; autoplay?; isReconnect? }) => Promise<void>` | Atajo que invoca `loadSources(source ? [source] : [], options)`. |
| `loadSources` | `(sources: readonly MediaSource[], options?: { mode?; autoplay?; isReconnect? }) => Promise<void>` | Carga candidatos en orden con fallback automático si falla `attach()`, salvo que `candidate.allowFallbackOnError === false`. |
| `reload` | `() => Promise<void>` | Recarga la lista actual de candidatos desde cero. |
| `setMode` | `(mode: PlaybackModeConfig) => void` | Actualiza el modo solicitado y recalcula capacidades. |
| `play` | `(options?: { allowMutedFallback?: boolean }) => Promise<boolean>` | Inicia la reproducción; con `allowMutedFallback` reintenta en silencio y emite `'automuted'`. |
| `pause` | `() => void` | Pausa cuando `capabilities.canPause` es `true`. |
| `stop` | `() => void` | Pausa y regresa a `seekableStartSeconds` si es navegable, pasando a `'ready'`. |
| `seek` | `(targetSeconds: number) => void` | Ajusta y salta dentro del rango navegable cuando `capabilities.canSeek` es `true`. |
| `seekBy` | `(deltaSeconds: number) => void` | Salto relativo desde `currentTimeSeconds`. |
| `goLive` | `() => void` | Llama a `adapter.seekToLive()` o salta a `seekableEndSeconds`, y luego ejecuta `play()`. |
| `setPlaybackRate` | `(rate: number) => void` | Ajusta la velocidad en el rango `[0.5, 2]` cuando `capabilities.canChangePlaybackRate` es `true`. |
| `setVolume` | `(volume: number) => void` | Ajusta el volumen en `[0, 1]` y silencia automáticamente cuando es `0`. |
| `setMuted` | `(muted: boolean) => void` | Actualiza el estado silenciado en el elemento y la instantánea. |
| `setQuality` | `(qualityId: string) => void` | Delega el cambio de calidad al adaptador activo cuando `capabilities.hasQualitySelection` es `true`. |
| `refreshCapabilities` | `() => void` | Recalcula inmediatamente el modo y las capacidades (útil tras cargar/fallar pistas). |
| `detachElement` | `() => void` | Cancela temporizadores de reconexión, libera listeners DOM y desacopla el adaptador activo. |
| `destroy` | `() => void` | Invalida cargas asíncronas pendientes e invoca `detachElement()`. |

---

## Ejemplos

### 1. Inicio Rápido — Usar `MediaPlaybackCore` con un `<audio>` Personalizado

```ts
import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import {
  MediaPlaybackCore,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-minimal-deck',
  standalone: true,
  template: `
    <audio #audioEl preload="metadata"></audio>
    <p>Estado: {{ core.snapshot().state }} · Modo: {{ core.snapshot().detectedMode }}</p>
    <p>Transcurrido: {{ core.snapshot().currentTime.toString() }}</p>
    <button type="button" (click)="core.play()">Reproducir</button>
    @if (core.snapshot().capabilities.canPause) {
      <button type="button" (click)="core.pause()">Pausar</button>
    }
  `,
})
export class MinimalDeckComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly audioEl = viewChild.required<ElementRef<HTMLAudioElement>>('audioEl');

  readonly core = new MediaPlaybackCore({
    mediaKind: 'audio',
    onEvent: (event) => {
      // event.timestamp es un TC39 Temporal.Instant
      if (event.type === 'statechange') {
        console.info(`[${event.timestamp.toString()}] estado ->`, event.payload);
      }
    },
  });

  private readonly episode: MediaSource = {
    src: 'https://cdn.example.com/podcasts/ep-42.mp3',
    mimeType: 'audio/mpeg',
    title: 'Arquitectura en Profundidad #42',
    mode: 'vod',
  };

  constructor() {
    // Espera al renderizado en navegador para evitar tocar HTMLMediaElement en SSR
    afterNextRender(() => {
      this.core.attachElement(this.audioEl().nativeElement);
      void this.core.load(this.episode);
    });

    this.destroyRef.onDestroy(() => this.core.destroy());
  }
}
```

### 2. Adaptadores Opcionales, Multi-DRM y Respaldo Ordenado (`WebRTC → HLS`)

```ts
import {
  MediaPlaybackCore,
  NativeHtml5Adapter,
  WebRtcWhepAdapter,
  createHlsJsAdapter,
  createMpegTsAdapter,
  createShakaAdapter,
  type MediaSource,
} from '@co-company/angular/media';

export function createEnterprisePlaybackCore(getAccessToken: () => string): MediaPlaybackCore {
  const withAuthToken = (url: string): string => {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}token=${encodeURIComponent(getAccessToken())}`;
  };

  return new MediaPlaybackCore({
    mediaKind: 'video',
    maxReconnectAttempts: 5,
    reconnectBaseDelayMs: 1200,
    liveEdgeThresholdSeconds: 5,
    minDvrWindowSeconds: 30,
    adapters: [
      new WebRtcWhepAdapter({ includeVideo: true, trackTimeoutMs: 6000 }),
      createShakaAdapter({
        loader: () => import('shaka-player'),
        transformUrl: withAuthToken,
      }),
      createHlsJsAdapter({
        loader: () => import('hls.js'),
        transformUrl: withAuthToken,
      }),
      createMpegTsAdapter({
        loader: () => import('mpegts.js'),
        transformUrl: withAuthToken,
      }),
      new NativeHtml5Adapter(),
    ],
  });
}

// Failover ordenado: WHEP de baja latencia primero, HLS DVR como respaldo
export const liveBroadcastSources: readonly MediaSource[] = [
  {
    src: 'https://live.example.com/studio-a/whep',
    protocol: 'webrtc',
    mode: 'live',
    isLive: true,
    title: 'Señal Estudio A',
  },
  {
    src: 'https://cdn.example.com/studio-a/master.m3u8',
    protocol: 'hls',
    mode: 'auto',
    isLive: true,
    dvrWindowSeconds: 1800,
    title: 'Señal Estudio A (Respaldo HLS)',
  },
];

// Fuente DASH Multi-DRM con encabezado Authorization dinámico en licencias
export const protectedMovieSource: MediaSource = {
  src: 'https://drm.example.com/assets/keynote/manifest.mpd',
  protocol: 'dash',
  mode: 'vod',
  drm: {
    servers: {
      'com.widevine.alpha': 'https://license.example.com/widevine',
    },
    licenseHeaders: () => ({
      Authorization: `Bearer ${sessionStorage.getItem('drm_jwt') ?? ''}`,
    }),
  },
};
```

### 3. Detección de Formatos, YouTube y Mensajes de Error Accionables

```ts
import {
  SUPPORTED_MEDIA_FORMATS,
  buildYouTubeEmbedUrl,
  describeMediaError,
  detectMediaFormat,
  getBrowserPlayability,
  parseYouTubeUrl,
  type MediaSource,
} from '@co-company/angular/media';

// Analiza una URL de YouTube y construye un embed con privacidad mejorada
const ytInfo = parseYouTubeUrl('https://youtu.be/dQw4w9WgXcQ?t=1m30s');
if (ytInfo) {
  // ytInfo = { videoId: 'dQw4w9WgXcQ', startSeconds: 90, isLiveUrl: false }
  const embedUrl = buildYouTubeEmbedUrl(ytInfo, {
    autoplay: false,
    muted: true,
    controls: true,
    privacyEnhanced: true,
    origin: 'https://app.example.com',
  });
  console.info('URL embed:', embedUrl);
}

// Inspecciona el adaptador requerido y el soporte nativo de códecs
export function inspectSourceCompatibility(
  mediaEl: HTMLMediaElement,
  source: MediaSource,
): { label: string; adapter: string; playability: 'probably' | 'maybe' | ''; totalRegistry: number } {
  const format = detectMediaFormat(source);
  return {
    label: format.label,
    adapter: format.requiresAdapter,
    playability: getBrowserPlayability(mediaEl, format),
    totalRegistry: SUPPORTED_MEDIA_FORMATS.length,
  };
}

// Traduce MediaError del navegador a un mensaje claro con marca Temporal
export function logPlaybackFailure(
  error: MediaError | null,
  source: MediaSource,
): { message: string; occurredAt: Temporal.Instant } {
  return {
    message: describeMediaError(error, source),
    occurredAt: Temporal.Now.instant(),
  };
}
```

### 4. Detección Pura de Capacidades y Adaptador `MediaProtocolAdapter` Personalizado

```ts
import {
  detectPlaybackModeAndCapabilities,
  type MediaProtocolAdapter,
  type MediaProtocolAdapterHooks,
  type MediaSource,
} from '@co-company/angular/media';

// Evaluación pura ideal para pruebas unitarias
const result = detectPlaybackModeAndCapabilities({
  mediaKind: 'video',
  requestedMode: 'auto',
  source: {
    src: 'https://cdn.example.com/event/live.m3u8',
    protocol: 'hls',
    isLive: true,
    dvrWindowSeconds: 900,
  },
  adapterMeta: { protocolLabel: 'HLS DVR', isLive: true, dvrWindowSeconds: 900 },
  mediaDuration: Number.POSITIVE_INFINITY,
  seekableStart: 0,
  seekableEnd: 900,
  hasSubtitles: true,
  fullscreenSupported: true,
  minDvrWindowSeconds: 15,
});
// result.detectedMode === 'live-dvr'
// result.capabilities.canGoLive === true, result.capabilities.hasDuration === false

// Esqueleto mínimo de un adaptador personalizado
export function createSignedUrlAdapter(sign: (url: string) => Promise<string>): MediaProtocolAdapter {
  return {
    name: 'signed-http',
    canHandle: (source: MediaSource) => source.src.startsWith('signed://'),
    async attach(mediaEl: HTMLMediaElement, source: MediaSource, hooks: MediaProtocolAdapterHooks) {
      const signedUrl = await sign(source.src);
      hooks.onMetadata({ protocolLabel: 'Signed MP4', isLive: false });
      mediaEl.src = signedUrl;
      mediaEl.load();
    },
    detach(mediaEl: HTMLMediaElement) {
      mediaEl.removeAttribute('src');
      mediaEl.load();
    },
  };
}
```

> [!TIP]
> **Notas de SSR y Zoneless:** `MediaPlaybackCore` gestiona su estado reactivo mediante `signal()` de Angular y solo accede a `document`, `RTCPeerConnection` y `HTMLMediaElement` dentro de métodos de navegador (`attachElement`, `loadSources`, `recomputeMetricsAndCapabilities`). Pospón siempre `attachElement()` / `load()` a `afterNextRender()` o protégelos con `isPlatformBrowser(inject(PLATFORM_ID))`.
