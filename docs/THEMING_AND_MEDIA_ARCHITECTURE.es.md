# Arquitectura de Theming, HMR y Reproductores Inteligentes — `@co-company/angular`

> **Idioma:** [English](./THEMING_AND_MEDIA_ARCHITECTURE.md) | **Español**

---

## 1. Estilos y Theming en tiempo real (Desarrollo + Producción)

### Regla arquitectónica
- **Procesamiento en compilación:** los archivos `.css` y `.scss` se compilan únicamente durante el build de Angular / Sass. La librería nunca lee archivos CSS o SCSS en tiempo de ejecución.
- **Personalización en ejecución:** cada propiedad visual de `@co-company/angular` consume **CSS Custom Properties** (`--co-*` y `--co-player-*`) con valores de respaldo seguros.

### Proyectos consumidores (CSS y SCSS)
- **Proyectos con CSS** importan `@co-company/angular/styles/tokens.css` una vez en `angular.json` o `styles.css`, y sobrescriben cualquier variable en `:root`, `[data-theme="dark"]` o un selector contenedor.
- **Proyectos con SCSS** usan `@use '@co-company/angular/styles/theming' as co;` con `@include co.theme(...)`, `@include co.adaptive-theme(...)` o `@include co.dark-theme(...)`.
- Gracias a **HMR** en Angular Dev Server (`@angular/build:dev-server`), editar `styles.css` o `styles.scss` en la aplicación consumidora refleja los cambios visuales inmediatamente **sin reconstruir `@co-company/angular`**.
- En **producción**, modificar variables CSS en tiempo de ejecución (tema claro/oscuro, branding por tenant) surte efecto inmediato sin recompilar la librería.

### Flujo de desarrollo de la librería (App `showcase`)
- `packages/angular/showcase` es una aplicación Angular standalone ligera configurada con `@angular/build:application` + `@angular/build:dev-server` (`hmr: true`).
- `showcase/tsconfig.app.json` mapea `@co-company/angular/*` directamente a las fuentes de cada punto de entrada secundario, permitiendo ver cambios de componentes y estilos al instante con HMR.
- Para validar la salida APF compilada junto a una aplicación externa en paralelo, ejecuta `npm run watch` (`ng-packagr --watch`) en `packages/angular`.

---

## 2. Arquitectura de Reproductores Inteligentes de Audio y Vídeo

Tanto `CoAudioPlayerComponent` (`@co-company/angular/components/audio`) como `CoVideoPlayerComponent` (`@co-company/angular/components/video`) comparten **`MediaPlaybackCore`** (`@co-company/angular/media`), separando estrictamente tres conceptos ortogonales:

```text
PlaybackModeConfig ('auto' | 'vod' | 'live' | 'live-dvr')
        │  Detección multi-señal (hints de fuente, metadata del manifiesto/adaptador, duración, rango seekable)
        ▼
  PlaybackMode ('vod' | 'live' | 'live-dvr')
        │  Tipo de contenido multimedia
        ▼
  PlaybackState ('idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error' | 'reconnecting')
        │  Estado real actual (impulsado por eventos del elemento multimedia y adaptador)
        ▼
  PlaybackCapabilities (canPlay, canPause, canStop, canSeek, canGoLive, canChangePlaybackRate,
                        hasTimeline, hasDuration, hasDvrWindow, hasVolumeControl,
                        hasFullscreen, hasSubtitles, hasQualitySelection)
        │  Operaciones realmente soportadas por la fuente (actualización dinámica)
        ▼
  Controles adaptativos (nunca muestra botones, duraciones ni seek bars ficticios)
```

### Matriz de comportamiento por modalidad

| Modalidad | Timeline | Duración | Pausa / Seek | Volver al directo | Velocidad |
| --- | --- | --- | --- | --- | --- |
| **VOD** | Visible | Finita (`Temporal.Duration`) | Permitidos | Oculto | Permitida |
| **LIVE** (sin DVR) | Oculta | Oculta (nunca ficticia) | Solo si la fuente lo soporta (`canPause=false` oculta Pausa) | Oculto | Oculta |
| **LIVE-DVR** | Visible (ventana DVR) | Oculta (muestra borde `LIVE` y desfase `-MM:SS`) | Permitidos dentro de la ventana DVR | Visible cuando hay retraso respecto al directo | Oculta |

### Adaptadores de protocolos desacoplados
- Adaptadores nativos sin dependencias: `NativeHtml5Adapter` (MP4, WebM, MP3, AAC, WAV, HLS nativo en Safari, Icecast) y `WebRtcWhepAdapter` (WebRTC WHEP de baja latencia para audio y vídeo en directo).
- Adaptadores opcionales: `createHlsJsAdapter()` (`hls.js`) y `createShakaAdapter()` (`shaka-player` para MPEG-DASH / Multi-DRM). Carga perezosa y opcional.
- Todos los eventos emitidos (`play`, `pause`, `ended`, `timeupdate`, `durationchange`, `buffering`, `error`, `sourcechange`, `modechange`, `capabilitieschange`, `liveedge`, `reconnecting`, `reconnected`) llevan timestamp `Temporal.Instant` y todas las duraciones/desfases usan `Temporal.Duration`.
