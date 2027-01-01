> **Idioma:** [English](./video-player.md) | **Español** · [README del paquete](../../README.es.md)

# Reproductor y Playlist de Video (`@co-company/angular/components/video`)

```ts
import {
  CoVideoPlayerComponent,
  CoVideoPlaylistComponent,
  type CoVideoLivePosition,
  type CoVideoLiveConnectivityChecker,
  type CoVideoPlaylistLayout,
  type CoVideoRepeatMode,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistItemStatus,
} from '@co-company/angular/components/video';
```

`@co-company/angular/components/video` provee dos componentes standalone construidos sobre `@co-company/angular/media`:

- **`CoVideoPlayerComponent` (`<co-video-player>`)**: Reproductor de video inteligente para fuentes VOD, LIVE, LIVE-DVR y YouTube. Cuenta con una capa transparente flotante inspirada en YouTube, auto-ocultamiento de controles y cursor durante la reproducción (`2600 ms`), destellos breves centrales, atajos de teclado, subtítulos `<track>`, menú de calidad adaptativa (`CoMenu`), Picture-in-Picture, pantalla completa con áreas seguras, bloqueo con desenfoque/silencio, fallback multi-fuente y atributos de protección.
- **`CoVideoPlaylistComponent` (`<co-video-playlist>`)**: Envuelve a `CoVideoPlayerComponent` con una cola mixta VOD/LIVE/LIVE-DVR/YouTube renderizada como barra lateral (`sidebar`) o panel flotante (`overlay`). Salta automáticamente transmisiones en vivo desconectadas o finalizadas, verifica conectividad antes de repetir items LIVE en `repeat = 'all'`, permite reordenamiento por drag-and-drop y botones, carga opcional por URL o archivo local y bloqueo secuencial de salto.

### Cuándo usarlo
- Usa `CoVideoPlayerComponent` para videos independientes, transmisiones en vivo, streams con DVR, feeds DASH/DRM o videos incrustados de YouTube con privacidad mejorada (`youtube-nocookie.com`).
- Usa `CoVideoPlaylistComponent` para cursos, grillas de canales en vivo, muros de monitoreo o colas mixtas VOD + LIVE que requieran salto automático ante caídas y verificación de conectividad al repetir.

---

## Referencia de API

### Símbolos Exportados

| Símbolo | Tipo | Punto de Entrada | Descripción |
| --- | --- | --- | --- |
| `CoVideoPlayerComponent` | `class` (Componente) | `@co-company/angular/components/video` | Componente reproductor de video standalone (`co-video-player`). |
| `CoVideoPlaylistComponent` | `class` (Componente) | `@co-company/angular/components/video` | Componente reproductor + playlist de video standalone (`co-video-playlist`). |
| `CoVideoLivePosition` | `type` | `@co-company/angular/components/video` | `'top-right' \| 'top-left' \| 'bottom-controls'` |
| `CoVideoLiveConnectivityChecker` | `type` | `@co-company/angular/components/video` | `(item: CoVideoPlaylistItem) => Promise<boolean> \| boolean` |
| `CoVideoPlaylistLayout` | `type` | `@co-company/angular/components/video` | `'sidebar' \| 'overlay'` |
| `CoVideoRepeatMode` | `type` | `@co-company/angular/components/video` | `'off' \| 'all' \| 'one'` |
| `CoVideoPlaylistItem` | `interface` *(re-exportada)* | `@co-company/angular/media` | Contrato de elemento de playlist con `healthCheckUrl` opcional. |
| `CoVideoPlaylistItemStatus` | `type` *(re-exportada)* | `@co-company/angular/media` | `'idle' \| 'playing' \| 'played' \| 'live-online' \| 'live-offline' \| 'error'` |

---

### `CoVideoPlayerComponent` (`co-video-player`)

#### Metadatos

| Propiedad | Valor |
| --- | --- |
| Selector | `co-video-player` |
| Standalone | `true` |
| Change Detection | `Default` (no sobrescrito explícitamente; basado en señales con `cdr.markForCheck()` puntual en pantalla completa y activación del puntero) |
| Host Directives | `CoColorDirective` (expone entrada `[color]`) |
| Host Bindings | `[attr.title]="null"` |
| Imports Internos | `MatButtonModule`, `CoBadge`, `CoIcon`, `CoMenu` |
| Tokens DI / Providers | Ninguno (inyecta `PLATFORM_ID`, `DOCUMENT`, `DomSanitizer`, `ChangeDetectorRef`, `DestroyRef`) |
| Propiedad Pública del Motor | `readonly core: MediaPlaybackCore` |

#### Inputs

| Nombre | Tipo | Por Defecto | Descripción |
| --- | --- | --- | --- |
| `source` | `MediaSource \| null` | `null` | Fuente única (VOD, LIVE, LIVE-DVR o URL de YouTube). |
| `sources` | `readonly MediaSource[] \| null` | `null` | Lista ordenada de candidatos para fallback automático (tiene prioridad sobre `source`). |
| `mode` | `PlaybackModeConfig` | `'auto'` | Modo solicitado (`'auto'`, `'vod'`, `'live'`, `'live-dvr'`). |
| `title` | `string` | `''` | Título del video (`aria-label` y respaldo sobre `activeSource().title`). |
| `showTitle` | `boolean` | `true` | Muestra u oculta título y píldora de protocolo en la barra superior. |
| `livePosition` | `CoVideoLivePosition` | `'top-right'` | Ubicación de la insignia LIVE / LIVE DVR (`'top-right'`, `'top-left'`, `'bottom-controls'`). |
| `liveColor` | `string \| null` | `null` | Color CSS personalizado para `--co-player-live-color` y `--co-player-live-bg` derivado con `color-mix(..., 22%, transparent)`. |
| `posterUrl` | `string` | `''` | URL de imagen póster (respaldo sobre `activeSource().posterUrl`). |
| `autoplay` | `boolean` | `false` | Intenta reproducir automáticamente al cargar (reintenta silenciado por defecto si el navegador lo bloquea). |
| `showControls` | `boolean` | `true` | Muestra u oculta los controles inferiores (y el parámetro `controls` de YouTube). |
| `fullViewport` | `boolean` | `false` | Quita borde y radio ocupando `100% × 100%` del contenedor. |
| `volume` | `number` | `1` | Volumen inicial/controlado (`0..1`). |
| `muted` | `boolean` | `false` | Estado silenciado inicial/controlado. |
| `disablePictureInPicture` | `boolean` | `false` | Deshabilita Picture-in-Picture y oculta su botón. |
| `disableRemotePlayback` | `boolean` | `false` | Aplica el atributo `disableRemotePlayback` a `<video>`. |
| `controlsList` | `string \| null` | `null` | Se pasa a `<video [attr.controlsList]>`. |
| `blurred` | `boolean` | `false` | Desenfoca video/iframe (`blur(22px) brightness(0.45)`), oculta play/spinner central y silencia `<video>`. |
| `showDisabledPause` | `boolean` | `false` | Muestra un botón de pausa deshabilitado cuando un stream en vivo no permite pausar. |
| `reconnectKey` | `number` | `0` | Incrementar fuerza la recarga de fuentes. |
| `labels` | `CoPlayerLabels` | `{}` | Etiquetas i18n y textos ARIA. |
| `liveOptions` | `MediaLiveOptions \| undefined` | `undefined` | Configuración LIVE/DVR y reconexión. |
| `adapters` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores personalizados enviados a `core.setAdapters()`. |
| `playbackRates` | `readonly number[]` | `[0.75, 1, 1.25, 1.5, 2]` | Velocidades ciclables desde la píldora de ritmo. |
| `showPlaylistControls` | `boolean` | `false` | Muestra aleatorio, anterior, siguiente y repetir en los controles inferiores. |
| `showShuffleControl` | `boolean` | `true` | Muestra u oculta aleatorio cuando `showPlaylistControls` es `true`. |
| `shuffleActive` | `boolean` | `false` | Estado visual activo del botón aleatorio. |
| `shuffleDisabled` | `boolean` | `false` | Deshabilita el botón aleatorio. |
| `previousDisabled` | `boolean` | `true` | Deshabilita el botón anterior. |
| `nextDisabled` | `boolean` | `true` | Deshabilita el botón siguiente. |
| `repeatMode` | `'off' \| 'all' \| 'one'` | `'off'` | Estado visual de repetición (`repeat` vs `repeat_one`). |
| `showQueueToggle` | `boolean` | `false` | Muestra el botón para mostrar/ocultar la cola. |
| `queueOpen` | `boolean` | `false` | Estado activo del botón de cola. |
| `color` | `string \| null` *(hostDirective)* | `null` | Aplica variables de color mediante `CoColorDirective`. |

#### Outputs

| Nombre | Tipo del Payload | Descripción |
| --- | --- | --- |
| `mediaEvent` | `MediaPlaybackEvent` | Cada evento crudo emitido por `MediaPlaybackCore`. |
| `stateChange` | `PlaybackState` | Cambios de estado del ciclo de vida. |
| `modeChange` | `PlaybackMode` | Cambios de modo detectado (también se emite para YouTube: `'live'` o `'vod'`). |
| `capabilitiesChange` | `PlaybackCapabilities` | Cambios en capacidades reales. |
| `playbackError` | `string` | Mensaje de error accionable. |
| `protocolChange` | `string` | Actualización de etiqueta de protocolo (emite `'YouTube'` para URLs de YouTube). |
| `streamDropped` | `void` | Fallaron todos los candidatos o reintentos. |
| `autoMuted` | `void` | El navegador bloqueó autoplay con sonido y se reintentó silenciado. |
| `playingChange` | `boolean` | `true` en `'playing'`, `false` en `'paused'`, `'ended'`, `'idle'`, `'error'`. |
| `shuffleToggle` | `void` | Clic en aleatorio. |
| `previousClick` | `void` | Clic en anterior. |
| `nextClick` | `void` | Clic en siguiente. |
| `repeatCycle` | `void` | Clic en repetir. |
| `queueToggle` | `void` | Clic en alternar cola. |

#### Slots de Proyección (`ng-content`)

| Selector | Ubicación | Notas |
| --- | --- | --- |
| `[coPlayerOverlay]` | Dentro de `.co-video-stage` sobre la capa de interacción | Marcas de agua, banners o anotaciones. |
| `[coVideoQueueOverlay]` | Dentro de `.co-video-stage` bajo los controles | Usado por `CoVideoPlaylistComponent` en modo `'overlay'`. |
| `[coPlayerActions]` | Grupo derecho de la barra inferior (entre calidad y PiP) | Botones de acción personalizados. |

#### Métodos y Propiedades Públicas

| Miembro | Firma | Descripción |
| --- | --- | --- |
| `core` | `readonly MediaPlaybackCore` | Motor subyacente y señal `core.snapshot()`. |
| `getMediaElement()` | `() => HTMLVideoElement \| null` | Expone el elemento `<video>` subyacente. |

#### Atajos de Teclado (fuera de YouTube, ignora foco en `INPUT`/`TEXTAREA`)

| Tecla | Acción |
| --- | --- |
| `Space` / `k` | Reproducir / pausar (con destello central) |
| `m` | Alternar silencio |
| `f` | Alternar pantalla completa (si `capabilities.hasFullscreen`) |
| `ArrowLeft` / `j` | Retroceder `-5s` / `-10s` (si `capabilities.canSeek`) |
| `ArrowRight` / `l` | Avanzar `+5s` / `+10s` (si `capabilities.canSeek`) |
| `ArrowUp` / `ArrowDown` | Volumen `+0.1` / `-0.1` |

#### Manejo de YouTube

Cuando `parseYouTubeUrl(activeSource().src)` coincide, `CoVideoPlayerComponent` desacopla `MediaPlaybackCore`, oculta `<video>` y renderiza un `<iframe>` con privacidad mejorada (`youtube-nocookie.com`) mediante `buildYouTubeEmbedUrl()` con `allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"` y `referrerpolicy="strict-origin-when-cross-origin"`. Las capas y controles propios se ocultan para dejar despejada la interfaz nativa de YouTube.

---

### `CoVideoPlaylistComponent` (`co-video-playlist`)

#### Metadatos

| Propiedad | Valor |
| --- | --- |
| Selector | `co-video-playlist` |
| Standalone | `true` |
| Change Detection | `Default` (no sobrescrito explícitamente; basado en señales) |
| Host Directives | `CoColorDirective` (expone entrada `[color]`) |
| Host Bindings | `[attr.title]="null"` |
| Imports Internos | `MatButtonModule`, `NgTemplateOutlet`, `CoBadge`, `CoIcon`, `CoVideoPlayerComponent` |
| Proyección (`ng-content`) | Ninguna |
| Tokens DI / Providers | Ninguno (inyecta `PLATFORM_ID`, `DestroyRef`) |

#### Inputs y Models

| Nombre | Enlace | Tipo | Por Defecto | Descripción |
| --- | --- | --- | --- | --- |
| `title` | `input()` | `string` | `'Video Playlist'` | Título de la cola y respaldo para el reproductor. |
| `showTitle` | `input()` | `boolean` | `true` | Reenviado a `<co-video-player>`. |
| `livePosition` | `input()` | `CoVideoLivePosition` | `'top-right'` | Reenviado a `<co-video-player>`. |
| `liveColor` | `input()` | `string \| null` | `null` | Color LIVE personalizado (`color-mix(..., 20%, transparent)` de fondo). |
| `items` | `model()` | `readonly CoVideoPlaylistItem[]` | `[]` | Lista mixta bidireccional de VOD, LIVE, LIVE-DVR y YouTube. |
| `activeItemId` | `model()` | `string \| null` | `null` | ID bidireccional del video activo. |
| `repeatMode` | `model()` | `CoVideoRepeatMode` | `'off'` | `'off' \| 'all' \| 'one'`. |
| `shuffleActive` | `model()` | `boolean` | `false` | Estado aleatorio bidireccional. |
| `queueLayout` | `model()` | `CoVideoPlaylistLayout` | `'sidebar'` | `'sidebar'` lateral o `'overlay'` flotante dentro del video. |
| `queueOpen` | `model()` | `boolean` | `true` | Visibilidad del panel de cola. |
| `autoplay` | `input()` | `boolean` | `false` | Inicia la reproducción automáticamente. |
| `showControls` | `input()` | `boolean` | `true` | Reenviado al reproductor interno. |
| `readOnly` | `input()` | `boolean` | `false` | Bloquea agregar, reordenar y eliminar videos. |
| `allowAdd` | `input()` | `boolean` | `false` | Muestra el formulario para agregar URLs (con selector Auto/VOD/LIVE/LIVE DVR). |
| `allowFileUpload` | `input()` | `boolean` | `true` | Muestra selector de archivos locales (`accept="video/*,.mkv"`) cuando `allowAdd` está activo. |
| `allowReorder` | `input()` | `boolean` | `true` | Habilita drag-and-drop y botones subir/bajar (incluye vistos/offline). |
| `allowRemove` | `input()` | `boolean` | `true` | Habilita eliminar videos. |
| `allowSkip` | `input()` | `boolean` | `true` | Si es `false`, bloquea videos futuros no vistos hasta completar los anteriores. |
| `maxVisibleItems` | `input()` | `number` | `5` | Máximo de filas visibles antes del scroll (`--co-vpl-visible-items`). |
| `volume` | `input()` | `number` | `1` | Reenviado al reproductor interno. |
| `muted` | `input()` | `boolean` | `false` | Reenviado al reproductor interno. |
| `posterUrl` | `input()` | `string` | `''` | Reenviado al reproductor interno. |
| `disablePictureInPicture` | `input()` | `boolean` | `false` | Reenviado al reproductor interno. |
| `disableRemotePlayback` | `input()` | `boolean` | `false` | Reenviado al reproductor interno. |
| `controlsList` | `input()` | `string \| null` | `null` | Reenviado al reproductor interno. |
| `blurred` | `input()` | `boolean` | `false` | Reenviado al reproductor interno. |
| `showDisabledPause` | `input()` | `boolean` | `false` | Reenviado al reproductor interno. |
| `playbackRates` | `input()` | `readonly number[]` | `[0.5, 0.75, 1, 1.25, 1.5, 2]` | Reenviado al reproductor interno. |
| `labels` | `input()` | `CoPlayerLabels` | `{}` | Etiquetas i18n. |
| `liveOptions` | `input()` | `MediaLiveOptions \| undefined` | `undefined` | Se fusiona sobre valores de failover rápido (`maxReconnectAttempts: 1, reconnectBaseDelayMs: 800`). |
| `adapters` | `input()` | `readonly MediaProtocolAdapter[] \| undefined` | `undefined` | Adaptadores de protocolo personalizados. |
| `liveConnectivityCheck` | `input()` | `CoVideoLiveConnectivityChecker \| null` | `null` | Verificación personalizada antes de re-incluir items LIVE en ciclos `repeat = 'all'`. Por defecto hace `HEAD` (timeout `2500 ms`) contra `healthCheckUrl \|\| source.src` (los LIVE de YouTube omiten `HEAD` CORS). |
| `color` | `string \| null` *(hostDirective)* | `null` | Aplica variables de color mediante `CoColorDirective`. |

#### Outputs

| Nombre | Tipo del Payload | Descripción |
| --- | --- | --- |
| `itemChange` | `CoVideoPlaylistItem` | Se emite al cambiar el video activo. |
| `orderChange` | `readonly CoVideoPlaylistItem[]` | Se emite tras agregar, eliminar o reordenar elementos. |
| `filesAdded` | `readonly File[]` | Se emite al seleccionar archivos locales. |
| `liveSkipped` | `{ readonly item: CoVideoPlaylistItem; readonly reason: string }` | Se emite cuando un LIVE finaliza/cae (`'ended'`, `'connection-lost'` o error) o falla la verificación de repetición (`'offline-during-repeat'`). |

#### Métodos Públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `toggleQueue()` | `() => void` | Alterna `queueOpen`. |
| `addItem(item)` | `(item: CoVideoPlaylistItem) => void` | Agrega un elemento único. |
| `addItems(newItems)` | `(newItems: readonly CoVideoPlaylistItem[]) => void` | Agrega múltiples elementos únicos. |
| `removeItem(id)` | `(id: string) => void` | Elimina un elemento por ID y selecciona un vecino si estaba activo. |
| `selectItem(id, autoplay?, bypassSkipGuard?)` | `(id: string, autoplay?: boolean, bypassSkipGuard?: boolean) => void` | Selecciona elemento (por defecto: `autoplay = true`, `bypassSkipGuard = false`). |
| `moveItem(fromIndex, toIndex)` | `(fromIndex: number, toIndex: number) => void` | Reordena un elemento si se permite reordenar. |
| `toggleShuffle()` | `() => void` | Alterna `shuffleActive`. |
| `cycleRepeatMode()` | `() => void` | Cicla `repeatMode` (`off` → `all` → `one`). |
| `previous()` | `() => void` | Pasa al video anterior (salta al final si `repeatMode === 'all'`). |
| `next(userTriggered?)` | `(userTriggered?: boolean) => Promise<void>` | Avanza al siguiente video reproducible, saltando LIVE fuera de línea. |
| `retryLiveItem(id)` | `(id: string) => Promise<boolean>` | Re-evalúa conectividad de un LIVE offline y actualiza estado/aviso. |
| `checkLiveConnectivity(item)` | `(item: CoVideoPlaylistItem) => Promise<boolean>` | Comprueba disponibilidad de un LIVE mediante `liveConnectivityCheck` o `HEAD`. |

---

### Propiedades Personalizadas CSS

| Token | Componente(s) | Respaldo | Propósito |
| --- | --- | --- | --- |
| `--co-player-video-bg` | `CoVideoPlayerComponent` | `#1d1d1b` | Fondo del escenario de video. |
| `--co-player-bg` | `CoVideoPlaylistComponent` | `var(--co-surface-layer-1, #ffffff)` | Fondo del panel lateral (`rgba(24, 24, 23, 0.94)` en overlay). |
| `--co-player-surface` | `CoVideoPlaylistComponent` | `var(--co-surface-layer-2, #ecece9)` | Fondo de entradas, contador y fila activa/hover. |
| `--co-player-border` | Ambos | `var(--co-border-subtle, #343430)` / `#deded9` | Borde exterior y divisores. |
| `--co-player-text` | `CoVideoPlaylistComponent` | `var(--co-text-primary, #1d1d1b)` | Color de texto principal. |
| `--co-player-text-muted` | `CoVideoPlaylistComponent` | `var(--co-text-secondary, #4a4a46)` | Iconos secundarios, índices, duraciones y avisos. |
| `--co-player-accent` | Ambos | `var(--co-accent, #1652cc)` / `#5b93ff` | Anillo de foco, spinner, barras de progreso/volumen, fila activa y botones. |
| `--co-player-accent-contrast` | `CoVideoPlaylistComponent` | `var(--co-accent-contrast, #f6f6f6)` | Texto del botón principal Agregar. |
| `--co-player-radius` | Ambos | `var(--co-radius-md, 6px)` | Radio exterior (`0` en pantalla completa/`fullViewport`). |
| `--co-player-live-color` | Ambos | `#fb7185` (video) / `#e11d48` (hover Go Live) | Color de insignia LIVE y punto Go Live (definido vía `[liveColor]`). |
| `--co-player-live-bg` | Ambos | `rgba(251, 113, 133, 0.2)` / `rgba(225, 29, 72, 0.24)` | Fondo LIVE (derivado de `[liveColor]`). |
| `--co-vpl-visible-items` | `CoVideoPlaylistComponent` | `5` | Altura máxima visible de la cola (definido vía `[maxVisibleItems]`). |

---

## Ejemplos

### 1. Inicio Rápido — Video VOD con Subtítulos y Protección

```ts
import { Component } from '@angular/core';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import type { MediaSource } from '@co-company/angular/media';

@Component({
  selector: 'app-training-video',
  standalone: true,
  imports: [CoVideoPlayerComponent],
  template: `
    <co-video-player
      title="Inducción de Seguridad 2026"
      posterUrl="https://cdn.example.com/posters/safety.webp"
      [source]="videoSource"
      [disablePictureInPicture]="false"
      [disableRemotePlayback]="true"
      controlsList="nodownload"
      (playbackError)="onError($event)"
    />
  `,
})
export class TrainingVideoComponent {
  readonly videoSource: MediaSource = {
    src: 'https://cdn.example.com/videos/safety-2026.mp4',
    mimeType: 'video/mp4',
    mode: 'vod',
    subtitles: [
      {
        id: 'en',
        label: 'English',
        language: 'en',
        src: 'https://cdn.example.com/subs/safety-en.vtt',
        default: true,
      },
      {
        id: 'es',
        label: 'Español',
        language: 'es',
        src: 'https://cdn.example.com/subs/safety-es.vtt',
      },
    ],
  };

  onError(message: string): void {
    console.error(`[${Temporal.Now.instant().toString()}] Error de video:`, message);
  }
}
```

### 2. Transmisión en Vivo con HLS DVR, Fallback, Posición de Insignia y Tema `[color]`

```ts
import { Component } from '@angular/core';
import { CoVideoPlayerComponent } from '@co-company/angular/components/video';
import {
  createHlsJsAdapter,
  type MediaSource,
} from '@co-company/angular/media';

@Component({
  selector: 'app-keynote-stage',
  standalone: true,
  imports: [CoVideoPlayerComponent],
  template: `
    <co-video-player
      title="Keynote Global de Producto"
      livePosition="top-left"
      color="#7c3aed"
      liveColor="#f97316"
      [sources]="streamCandidates"
      [adapters]="adapters"
      [autoplay]="true"
      [showDisabledPause]="true"
      (autoMuted)="notifyAutoMuted()"
      (protocolChange)="activeProtocol = $event"
    >
      <span
        coPlayerOverlay
        style="position:absolute;right:1rem;top:1rem;font-size:0.72rem;opacity:0.7;pointer-events:none;"
      >
        {{ broadcastDate }}
      </span>
    </co-video-player>
  `,
})
export class KeynoteStageComponent {
  readonly broadcastDate = Temporal.Now.plainDateISO().toString();
  activeProtocol = '';

  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly streamCandidates: readonly MediaSource[] = [
    {
      src: 'https://live.example.com/keynote/whep',
      protocol: 'webrtc',
      mode: 'live',
      isLive: true,
    },
    {
      src: 'https://cdn.example.com/keynote/master.m3u8',
      protocol: 'hls',
      mode: 'auto',
      isLive: true,
      dvrWindowSeconds: 3600,
    },
  ];

  notifyAutoMuted(): void {
    console.info('Autoplay iniciado silenciado por política del navegador.');
  }
}
```

### 3. Playlist Mixta VOD + LIVE + YouTube con Verificador de Conectividad Personalizado

```ts
import { Component, signal } from '@angular/core';
import {
  CoVideoPlaylistComponent,
  type CoVideoLiveConnectivityChecker,
  type CoVideoPlaylistItem,
  type CoVideoPlaylistLayout,
  type CoVideoRepeatMode,
} from '@co-company/angular/components/video';
import { createHlsJsAdapter } from '@co-company/angular/media';

@Component({
  selector: 'app-channel-hub',
  standalone: true,
  imports: [CoVideoPlaylistComponent],
  template: `
    <co-video-playlist
      title="Programación del Estudio"
      color="#2563eb"
      [(items)]="lineup"
      [(activeItemId)]="activeId"
      [(repeatMode)]="repeatMode"
      [(queueLayout)]="layout"
      [(queueOpen)]="queueOpen"
      [allowAdd]="true"
      [allowFileUpload]="true"
      [allowReorder]="true"
      [allowRemove]="true"
      [adapters]="adapters"
      [liveConnectivityCheck]="checkLiveStatus"
      (liveSkipped)="onLiveSkipped($event)"
    />
  `,
})
export class ChannelHubComponent {
  readonly activeId = signal<string | null>('ch-1');
  readonly repeatMode = signal<CoVideoRepeatMode>('all');
  readonly layout = signal<CoVideoPlaylistLayout>('sidebar');
  readonly queueOpen = signal<boolean>(true);
  readonly adapters = [createHlsJsAdapter({ loader: () => import('hls.js') })];

  readonly lineup = signal<readonly CoVideoPlaylistItem[]>([
    {
      id: 'ch-1',
      title: 'Apertura Keynote (VOD)',
      durationLabel: '18:45',
      source: { src: 'https://cdn.example.com/vod/keynote.mp4', mode: 'vod' },
    },
    {
      id: 'ch-2',
      title: 'Escenario A en Vivo',
      healthCheckUrl: 'https://api.example.com/streams/stage-a/health',
      source: {
        src: 'https://cdn.example.com/live/stage-a.m3u8',
        protocol: 'hls',
        mode: 'live-dvr',
        isLive: true,
        dvrWindowSeconds: 1800,
      },
    },
    {
      id: 'ch-3',
      title: 'Resumen Destacado (YouTube)',
      source: { src: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
    },
  ]);

  readonly checkLiveStatus: CoVideoLiveConnectivityChecker = async (item) => {
    const endpoint = item.healthCheckUrl;
    if (!endpoint) return true;
    const res = await fetch(endpoint, { cache: 'no-store' });
    if (!res.ok) return false;
    const payload = (await res.json()) as { online?: boolean };
    return Boolean(payload.online);
  };

  onLiveSkipped(ev: { readonly item: CoVideoPlaylistItem; readonly reason: string }): void {
    console.warn(`[${Temporal.Now.instant().toString()}] Omitido "${ev.item.title}": ${ev.reason}`);
  }
}
```

### 4. Vista Previa Desenfocada y Cola Secuencial Bloqueada

```html
<!-- Vista previa desenfocada/silenciada cuando el usuario no tiene acceso -->
<co-video-player
  title="Grabación del Taller Premium"
  [source]="workshopSource"
  [blurred]="!hasAccess()"
  [showTitle]="hasAccess()"
/>

<!-- Playlist de solo lectura que obliga a completar en orden -->
<co-video-playlist
  title="Serie de Cumplimiento"
  queueLayout="overlay"
  [items]="complianceVideos"
  [readOnly]="true"
  [allowSkip]="false"
  [maxVisibleItems]="4"
/>
```

> [!TIP]
> **Notas responsivas y SSR:** `CoVideoPlayerComponent` se adapta mediante `@container co-video-player` (`520px`, `460px`, `380px`) y `@media (max-height: 520px)` en móviles apaisados. `CoVideoPlaylistComponent` apila la lista debajo del reproductor en `@container co-vpl (max-width: 820px)`. Ambos protegen `document`, `fullscreenElement`, `pictureInPictureEnabled`, `fetch` y el enlace de `MediaPlaybackCore` con `isPlatformBrowser(inject(PLATFORM_ID))`.
