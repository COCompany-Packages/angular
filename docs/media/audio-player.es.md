> **Idioma:** [English](./audio-player.md) | **Español** · [README del paquete](../../README.es.md)

# Reproductor de Audio (`CoAudioPlayerComponent`)

```ts
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioRepeatMode,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';
```

`CoAudioPlayerComponent` (`<co-audio-player>`) es un reproductor de audio independiente e inteligente compatible con VOD, LIVE y LIVE-DVR. Incluye un marco dedicado para portada o logotipo personalizado, una forma de onda interactiva que se transforma suavemente en un scrubber de precisión al pasar el cursor o enfocar, controles adaptados a las capacidades reales del stream, gestión de playlists integrada (URL + archivos locales, reordenamiento por drag-and-drop, bloqueo de salto, aleatorio/repetición y atenuación de pistas reproducidas) y cambio limpio entre modo `card` y barra `bar` (fija o no fija) sin desmontar `<audio>`.

### Cuándo usarlo
- Episodios de podcast, pistas musicales, notas de voz o archivos progresivos MP3/AAC/WAV/FLAC/Opus con picos PCM reales (límite de decodificación en cliente de `35 MB`).
- Transmisiones de radio en vivo (Icecast/HTTP), HLS o audio WebRTC WHEP de baja latencia (espectro real `AnalyserNode` cuando reproduce un `MediaStream`, o animación suave simulada como respaldo).
- Barras de audio persistentes fijadas en la parte inferior (`layout="bar"`, `docked="true"`) que pueden expandirse a tarjeta (`[(layout)]`) sin cortar la reproducción.
- Colas guiadas o secuenciales donde se requiere bloquear el salto hacia pistas no reproducidas (`[allowPlaylistSkip]="false"`).

---

## Referencia de API

### Símbolos Exportados

| Símbolo | Tipo | Punto de Entrada | Descripción |
| --- | --- | --- | --- |
| `CoAudioPlayerComponent` | `class` (Componente) | `@co-company/angular/components/audio` | Componente reproductor de audio standalone (`co-audio-player`). |
| `CoAudioPlayerLayout` | `type` | `@co-company/angular/components/audio` | `'card' \| 'bar'` |
| `CoAudioRepeatMode` | `type` | `@co-company/angular/components/audio` | `'off' \| 'all' \| 'one'` |
| `CoAudioPlaylistItem` | `interface` *(re-exportada)* | `@co-company/angular/media` | Contrato de elemento de playlist (`id`, `title`, `subtitle?`, `artworkUrl?`, `durationLabel?`, `source`, `played?`). |

### Metadatos del Componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-audio-player` |
| Standalone | `true` |
| Change Detection | `Default` (no sobrescrito explícitamente; estado basado en señales Angular) |
| Host Directives | `CoColorDirective` (expone entrada `[color]`) |
| Host Bindings | `[attr.title]="null"` |
| Imports Internos | `MatButtonModule`, `CoBadge`, `CoIcon` |
| Tokens DI / Providers | Ninguno (inyecta `PLATFORM_ID`, `DestroyRef`) |
| Propiedad Pública del Motor | `readonly core: MediaPlaybackCore` |

### Inputs y Models

| Nombre | Tipo de Enlace | Tipo | Por Defecto | Descripción |
| --- | --- | --- | --- | --- |
| `source` | `input()` | `MediaSource \| null` | `null` | Fuente única. Se ignora cuando hay una pista activa en `playlist` o `sources` tiene elementos. |
| `sources` | `input()` | `readonly MediaSource[] \| null` | `null` | Lista ordenada de candidatos para respaldo automático (p. ej. WebRTC → HLS). |
| `mode` | `input()` | `PlaybackModeConfig` | `'auto'` | Modo solicitado (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `title` | `input()` | `string` | `''` | Título del reproductor (`aria-label` y respaldo cuando la pista activa no tiene título). |
| `subtitle` | `input()` | `string` | `''` | Subtítulo de respaldo (reemplazado por `subtitle` de la pista o `protocolLabel`). |
| `artworkUrl` | `input()` | `string` | `''` | URL de portada de respaldo (reemplazada por `artworkUrl` de la pista activa). |
| `artworkAlt` | `input()` | `string` | `''` | Texto alternativo de la imagen `<img>`. |
| `liveColor` | `input()` | `string \| null` | `null` | Color CSS personalizado para `--co-player-live-color` y `--co-player-live-bg` derivado con `color-mix(..., 20%, transparent)`. |
| `layout` | `model()` | `CoAudioPlayerLayout` | `'card'` | Diseño con enlace bidireccional (`'card'` o `'bar'`). |
| `docked` | `model()` | `boolean \| null` | `null` | Fija la barra al borde inferior de la ventana. Vale `true` por defecto en `'bar'` y `false` en `'card'`. |
| `allowLayoutToggle` | `input()` | `boolean` | `true` | Muestra el botón para alternar entre `card` y `bar`. |
| `allowDockToggle` | `input()` | `boolean` | `true` | Muestra el botón de fijación en el diseño `bar`. |
| `autoplay` | `input()` | `boolean` | `false` | Intenta reproducir automáticamente al cargar las fuentes. |
| `showControls` | `input()` | `boolean` | `true` | Muestra u oculta las zonas de controles primarios y secundarios. |
| `playlistMode` | `input()` | `boolean` | `false` | Fuerza modo playlist aunque esté vacía (se activa automáticamente si `playlist().length > 0`). |
| `playlist` | `model()` | `readonly CoAudioPlaylistItem[]` | `[]` | Arreglo bidireccional de pistas de la playlist. |
| `activeTrackId` | `model()` | `string \| null` | `null` | ID bidireccional de la pista activa. |
| `playlistOpen` | `model()` | `boolean` | `true` | Visibilidad bidireccional de la cola en línea o del panel flotante. |
| `playlistReadOnly` | `input()` | `boolean` | `false` | Bloquea agregar, reordenar y eliminar elementos de la playlist. |
| `allowPlaylistAdd` | `input()` | `boolean` | `false` | Muestra el formulario integrado para agregar audio por URL. |
| `allowPlaylistFileUpload` | `input()` | `boolean` | `true` | Muestra el selector de archivos locales cuando `allowPlaylistAdd` está activo (`accept="audio/*"`). |
| `allowPlaylistReorder` | `input()` | `boolean` | `true` | Habilita reordenamiento por drag-and-drop y botones subir/bajar (incluye pistas reproducidas). |
| `allowPlaylistRemove` | `input()` | `boolean` | `true` | Habilita eliminar pistas de la cola. |
| `allowPlaylistSkip` | `input()` | `boolean` | `true` | Cuando es `false`, bloquea pistas futuras hasta terminar las anteriores. |
| `playlistTitle` | `input()` | `string` | `'Playlist'` | Encabezado de la sección o drawer de cola. |
| `maxVisibleItems` | `input()` | `number` | `5` | Máximo de filas visibles antes de activar scroll vertical (`--co-queue-visible-items`). |
| `showShuffle` | `input()` | `boolean` | `true` | Muestra botón aleatorio en modo playlist VOD con `allowPlaylistSkip` activo. |
| `showRepeat` | `input()` | `boolean` | `true` | Muestra botón de repetición (`off` → `all` → `one`) en modo VOD. |
| `hasPrevious` | `input()` | `boolean` | `false` | Habilita el botón anterior en modo pista única (si no, retrocede `-10s` al buscar). |
| `hasNext` | `input()` | `boolean` | `false` | Habilita el botón siguiente en modo pista única (si no, avanza `+10s` al buscar). |
| `hasCustomArtwork` | `input()` | `boolean` | `false` | Proyecta `[coPlayerArtwork]` en lugar de `<img>` o `<co-icon>`. |
| `waveform` | `input()` | `boolean` | `true` | Muestra forma de onda de 52 barras (picos PCM en VOD no-HLS/DASH, espectro `AnalyserNode` en WebRTC o respaldo acústico determinista). |
| `waveformBars` | `input()` | `readonly number[] \| null` | `null` | Picos normalizados precalculados (`0..1`, acotados a `[0.14, 1]`), omitiendo decodificación en cliente. |
| `volume` | `input()` | `number` | `1` | Volumen inicial/controlado (`0..1`). |
| `muted` | `input()` | `boolean` | `false` | Estado silenciado inicial/controlado. |
| `controlsList` | `input()` | `string \| null` | `null` | Se aplica a `<audio [attr.controlsList]>`. |
| `showDisabledPause` | `input()` | `boolean` | `false` | Renderiza un botón de pausa deshabilitado cuando el stream en vivo no permite pausar. |
| `reconnectKey` | `input()` | `number` | `0` | Incrementar este número fuerza una recarga limpia de las fuentes. |
| `labels` | `input()` | `CoPlayerLabels` | `{}` | Etiquetas i18n y textos ARIA. |
| `liveOptions` | `input()` | `MediaLiveOptions \| undefined` | `undefined` | Configuración en caliente de detección LIVE/DVR y reconexión. |
| `adapters` | `input()` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores de protocolo personalizados enviados a `core.setAdapters()`. |
| `playbackRates` | `input()` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Velocidades ciclabes con el botón de ritmo. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Aplica variables CSS de color temático al elemento anfitrión. |

### Outputs

| Nombre | Tipo del Payload | Descripción |
| --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | Cada evento emitido por `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | Se emite en transiciones de estado de reproducción. |
| `modeChange` | `PlaybackMode` | Se emite cuando cambia el modo detectado (`vod` / `live` / `live-dvr`). |
| `capabilitiesChange` | `PlaybackCapabilities` | Se emite cuando cambian las capacidades reales. |
| `playbackError` | `string` | Se emite con un mensaje de error legible. |
| `protocolChange` | `string` | Se emite cuando cambia la etiqueta de protocolo (p. ej. `'MP3'`, `'HLS Live'`, `'WebRTC Audio'`). |
| `streamDropped` | `void` | Se emite cuando fallan todos los candidatos o reintentos. |
| `playingChange` | `boolean` | Emite `true` en `'playing'`, `false` en `'paused'`, `'ended'`, `'idle'` o `'error'`. |
| `previousTrack` | `void` | Se emite al pulsar pista anterior. |
| `nextTrack` | `void` | Se emite al pulsar pista siguiente (cuando está habilitado). |
| `shuffleChange` | `boolean` | Se emite al activar/desactivar aleatorio. |
| `repeatModeChange` | `CoAudioRepeatMode` | Se emite al ciclar el modo de repetición (`'off' \| 'all' \| 'one'`). |
| `trackChange` | `CoAudioPlaylistItem` | Se emite al cambiar la pista activa. |
| `playlistOrderChange` | `readonly CoAudioPlaylistItem[]` | Se emite tras agregar, eliminar o reordenar pistas. |
| `filesAdded` | `readonly File[]` | Se emite al agregar archivos locales mediante el selector integrado. |

### Slots de Proyección (`ng-content`)

| Selector | Ubicación | Notas |
| --- | --- | --- |
| `[coPlayerHeader]` | Parte superior de `.co-audio-player`, sobre `.co-audio-body` | Útil para encabezados, etiquetas o avisos. |
| `[coPlayerArtwork]` | Dentro de `.co-audio-artwork` | Solo se proyecta cuando `[hasCustomArtwork]="true"`. |
| `[coPlayerMeta]` | Dentro de `.co-audio-titles` bajo el subtítulo | Útil para fecha, bitrate o insignias. |
| `[coPlayerActions]` | Dentro de `.co-controls-secondary` entre velocidad y volumen | Útil para botones de favorito, compartir o descargar. |

### Métodos y Propiedades Públicas

| Miembro | Firma | Descripción |
| --- | --- | --- |
| `core` | `readonly MediaPlaybackCore` | Expone el motor subyacente y la señal `core.snapshot()`. |
| `getMediaElement()` | `() => HTMLAudioElement \| null` | Devuelve el elemento `<audio>` nativo. |
| `toggleLayout()` | `() => void` | Alterna `layout` entre `'card'` y `'bar'`. |
| `setLayout(next)` | `(next: CoAudioPlayerLayout) => void` | Cambia `layout` sin interrumpir la reproducción. |
| `toggleDocked()` | `() => void` | Alterna `docked` en diseño `'bar'`. |
| `setDocked(pinned)` | `(pinned: boolean) => void` | Fija (`true`) o desfija (`false`) la barra inferior. |
| `addTrack(item)` | `(item: CoAudioPlaylistItem) => void` | Agrega una pista (ignora IDs duplicados) y emite `playlistOrderChange`. |
| `addTracks(items)` | `(items: readonly CoAudioPlaylistItem[]) => void` | Agrega múltiples pistas únicas y selecciona la primera si no hay activa. |
| `removeTrack(id)` | `(id: string) => void` | Elimina una pista por ID, reasigna la activa y emite eventos. |
| `selectTrack(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | Selecciona pista activa (por defecto: `autoplay = true`, `bypassSkipGuard = false`). |
| `moveTrack(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | Mueve cualquier pista (incluso ya reproducidas) si se permite reordenar. |
| `markTrackPlayed(id, played?)` | `(id: string, played?: boolean) => void` | Marca o desmarca una pista como reproducida (por defecto `true`). |
| `clearPlayedHistory()` | `() => void` | Restablece el estado atenuado de todas las pistas. |

> [!NOTE]
> Las URLs blob creadas por el selector de archivos locales se registran internamente y se liberan automáticamente mediante `URL.revokeObjectURL()` en `DestroyRef.onDestroy()`.

### Propiedades Personalizadas CSS

| Token | Respaldo | Propósito |
| --- | --- | --- |
| `--co-player-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de tarjeta, barra y drawer. |
| `--co-player-surface` | `var(--co-surface-layer-2, #ecece9)` | Fondo de portada, píldoras, campos y fila activa. |
| `--co-player-border` | `var(--co-border-subtle, #deded9)` (`#343430` fijado) | Color de borde del reproductor, divisor y drawer. |
| `--co-player-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto principal. |
| `--co-player-text-muted` | `var(--co-text-secondary, #4a4a46)` | Subtítulo, tiempos, iconos inactivos y metadatos. |
| `--co-player-accent` | `var(--co-accent, #1652cc)` | Botón play, barras reproducidas, scrubber y estados activos. |
| `--co-player-accent-contrast` | `var(--co-accent-contrast, #f6f6f6)` | Color de icono/texto sobre `--co-player-accent`. |
| `--co-player-radius` | `var(--co-radius-md, 6px)` | Radio de borde exterior (`0` cuando está fijado). |
| `--co-player-artwork-size` | `108px` | Ancho de la portada cuadrada en diseño `card`. |
| `--co-player-artwork-bar-size` | `56px` | Tamaño de la portada cuadrada en diseño `bar`. |
| `--co-player-live-color` | `var(--co-status-live, #e11d48)` | Color de insignia LIVE y punto Go Live (definido vía `[liveColor]`). |
| `--co-player-live-bg` | `rgba(225, 29, 72, 0.14)` | Fondo LIVE (`color-mix(in srgb, <liveColor> 20%, transparent)`). |
| `--co-queue-visible-items` | `5` | Altura máxima visible de la cola (definido vía `[maxVisibleItems]`). |

---

## Ejemplos

### 1. Inicio Rápido — Tarjeta de Audio VOD con Forma de Onda Precalculada

```ts
import { Component } from '@angular/core';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import type { MediaSource } from '@co-company/angular/media';

@Component({
  selector: 'app-episode-card',
  standalone: true,
  imports: [CoAudioPlayerComponent],
  template: `
    <co-audio-player
      title="Ingeniería Semanal — Episodio 18"
      subtitle="Sistemas Distribuidos y Caché en el Borde"
      artworkUrl="https://cdn.example.com/covers/ep-18.webp"
      [source]="episode"
      [waveformBars]="peaks"
      (playingChange)="onPlaying($event)"
    />
  `,
})
export class EpisodeCardComponent {
  readonly episode: MediaSource = {
    src: 'https://cdn.example.com/audio/ep-18.mp3',
    mimeType: 'audio/mpeg',
    mode: 'vod',
  };

  readonly peaks = [
    0.22, 0.38, 0.61, 0.85, 0.74, 0.49, 0.66, 0.92, 0.71, 0.55,
    0.44, 0.68, 0.88, 0.95, 0.62, 0.47, 0.35, 0.59, 0.77, 0.64,
  ];

  onPlaying(isPlaying: boolean): void {
    console.info(`Reproducción ${isPlaying ? 'iniciada' : 'detenida'} en ${Temporal.Now.instant().toString()}`);
  }
}
```

### 2. Barra Inferior Fija Persistente con Playlist y Archivos Locales

```ts
import { Component, signal } from '@angular/core';
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';

@Component({
  selector: 'app-music-workspace',
  standalone: true,
  imports: [CoAudioPlayerComponent],
  template: `
    <co-audio-player
      [(layout)]="layout"
      [(docked)]="docked"
      [(playlist)]="tracks"
      [(activeTrackId)]="activeId"
      [(playlistOpen)]="queueOpen"
      playlistTitle="A continuación"
      [allowPlaylistAdd]="true"
      [allowPlaylistFileUpload]="true"
      [allowPlaylistReorder]="true"
      [allowPlaylistRemove]="true"
      [maxVisibleItems]="6"
      (filesAdded)="onFilesAdded($event)"
      (trackChange)="onTrackChange($event)"
    />
  `,
})
export class MusicWorkspaceComponent {
  readonly layout = signal<CoAudioPlayerLayout>('bar');
  readonly docked = signal<boolean>(true);
  readonly queueOpen = signal<boolean>(false);
  readonly activeId = signal<string | null>('trk-1');
  readonly tracks = signal<readonly CoAudioPlaylistItem[]>([
    {
      id: 'trk-1',
      title: 'Midnight Horizon',
      subtitle: 'Cobalt Quartet · 2026',
      durationLabel: '03:42',
      source: { src: 'https://cdn.example.com/music/midnight.mp3', mode: 'vod' },
    },
    {
      id: 'trk-2',
      title: 'Glass Corridor',
      subtitle: 'Cobalt Quartet · 2026',
      durationLabel: '04:18',
      source: { src: 'https://cdn.example.com/music/corridor.flac', mode: 'vod' },
    },
  ]);

  onFilesAdded(files: readonly File[]): void {
    console.info(`Se agregaron ${files.length} archivo(s) el ${Temporal.Now.plainDateISO().toString()}`);
  }

  onTrackChange(item: CoAudioPlaylistItem): void {
    console.info('Reproduciendo ahora:', item.title);
  }
}
```

### 3. Radio en Vivo con Fallback, Portada Personalizada, Etiquetas i18n y Tema `[color]`

```ts
import { Component } from '@angular/core';
import { CoAudioPlayerComponent } from '@co-company/angular/components/audio';
import { CoIcon } from '@co-company/angular/components/ui';
import {
  createHlsJsAdapter,
  type CoPlayerLabels,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-live-radio',
  standalone: true,
  imports: [CoAudioPlayerComponent, CoIcon],
  template: `
    <co-audio-player
      title="Campus FM 98.7"
      subtitle="Transmisión en Estudio"
      color="#0d9488"
      liveColor="#f43f5e"
      [hasCustomArtwork]="true"
      [sources]="radioSources"
      [adapters]="adapters"
      [showDisabledPause]="true"
      [labels]="esLabels"
    >
      <div coPlayerArtwork class="station-emblem" style="display:grid;place-items:center;width:100%;height:100%;">
        <co-icon icon="podcasts" size="2.2rem" color="var(--co-player-accent)" />
      </div>
      <span coPlayerMeta style="font-size:0.7rem;opacity:0.75;">Actualizado {{ updatedDate }}</span>
      <button coPlayerActions type="button" aria-label="Compartir señal" (click)="share()">
        <co-icon icon="share" size="1.05rem" />
      </button>
    </co-audio-player>
  `,
})
export class LiveRadioComponent {
  readonly updatedDate = Temporal.Now.plainDateISO().toString();
  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly radioSources: readonly MediaSource[] = [
    {
      src: 'https://radio.example.com/studio/whep',
      protocol: 'webrtc',
      mode: 'live',
      isLive: true,
    },
    {
      src: 'https://radio.example.com/studio/stream.m3u8',
      protocol: 'hls',
      mode: 'live',
      isLive: true,
    },
  ];

  readonly esLabels: CoPlayerLabels = {
    live: 'EN VIVO',
    reconnecting: 'RECONECTANDO',
    buffering: 'CARGANDO',
    play: 'Reproducir',
    pauseDisabled: 'Pausa deshabilitada en directo',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
  };

  share(): void {
    console.info('Compartido en', Temporal.Now.zonedDateTimeISO().toString());
  }
}
```

### 4. Cola Secuencial de Curso (Salto Bloqueado y Solo Lectura)

```html
<co-audio-player
  title="Módulos de Inducción en Audio"
  [playlist]="modules"
  [playlistReadOnly]="true"
  [allowPlaylistSkip]="false"
  [showShuffle]="false"
  [maxVisibleItems]="4"
/>
```

> [!TIP]
> **Diseño responsivo y SSR:** Las vistas `card` y `bar` sin fijar se adaptan mediante container queries (`@container co-audio-player` en `860px`, `520px` y `360px`). La barra fijada usa `@media` de ventana (`860px`, `640px`, `380px` y horizontal `max-height: 500px`). En SSR, `<audio>` se renderiza sin adjuntar `MediaPlaybackCore`, decodificar formas de onda ni usar `AudioContext` hasta estar en el navegador (`isPlatformBrowser`).
