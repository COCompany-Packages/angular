# `@co-company/angular/components/audio`

Reproductor de audio standalone inteligente para Angular con soporte nativo para **VOD**, **LIVE** y **LIVE-DVR**, forma de onda acústica interactiva (picos PCM reales decodificados en cliente para VOD, espectro WebRTC en vivo o simulación orgánica para streams), diseño intercambiable sin interrumpir el elemento `<audio>` (`card` ↔ `bar` fijable en la parte inferior) y gestión completa de listas de reproducción con reordenamiento, archivos locales y control de permisos.

```ts
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioRepeatMode,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';
```

---

## `CoAudioPlayerComponent`

- **Selector:** `co-audio-player`
- **Importación:** `@co-company/angular/components/audio`
- **Standalone:** Sí (`@Component({ standalone: true })`)

Renderiza un reproductor de audio impulsado por `MediaPlaybackCore` (`@co-company/angular/media`). En modo `card` presenta una tarjeta estructurada con portada, encabezado, forma de onda/scrubber y controles; en modo `bar` se transforma en una barra compacta de 3 zonas que puede anclarse (`docked`) en la parte inferior de la ventana sin desmontar el `<audio>` subyacente. Al pasar el cursor o enfocar la forma de onda, esta transiciona suavemente a una barra de progreso de precisión.

### Inputs y Models (`input()` / `model()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `source` | `MediaSource \| null` | `null` | Fuente única de audio a reproducir (URL, protocolo, tipo MIME, modo, etc.). |
| `sources` | `readonly MediaSource[] \| null` | `null` | Lista de fuentes con respaldo/fallback automático. Tiene prioridad sobre `source` si no hay pista activa en `playlist`. |
| `mode` | `PlaybackModeConfig` | `'auto'` | Modo de reproducción (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`, o configuración detallada). |
| `title` | `string` | `''` | Título principal mostrado en la cabecera (y usado como `aria-label` del reproductor). Si hay una pista activa en `playlist`, prevalece el título de la pista. |
| `subtitle` | `string` | `''` | Subtítulo o artista mostrado debajo del título. Si se omite, muestra el protocolo detectado. |
| `artworkUrl` | `string` | `''` | URL de la portada o logotipo cuadrado izquierdo. Si falla la carga, muestra el icono por defecto (`graphic_eq` o `radio`). |
| `artworkAlt` | `string` | `''` | Texto alternativo (`alt`) para la imagen de portada. |
| `liveColor` | `string \| null` | `null` | Color CSS personalizado para el distintivo `LIVE`, el punto del botón `Go Live` y su fondo derivado (`--co-player-live-color` / `--co-player-live-bg`). |
| `layout` *(model)* | `CoAudioPlayerLayout` (`'card' \| 'bar'`) | `'card'` | Presentación activa del reproductor. Soporta enlace bidireccional `[(layout)]`. |
| `docked` *(model)* | `boolean \| null` | `null` | Fija la barra en la parte inferior del viewport (`position: fixed`). Por defecto equivale a `true` cuando `layout === 'bar'` y `false` en `'card'`. Soporta `[(docked)]`. |
| `allowLayoutToggle` | `boolean` | `true` | Muestra el botón integrado para alternar dinámicamente entre vista `card` y `bar`. |
| `allowDockToggle` | `boolean` | `true` | Muestra el botón de fijar/desfijar (`push_pin`) cuando `layout === 'bar'`. |
| `autoplay` | `boolean` | `false` | Intenta iniciar la reproducción automáticamente al cargar la fuente. |
| `showControls` | `boolean` | `true` | Muestra u oculta la barra completa de controles primarios y secundarios. |
| `playlistMode` | `boolean` | `false` | Activa el modo cola/lista de reproducción (también se activa automáticamente si `playlist` contiene elementos). |
| `playlist` *(model)* | `readonly CoAudioPlaylistItem[]` | `[]` | Lista de pistas de audio. Soporta enlace bidireccional `[(playlist)]`. |
| `activeTrackId` *(model)* | `string \| null` | `null` | ID de la pista actualmente seleccionada en la lista. Soporta `[(activeTrackId)]`. |
| `playlistOpen` *(model)* | `boolean` | `true` | Controla si el panel inline o el drawer flotante de la playlist está abierto. Soporta `[(playlistOpen)]`. |
| `playlistReadOnly` | `boolean` | `false` | Bloquea de una sola vez agregar, reordenar y eliminar pistas de la playlist. |
| `allowPlaylistAdd` | `boolean` | `false` | Muestra el formulario integrado para añadir pistas por URL (o archivo local) a la playlist. |
| `allowPlaylistFileUpload` | `boolean` | `true` | Permite elegir archivos de audio locales (`accept="audio/*"`) cuando `allowPlaylistAdd` es `true`. |
| `allowPlaylistReorder` | `boolean` | `true` | Permite reordenar pistas mediante arrastrar y soltar (drag-and-drop) o botones subir/bajar. |
| `allowPlaylistRemove` | `boolean` | `true` | Permite eliminar pistas individuales desde la lista. |
| `allowPlaylistSkip` | `boolean` | `true` | Permite saltar a pistas futuras no reproducidas. En `false`, bloquea las pistas posteriores hasta terminar la pista actual (útil en cursos o certificaciones). |
| `playlistTitle` | `string` | `'Playlist'` | Encabezado del panel/drawer de la lista de reproducción. |
| `maxVisibleItems` | `number` | `5` | Cantidad máxima de pistas visibles en la lista antes de activar desplazamiento vertical. |
| `showShuffle` | `boolean` | `true` | Muestra el botón de reproducción aleatoria en modo VOD cuando `playlistMode` y `allowPlaylistSkip` están activos. |
| `showRepeat` | `boolean` | `true` | Muestra el botón de repetición (`off` → `all` → `one`) en modo VOD. |
| `hasPrevious` | `boolean` | `false` | Habilita el botón "Anterior" en modo pista única (fuera de playlist). |
| `hasNext` | `boolean` | `false` | Habilita el botón "Siguiente" en modo pista única (fuera de playlist). |
| `hasCustomArtwork` | `boolean` | `false` | Indica que se proyecta contenido personalizado en el slot `[coPlayerArtwork]` en lugar de `artworkUrl`. |
| `waveform` | `boolean` | `true` | Muestra la forma de onda acústica sobre la línea de tiempo (picos PCM en VOD, espectro real o pulsación orgánica en LIVE). |
| `waveformBars` | `readonly number[] \| null` | `null` | Arreglo opcional de picos normalizados (`0..1`) precalculados desde servidor/metadatos para evitar decodificación en cliente. |
| `volume` | `number` | `1` | Volumen inicial entre `0` y `1`. |
| `muted` | `boolean` | `false` | Estado inicial de silencio (`true` silenciado). |
| `controlsList` | `string \| null` | `null` | Atributo HTML `controlsList` pasado directamente al `<audio>` (por ejemplo `'nodownload'`). |
| `showDisabledPause` | `boolean` | `false` | Muestra el botón de pausa deshabilitado cuando el stream en vivo no permite pausar. |
| `reconnectKey` | `number` | `0` | Incrementar este valor fuerza una recarga/reconexión limpia de las fuentes activas. |
| `labels` | `CoPlayerLabels` | `{}` | Diccionario de etiquetas localizadas para accesibilidad, botones y estados (`play`, `pause`, `live`, `goLive`, `playlist`, etc.). |
| `liveOptions` | `MediaLiveOptions \| undefined` | `undefined` | Configuración de reconexión, tolerancia de borde en vivo (`liveEdgeToleranceSeconds`) y ventana DVR. |
| `adapters` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores de protocolo personalizados (HLS, DASH, WebRTC, etc.) pasados al núcleo `MediaPlaybackCore`. |
| `playbackRates` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Velocidades disponibles al pulsar el selector de velocidad (`1x`). |

### Outputs (`output()`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | — | Emite todos los eventos estructurados generados por `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | — | Se dispara cuando cambia el estado de reproducción (`idle`, `loading`, `buffering`, `playing`, `paused`, `reconnecting`, `ended`, `error`). |
| `modeChange` | `PlaybackMode` | — | Emite el modo efectivamente detectado (`'vod'`, `'live'`, `'live-dvr'`). |
| `capabilitiesChange` | `PlaybackCapabilities` | — | Emite las capacidades actualizadas de la fuente (si puede pausar, buscar, cambiar velocidad, ir al borde en vivo, etc.). |
| `playbackError` | `string` | — | Emite el mensaje de error cuando falla la carga o reproducción. |
| `protocolChange` | `string` | — | Emite la etiqueta del protocolo activo (por ejemplo `'HLS'`, `'Native Audio'`, `'WebRTC'`). |
| `streamDropped` | `void` | — | Notifica una caída del stream en vivo antes/durante el proceso de reconexión. |
| `playingChange` | `boolean` | — | Emite `true` al iniciar reproducción y `false` al pausar, finalizar, quedar inactivo o fallar. |
| `previousTrack` | `void` | — | Se emite al pulsar el botón de pista anterior. |
| `nextTrack` | `void` | — | Se emite al pulsar el botón de pista siguiente. |
| `shuffleChange` | `boolean` | — | Emite el nuevo estado del modo aleatorio. |
| `repeatModeChange` | `CoAudioRepeatMode` | — | Emite el modo de repetición actual (`'off'`, `'all'`, `'one'`). |
| `trackChange` | `CoAudioPlaylistItem` | — | Emite la pista seleccionada cuando cambia el elemento activo de la playlist. |
| `playlistOrderChange` | `readonly CoAudioPlaylistItem[]` | — | Emite la nueva lista cada vez que se agrega, elimina o reordena una pista. |
| `filesAdded` | `readonly File[]` | — | Emite los archivos locales seleccionados desde el botón de carga de la playlist. |

### Slots de proyección (`ng-content`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `[coPlayerHeader]` | Slot `ng-content` | Opcional | Contenido superior opcional renderizado encima del cuerpo principal del reproductor. |
| `[coPlayerArtwork]` | Slot `ng-content` | Opcional | Portada o logotipo SVG personalizado dentro del marco izquierdo (requiere `[hasCustomArtwork]="true"`). |
| `[coPlayerMeta]` | Slot `ng-content` | Opcional | Metadatos adicionales (etiquetas, fecha, categoría) debajo del título y subtítulo. |
| `[coPlayerActions]` | Slot `ng-content` | Opcional | Botones o acciones extra inyectadas en la zona de controles secundarios (entre velocidad y volumen). |

### Métodos y propiedades públicas

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `core` | `MediaPlaybackCore` | Instancia interna | Acceso directo al motor de reproducción para llamadas imperativas (`core.play()`, `core.pause()`, `core.seek(s)`, `core.goLive()`). |
| `getMediaElement()` | `() => HTMLAudioElement \| null` | — | Devuelve el elemento `<audio>` subyacente. |
| `toggleLayout()` | `() => void` | — | Alterna entre `'card'` y `'bar'` sin interrumpir la reproducción. |
| `setLayout(next)` | `(next: CoAudioPlayerLayout) => void` | — | Establece la vista `'card'` o `'bar'` programáticamente. |
| `toggleDocked()` | `() => void` | — | Alterna el anclaje inferior en vista `'bar'`. |
| `setDocked(pinned)` | `(pinned: boolean) => void` | — | Fija (`true`) o suelta (`false`) la barra en la parte inferior del viewport. |
| `addTrack(item)` | `(item: CoAudioPlaylistItem) => void` | — | Añade una pista única a la playlist (evitando IDs duplicados). |
| `addTracks(items)` | `(items: readonly CoAudioPlaylistItem[]) => void` | — | Añade múltiples pistas a la playlist. |
| `removeTrack(id)` | `(id: string) => void` | — | Elimina una pista por su ID y selecciona automáticamente la siguiente disponible si era la activa. |
| `selectTrack(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | `autoplay = true`, `bypassSkipGuard = false` | Carga una pista específica respetando `allowPlaylistSkip` salvo que `bypassSkipGuard` sea `true`. |
| `moveTrack(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | — | Reordena una pista de `fromIndex` a `toIndex` si `allowPlaylistReorder` está habilitado. |
| `markTrackPlayed(id, played?)` | `(id: string, played?: boolean) => void` | `played = true` | Marca o desmarca manualmente una pista como reproducida. |
| `clearPlayedHistory()` | `() => void` | — | Restablece el historial visual de pistas ya reproducidas. |

### Variables CSS (`--co-*`)

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `--co-player-bg` | Color CSS | `var(--co-surface-layer-1)` | Fondo principal del reproductor y del drawer de la playlist. |
| `--co-player-surface` | Color CSS | `var(--co-surface-layer-2)` | Fondo de la caja de portada, píldora de velocidad e ítems activos/hover de la cola. |
| `--co-player-border` | Color CSS | `var(--co-border-subtle)` | Borde externo del contenedor y divisores de la cola. |
| `--co-player-text` | Color CSS | `var(--co-text-primary)` | Color del texto principal (título, botones activos). |
| `--co-player-text-muted` | Color CSS | `var(--co-text-secondary)` | Color de subtítulos, marcas de tiempo y botones de transporte inactivos. |
| `--co-player-accent` | Color CSS | `var(--co-accent)` | Color del botón play, barras reproducidas de la forma de onda y progreso. |
| `--co-player-accent-contrast` | Color CSS | `var(--co-accent-contrast)` | Color del icono dentro del botón circular de reproducción. |
| `--co-player-radius` | Longitud CSS | `var(--co-radius-md)` | Radio de borde del reproductor y del drawer de cola. |
| `--co-player-artwork-size` | Longitud CSS | `108px` | Tamaño del contenedor de portada en modo `card`. |
| `--co-player-artwork-bar-size` | Longitud CSS | `56px` | Tamaño del contenedor de portada en modo `bar`. |
| `--co-player-live-color` | Color CSS | `var(--co-status-live)` | Color del indicador `LIVE` y del punto `Go Live`. |
| `--co-player-live-bg` | Color CSS | `var(--co-status-live-bg)` | Fondo suave del distintivo `LIVE`. |

---

## Tipos exportados

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `CoAudioPlayerLayout` | `'card' \| 'bar'` | — | Modos de presentación admitidos por `CoAudioPlayerComponent`. |
| `CoAudioRepeatMode` | `'off' \| 'all' \| 'one'` | — | Modos de repetición de la cola o pista activa. |
| `CoAudioPlaylistItem` | Reexportado desde `@co-company/angular/media` | — | Describe cada pista (`id`, `title`, `subtitle?`, `artworkUrl?`, `durationLabel?`, `played?`, `source: MediaSource`). |

---

## Ejemplo práctico completo

```ts
import { Component, signal } from '@angular/core';
import {
  CoAudioPlayerComponent,
  type CoAudioPlayerLayout,
  type CoAudioPlaylistItem,
} from '@co-company/angular/components/audio';
import { type CoPlayerLabels } from '@co-company/angular/media';

@Component({
  selector: 'app-podcast-studio',
  standalone: true,
  imports: [CoAudioPlayerComponent],
  template: `
    <co-audio-player
      [(layout)]="layout"
      [(docked)]="docked"
      [(playlist)]="tracks"
      [(activeTrackId)]="activeTrackId"
      [(playlistOpen)]="queueOpen"
      [allowLayoutToggle]="true"
      [allowDockToggle]="true"
      [allowPlaylistAdd]="true"
      [allowPlaylistFileUpload]="true"
      [allowPlaylistReorder]="true"
      [allowPlaylistRemove]="true"
      [allowPlaylistSkip]="true"
      [maxVisibleItems]="4"
      [waveform]="true"
      [volume]="0.85"
      liveColor="#e11d48"
      playlistTitle="Cola de episodios"
      [labels]="playerLabels"
      (trackChange)="onTrackChange($event)"
      (playbackError)="onError($event)"
    >
      <!-- Metadatos adicionales debajo del título -->
      <span coPlayerMeta style="font-size: 0.72rem; opacity: 0.75;">
        Publicado el {{ publishedDate.toString() }}
      </span>

      <!-- Acción personalizada inyectada en los controles secundarios -->
      <button
        coPlayerActions
        type="button"
        (click)="bookmarkCurrent()"
      >
        Guardar marcador
      </button>
    </co-audio-player>
  `,
})
export class PodcastStudioComponent {
  // Fecha con API TC39 Temporal (sin usar Date)
  readonly publishedDate = Temporal.PlainDate.from('2026-05-14');

  // Enlaces bidireccionales de presentación y estado de cola
  readonly layout = signal<CoAudioPlayerLayout>('card');
  readonly docked = signal<boolean | null>(false);
  readonly queueOpen = signal<boolean>(true);
  readonly activeTrackId = signal<string | null>('ep-1');

  // Lista inicial de pistas de audio
  readonly tracks = signal<readonly CoAudioPlaylistItem[]>([
    {
      id: 'ep-1',
      title: 'Episodio 01 — Arquitectura Angular 22',
      subtitle: 'C. O. Company Engineering',
      artworkUrl: '/assets/podcast-cover-1.webp',
      durationLabel: '14:20',
      source: { src: 'https://cdn.example.com/audio/ep-01.mp3', mode: 'vod' },
    },
    {
      id: 'ep-2',
      title: 'Episodio 02 — Radio técnica en vivo',
      subtitle: 'Transmisión HLS con ventana DVR',
      artworkUrl: '/assets/podcast-cover-live.webp',
      source: { src: 'https://cdn.example.com/live/radio.m3u8', mode: 'live-dvr' },
    },
  ]);

  // Etiquetas en español para botones y lectores de pantalla
  readonly playerLabels: CoPlayerLabels = {
    play: 'Reproducir',
    pause: 'Pausar',
    live: 'EN VIVO',
    liveDvr: 'EN VIVO DVR',
    goLive: 'Ir al directo',
    playlist: 'Cola de episodios',
    playlistEmpty: 'Aún no hay pistas en la cola.',
    volume: 'Volumen',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
  };

  onTrackChange(item: CoAudioPlaylistItem): void {
    console.info('Pista activa:', item.title);
  }

  onError(message: string): void {
    console.error('Error de reproducción:', message);
  }

  bookmarkCurrent(): void {
    console.info('Marcador guardado para:', this.activeTrackId());
  }
}
```
