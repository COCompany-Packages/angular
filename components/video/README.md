# `@co-company/angular/components/video`

Reproductores de video standalone para Angular con soporte unificado para **VOD**, **LIVE**, **LIVE-DVR**, **YouTube** (privacidad mejorada `youtube-nocookie.com`) y multi-fuente con respaldo automático. Incluye `CoVideoPlayerComponent` (controles flotantes auto-ocultables, atajos de teclado, subtítulos, calidades adaptativas, Picture-in-Picture y pantalla completa) y `CoVideoPlaylistComponent` (lista de reproducción mixta VOD/LIVE/YouTube con verificación de conectividad en vivo, reordenamiento, archivos locales y control granular de permisos).

```ts
import {
  CoVideoPlayerComponent,
  CoVideoPlaylistComponent,
  type CoVideoLivePosition,
  type CoVideoRepeatMode,
  type CoVideoLiveConnectivityChecker,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistItemStatus,
} from '@co-company/angular/components/video';
```

---

## 1. `CoVideoPlayerComponent`

- **Selector:** `co-video-player`
- **Importación:** `@co-company/angular/components/video`
- **Standalone:** Sí

Reproductor de video inteligente impulsado por `MediaPlaybackCore`. Detecta automáticamente URLs de YouTube (renderizando un `<iframe>` seguro) o adjunta adaptadores de protocolo sobre `<video>`. Los controles inferiores y superiores se ocultan automáticamente tras `2.6 s` de inactividad durante la reproducción y responden a atajos de teclado: `Espacio`/`K` (reproducir/pausar), `M` (silenciar), `F` (pantalla completa), `←`/`→` (`±5 s`), `J`/`L` (`±10 s`) y `↑`/`↓` (`±10%` volumen).

### Inputs (`input()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `source` | `MediaSource \| null` | `null` | Fuente única de video (MP4, WebM, HLS, DASH, WebRTC, YouTube, etc.). |
| `sources` | `readonly MediaSource[] \| null` | `null` | Lista ordenada de fuentes candidatas con failover automático (ej. WebRTC → HLS). Tiene prioridad sobre `source`. |
| `mode` | `PlaybackModeConfig` | `'auto'` | Modo solicitado (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `title` | `string` | `''` | Título mostrado en la barra superior superpuesta y usado como `aria-label`. |
| `showTitle` | `boolean` | `true` | Muestra u oculta el título y la píldora de protocolo en la barra superior superpuesta. |
| `livePosition` | `CoVideoLivePosition` (`'top-right' \| 'top-left' \| 'bottom-controls'`) | `'top-right'` | Ubicación del distintivo `LIVE` / `LIVE DVR` en el reproductor. |
| `liveColor` | `string \| null` | `null` | Color CSS personalizado para el distintivo `LIVE`, el botón `Go Live` y su fondo derivado (`--co-player-live-color` / `--co-player-live-bg`). |
| `posterUrl` | `string` | `''` | URL de imagen póster mostrada antes de iniciar reproducción (respaldo: `source.posterUrl`). |
| `autoplay` | `boolean` | `false` | Inicia la reproducción automáticamente al cargar (con respaldo automático a silencio si el navegador bloquea autoplay con audio). |
| `showControls` | `boolean` | `true` | Muestra u oculta la barra inferior flotante de controles (y controla `controls` en YouTube). |
| `fullViewport` | `boolean` | `false` | Hace que el reproductor llene el 100 % de ancho y alto del contenedor sin bordes ni radio. |
| `volume` | `number` | `1` | Volumen inicial entre `0` y `1`. |
| `muted` | `boolean` | `false` | Estado inicial de silencio (`true` silenciado). |
| `disablePictureInPicture` | `boolean` | `false` | Deshabilita el botón y el atributo `disablePictureInPicture` del `<video>`. |
| `disableRemotePlayback` | `boolean` | `false` | Agrega el atributo `disableRemotePlayback` al elemento `<video>`. |
| `controlsList` | `string \| null` | `null` | Valor del atributo `controlsList` en `<video>` (ej. `'nodownload noplaybackrate'`). |
| `blurred` | `boolean` | `false` | Aplica desenfoque de privacidad (`blur(22px) brightness(0.45)`) y silencia temporalmente el `<video>` (útil en guardas de foco o contenido protegido). |
| `showDisabledPause` | `boolean` | `false` | Muestra el botón de pausa deshabilitado cuando el stream `LIVE` no permite pausar. |
| `reconnectKey` | `number` | `0` | Cambiar este número fuerza una recarga/reconexión limpia de la fuente activa. |
| `labels` | `CoPlayerLabels` | `{}` | Diccionario de etiquetas localizadas para accesibilidad y UI (`live`, `liveDvr`, `goLive`, `subtitlesEnable`, `quality`, `fullscreenEnter`, etc.). |
| `liveOptions` | `MediaLiveOptions \| undefined` | `undefined` | Parámetros de reconexión, umbral de borde en vivo y ventana DVR mínima. |
| `adapters` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores de protocolo personalizados (`createHlsJsAdapter`, `createShakaAdapter`, `createMpegTsAdapter`). |
| `playbackRates` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Velocidades disponibles al pulsar la píldora de velocidad en modo VOD. |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | — | Flujo completo de eventos estructurados de `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | — | Se emite al cambiar el estado (`idle`, `loading`, `ready`, `playing`, `paused`, `buffering`, `ended`, `error`, `reconnecting`). |
| `modeChange` | `PlaybackMode` | — | Se emite cuando cambia el modo efectivo (`'vod'`, `'live'`, `'live-dvr'`). |
| `capabilitiesChange` | `PlaybackCapabilities` | — | Se emite cuando cambian las capacidades reales (subtítulos, calidades, seek, pausa, etc.). |
| `playbackError` | `string` | — | Emite el mensaje legible cuando ocurre un error fatal. |
| `protocolChange` | `string` | — | Emite la etiqueta del protocolo detectado (`'MP4'`, `'HLS Live'`, `'WebRTC WHEP'`, `'YouTube'`, etc.). |
| `streamDropped` | `void` | — | Se emite cuando un stream en vivo pierde conexión o se agotan las fuentes candidatas. |
| `autoMuted` | `void` | — | Se emite si el navegador bloqueó el autoplay con audio y el reproductor silenció automáticamente para poder iniciar. |
| `playingChange` | `boolean` | — | Emite `true` al reproducir y `false` al pausar, terminar, quedar inactivo o fallar. |

### Slots de proyección (`ng-content`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `[coPlayerOverlay]` | Slot `ng-content` | Opcional | Capa personalizada sobre el escenario de video (por ejemplo marcas de agua dinámicas, tarjetas CTA o advertencias). |
| `[coPlayerActions]` | Slot `ng-content` | Opcional | Botones personalizados inyectados en el grupo derecho de controles (entre calidad y Picture-in-Picture). |

### Propiedades y métodos públicos

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `core` | `MediaPlaybackCore` | Instancia interna | Acceso imperativo al motor (`play()`, `pause()`, `seek(s)`, `goLive()`, `setQuality(id)`). |
| `getMediaElement()` | `() => HTMLVideoElement \| null` | — | Devuelve el elemento `<video>` subyacente para integraciones externas (PiP, captura, etc.). |

---

## 2. `CoVideoPlaylistComponent`

- **Selector:** `co-video-playlist`
- **Importación:** `@co-company/angular/components/video`
- **Standalone:** Sí

Combina `CoVideoPlayerComponent` con una barra lateral de cola que soporta ítems mixtos (**VOD**, **LIVE**, **LIVE-DVR**, **YouTube** y archivos locales). Si un stream en vivo se desconecta o finaliza, lo marca como `OFFLINE` (`live-offline`), emite `liveSkipped` y salta automáticamente al siguiente video disponible. En modo `repeatMode = 'all'`, verifica la conectividad de los ítems LIVE mediante `liveConnectivityCheck` (o una petición `HEAD` con timeout de `2.5 s`) antes de volver a incluirlos en el ciclo.

### Inputs y Models (`input()` / `model()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `title` | `string` | `'Video Playlist'` | Encabezado de la barra lateral y `aria-label` del conjunto. |
| `showTitle` | `boolean` | `true` | Reenviado a `CoVideoPlayerComponent` para mostrar/ocultar el título sobre el video. |
| `livePosition` | `CoVideoLivePosition` | `'top-right'` | Reenviado a `CoVideoPlayerComponent` (`'top-right' \| 'top-left' \| 'bottom-controls'`). |
| `liveColor` | `string \| null` | `null` | Color personalizado para las insignias `LIVE` tanto del reproductor como de la cola. |
| `items` *(model)* | `readonly CoVideoPlaylistItem[]` | `[]` | Lista de videos de la cola. Soporta enlace bidireccional `[(items)]`. |
| `activeItemId` *(model)* | `string \| null` | `null` | ID del video activo actual. Soporta `[(activeItemId)]`. |
| `repeatMode` *(model)* | `CoVideoRepeatMode` (`'off' \| 'all' \| 'one'`) | `'off'` | Modo de repetición de la lista. Soporta `[(repeatMode)]`. |
| `shuffleActive` *(model)* | `boolean` | `false` | Activa reproducción aleatoria (requiere `allowSkip = true`). Soporta `[(shuffleActive)]`. |
| `autoplay` | `boolean` | `false` | Inicia la reproducción automáticamente del video inicial. |
| `showControls` | `boolean` | `true` | Muestra u oculta los controles del reproductor incrustado. |
| `readOnly` | `boolean` | `false` | Bloquea de una sola vez agregar, reordenar y eliminar videos de la lista. |
| `allowAdd` | `boolean` | `false` | Muestra el formulario para añadir videos por URL (VOD, LIVE, LIVE-DVR, YouTube) o archivos locales. |
| `allowFileUpload` | `boolean` | `true` | Muestra el botón para cargar archivos locales (`accept="video/*,.mkv"`) cuando `allowAdd` es `true`. |
| `allowReorder` | `boolean` | `true` | Permite reordenar ítems por arrastrar y soltar o mediante los botones subir/bajar. |
| `allowRemove` | `boolean` | `true` | Permite eliminar videos individuales de la lista. |
| `allowSkip` | `boolean` | `true` | Permite saltar a videos posteriores aún no reproducidos. En `false`, bloquea videos futuros hasta completar el actual (ideal para formación secuencial). |
| `maxVisibleItems` | `number` | `5` | Cantidad máxima de ítems visibles antes de activar el scroll vertical en la cola. |
| `volume` | `number` | `1` | Volumen inicial (`0..1`) propagado al reproductor. |
| `muted` | `boolean` | `false` | Estado inicial de silencio propagado al reproductor. |
| `posterUrl` | `string` | `''` | Póster por defecto propagado al reproductor. |
| `disablePictureInPicture` / `disableRemotePlayback` / `blurred` / `showDisabledPause` | `boolean` | `false` | Opciones de protección y comportamiento propagadas a `CoVideoPlayerComponent`. |
| `controlsList` | `string \| null` | `null` | Atributo `controlsList` propagado al `<video>`. |
| `playbackRates` | `readonly number[]` | `[0.5, 0.75, 1, 1.25, 1.5, 2]` | Velocidades de reproducción propagadas al reproductor. |
| `labels` | `CoPlayerLabels` | `{}` | Etiquetas localizadas para reproductor y cola. |
| `liveOptions` | `MediaLiveOptions \| undefined` | `{ maxReconnectAttempts: 1, reconnectBaseDelayMs: 800 }` | Opciones de reconexión (por defecto falla rápido para saltar al siguiente video). |
| `adapters` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores de protocolo pasados al reproductor interno. |
| `liveConnectivityCheck` | `CoVideoLiveConnectivityChecker \| null` | `null` | Función personalizada `(item) => Promise<boolean> \| boolean` para verificar si un stream LIVE sigue en línea antes de repetirlo o reintentarlo. |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `itemChange` | `CoVideoPlaylistItem` | — | Se emite al cambiar el video activo de la lista. |
| `orderChange` | `readonly CoVideoPlaylistItem[]` | — | Se emite cada vez que se agrega, elimina o reordena un elemento. |
| `filesAdded` | `readonly File[]` | — | Se emite cuando el usuario agrega archivos locales desde el selector de archivos. |
| `liveSkipped` | `{ readonly item: CoVideoPlaylistItem; readonly reason: string }` | — | Se emite cuando un ítem LIVE se omite por desconexión, fin de transmisión o estar fuera de línea en un ciclo `repeat = 'all'`. |

### Métodos públicos de `CoVideoPlaylistComponent`

| Método | Firma | Qué hace |
| --- | --- | --- |
| `addItem(item)` / `addItems(items)` | `(item: CoVideoPlaylistItem) => void` | Agrega uno o varios videos evitando IDs duplicados. |
| `removeItem(id)` | `(id: string) => void` | Elimina un video y selecciona el siguiente disponible si era el activo. |
| `selectItem(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | Selecciona un video respetando `allowSkip` salvo que `bypassSkipGuard` sea `true`. |
| `moveItem(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | Reordena un video de `fromIndex` a `toIndex`. |
| `toggleShuffle()` / `cycleRepeatMode()` | `() => void` | Alterna modo aleatorio o cicla `off → all → one`. |
| `previous()` / `next(userTriggered?)` | `() => void` / `Promise<void>` | Navega al video anterior o siguiente reproducible. |
| `retryLiveItem(id)` | `(id: string) => Promise<boolean>` | Revisa conectividad de un ítem `live-offline` y lo marca `live-online` si volvió a estar disponible. |
| `checkLiveConnectivity(item)` | `(item: CoVideoPlaylistItem) => Promise<boolean>` | Ejecuta la verificación de conectividad para un ítem LIVE. |

---

## Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-player-video-bg` | Color CSS | `#1d1d1b` | Fondo del escenario de video. |
| `--co-player-bg` / `--co-player-surface` | Color CSS | `var(--co-surface-layer-1)` / `var(--co-surface-layer-2)` | Fondo de la barra lateral de playlist y elementos interactivos. |
| `--co-player-border` | Color CSS | `var(--co-border-subtle)` | Borde del reproductor y de la cola. |
| `--co-player-accent` | Color CSS | `var(--co-accent)` | Color de la barra de progreso, volumen, subrayado de subtítulos e ítem activo. |
| `--co-player-live-color` / `--co-player-live-bg` | Color CSS | `var(--co-status-live)` / `var(--co-status-live-bg)` | Color del distintivo `LIVE` y botón `Go Live`. |
| `--co-player-radius` | Longitud CSS | `var(--co-radius-md)` | Radio de borde del reproductor y de la barra lateral. |

---

## Ejemplo práctico completo

```ts
import { Component, signal } from '@angular/core';
import {
  CoVideoPlayerComponent,
  CoVideoPlaylistComponent,
  type CoVideoPlaylistItem,
  type CoVideoRepeatMode,
} from '@co-company/angular/components/video';
import { createHlsJsAdapter } from '@co-company/angular/media';

@Component({
  selector: 'app-video-hub',
  standalone: true,
  imports: [CoVideoPlayerComponent, CoVideoPlaylistComponent],
  template: `
    <!-- 1. Reproductor individual con insignia LIVE en la barra inferior y color personalizado -->
    <co-video-player
      title="Transmisión principal"
      [showTitle]="true"
      livePosition="bottom-controls"
      liveColor="#f43f5e"
      [source]="liveSource"
      [adapters]="adapters"
      [volume]="0.8"
      [muted]="false"
      [autoplay]="false"
      (streamDropped)="onStreamDropped()"
    >
      <div coPlayerOverlay style="position: absolute; bottom: 4.5rem; right: 1rem; font-size: 0.72rem; opacity: 0.7;">
        Sesión iniciada: {{ sessionStartedAt.toString() }}
      </div>
    </co-video-player>

    <!-- 2. Lista de reproducción mixta con permisos controlados -->
    <co-video-playlist
      title="Canal de capacitación"
      [showTitle]="true"
      livePosition="top-left"
      liveColor="#ef4444"
      [(items)]="playlistItems"
      [(activeItemId)]="activeId"
      [(repeatMode)]="repeatMode"
      [adapters]="adapters"
      [readOnly]="false"
      [allowAdd]="true"
      [allowFileUpload]="true"
      [allowReorder]="true"
      [allowRemove]="true"
      [allowSkip]="false"
      [maxVisibleItems]="4"
      [muted]="false"
      [volume]="0.9"
      (liveSkipped)="onLiveSkipped($event)"
    />
  `,
})
export class VideoHubComponent {
  readonly sessionStartedAt = Temporal.Now.plainDateTimeISO();
  readonly adapters = [createHlsJsAdapter()];

  readonly liveSource = {
    src: 'https://cdn.example.com/live/main/index.m3u8',
    mode: 'live-dvr' as const,
    dvrWindowSeconds: 1800,
    subtitles: [
      { id: 'es', label: 'Español', language: 'es', src: '/assets/subs/main-es.vtt', default: true },
    ],
  };

  readonly activeId = signal<string | null>('vid-1');
  readonly repeatMode = signal<CoVideoRepeatMode>('all');
  readonly playlistItems = signal<readonly CoVideoPlaylistItem[]>([
    {
      id: 'vid-1',
      title: 'Módulo 1 — Introducción (VOD)',
      durationLabel: '08:15',
      source: { src: 'https://cdn.example.com/vod/mod-01.mp4', mode: 'vod' },
    },
    {
      id: 'vid-2',
      title: 'Sesión en directo (HLS LIVE)',
      healthCheckUrl: 'https://cdn.example.com/live/qa/index.m3u8',
      source: { src: 'https://cdn.example.com/live/qa/index.m3u8', mode: 'live', isLive: true },
    },
    {
      id: 'vid-3',
      title: 'Charla invitada (YouTube)',
      source: { src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    },
  ]);

  onStreamDropped(): void {
    console.warn('El stream en vivo perdió conexión.');
  }

  onLiveSkipped(ev: { item: CoVideoPlaylistItem; reason: string }): void {
    console.info(`Se omitió "${ev.item.title}" (${ev.reason}).`);
  }
}
```
