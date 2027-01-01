> **Idioma:** [English](./tokens-and-providers.md) | **Español** · [README del paquete](../../README.es.md)

# Tokens, Proveedores, Utilidades de Color y Tipos Compartidos

Punto de entrada raíz de `@co-company/angular` que contiene los tokens de inyección de dependencias (DI), el helper `provideCoAngular()`, utilidades de color por componente seguras para SSR y todas las interfaces y tipos unión compartidos en la librería.

## Importación

```ts
import {
  // Helper de proveedores, presets y tokens DI
  provideCoAngular,
  CO_LABELS_EN,
  CO_LABELS_ES,
  CO_THEME_CONFIG,
  CO_SEO_CONFIG,
  CO_FORM_ERROR_MESSAGES,
  CO_TABLE_PREFERENCES,
  CO_CLIPBOARD_NOTIFIER,
  CO_IMAGE_CONFIG,
  CO_TOAST_CONFIG,
  CO_LOCALE_CONFIG,
  CO_LABELS_CONFIG,
  CO_BRAND_CONFIG,
  CO_ICON_CONFIG,
  CO_TABLE_CONFIG,
  CO_UPLOAD_CONFIG,
  CO_CHARTS_CONFIG,
  CO_COLOR_PICKER_CONFIG,
  CO_MEDIA_CONFIG,
  // Utilidades de color
  CO_MANAGED_COLOR_VARS,
  isValidCssColor,
  normalizeCssColor,
  computeContrastColor,
  buildComponentColorVars,
  applyColorVarsToElement,
  propagateColorToOverlay,
  // Interfaces de configuración de tokens/proveedores
  type CoAngularProviderOptions,
  type CoThemeConfig,
  type CoSeoConfig,
  type CoTablePreferencesAdapter,
  type CoClipboardNotifier,
  type CoImageConfig,
  type CoLocaleConfig,
  type CoLabelsConfig,
  type CoBrandConfig,
  type CoIconConfig,
  type CoTableConfig,
  type CoUploadConfig,
  type CoChartsConfig,
  type CoColorPickerConfig,
  type CoMediaConfig,
  // Tipos e interfaces compartidos (UI, SEO, Toast, Modales, Formularios, Tablas, App Shell)
  type IconFontSet,
  type MaterialIcon,
  type BadgeVariant,
  type StatePanelMode,
  type CoBrandLogoVariant,
  type ThemePreference,
  type ThemeTransitionOrigin,
  type BreadcrumbItem,
  type SeoMetadata,
  type ToastVariant,
  type ToastAppearance,
  type ToastPosition,
  type CoToastConfig,
  type ToastAction,
  type SimpleToastData,
  type DetailedToastData,
  type ToastServiceDetail,
  type UploadableFileType,
  type UploadFileModalData,
  type ConfirmModalData,
  type DocumentViewerModalData,
  type HTMLInputTypeAttributeText,
  type ErrorMessagesFunction,
  type ErrorMessages,
  type SelectOptionsData,
  type TemporalRangeValue,
  type DateRangeText,
  type PickerTypes,
  type ColumnTableCell,
  type ComponentTable,
  type ColumnTableComponent,
  type ColumnTable,
  type ActionTable,
  type ServerSideConfig,
  type TableConfig,
  type AppShellNavItem,
} from '@co-company/angular';
```

> **Nota de tree-shaking:** Importa componentes, formularios, reproductores multimedia, servicios, directivas, pipes, guards e interceptores desde sus puntos de entrada secundarios dedicados (por ejemplo `@co-company/angular/services`, `@co-company/angular/directives`).

## Descripción General y Cuándo Usarlo

Usa `@co-company/angular` cuando necesites:

- **Configurar el comportamiento global de la librería en el arranque** mediante `provideCoAngular(...)` o sobrescribiendo tokens `InjectionToken` individuales (persistencia de tema, valores SEO por defecto, mensajes globales de validación, almacenamiento del tamaño de página de tablas y notificaciones de portapapeles).
- **Validar, normalizar y aplicar colores de acento por componente** (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) de forma segura en SSR, incluyendo cálculo de contraste accesible y propagación a overlays CDK.
- **Compartir contratos estrictamente tipados** entre componentes, servicios, formularios (nativos con TC39 `Temporal`), tablas de datos, modales, toasts y navegación del app shell.

Al contener únicamente tokens, funciones puras y tipos, este punto de entrada no asume acceso al DOM al importarse y es compatible con Angular SSR y modo zoneless.

---

## Referencia de API

### Tokens DI (`const`)

| Token | Tipo | Predeterminado / Opcional | Propósito |
| --- | --- | --- | --- |
| `CO_THEME_CONFIG` | `InjectionToken<CoThemeConfig>` | Opcional (sin factory) | Configura la clave de almacenamiento, clases CSS de transición y preferencia por defecto de `CoThemeService`. |
| `CO_SEO_CONFIG` | `InjectionToken<CoSeoConfig>` | Opcional (sin factory) | Configura el nombre de la app, URL pública base para enlaces canónicos y el `id` del script JSON-LD en `CoSeoService`. |
| `CO_FORM_ERROR_MESSAGES` | `InjectionToken<ErrorMessages>` | Opcional (sin factory) | Sobrescribe o amplía globalmente los mensajes de error de validación en controles basados en `CoFormControlBase` y `CoBooleanControlBase`. |
| `CO_TABLE_PREFERENCES` | `InjectionToken<CoTablePreferencesAdapter>` | Opcional (sin factory) | Persiste y recupera la preferencia de tamaño de página en tablas mediante un adaptador propio. |
| `CO_CLIPBOARD_NOTIFIER` | `InjectionToken<CoClipboardNotifier>` | Opcional (sin factory) | Recibe notificaciones `'success'` o `'error'` desde `CoClipboardService.copy()`. |
| `CO_IMAGE_CONFIG` | `InjectionToken<CoImageConfig>` | Opcional (sin factory) | Configura valores globales para `CoImage` (`fallbackSrc`, `fallbackText`, `aspectRatio`, `objectFit`, `optimized`, `loading`, `timeoutMs`, `protected`, `downloadAriaLabel`). Los inputs locales siempre tienen prioridad. |
| `CO_TOAST_CONFIG` | `InjectionToken<CoToastConfig>` | Opcional (sin factory) | Configura apariencia, posición, duración y etiquetas de toasts (compartido con `provideCoToast()`). |
| `CO_LOCALE_CONFIG` | `InjectionToken<CoLocaleConfig>` | Opcional (sin factory) | Configura `locale`, `timeZone` y `bytesDecimals` por defecto para los pipes `coDateTime` y `coBytes`. |
| `CO_LABELS_CONFIG` | `InjectionToken<CoLabelsConfig>` | Opcional (sin factory) | Centraliza etiquetas UI/i18n en todos los componentes. Presets listos: `CO_LABELS_EN` y `CO_LABELS_ES`. |
| `CO_BRAND_CONFIG` | `InjectionToken<CoBrandConfig>` | Opcional (sin factory) | Configura `brandName`, `logoUrl`, `isotypeUrl`, `logoAlt`, `prefix` y `description` por defecto para `CoBrandBadge`. |
| `CO_ICON_CONFIG` | `InjectionToken<CoIconConfig>` | Opcional (sin factory) | Configura `fontSet` y `defaultSize` por defecto para `CoIcon`. |
| `CO_TABLE_CONFIG` | `InjectionToken<CoTableConfig>` | Opcional (sin factory) | Configura `defaultPageSize`, `pageSizeOptions`, `messageNoData`, `actionsAriaLabel`, `filterStorage` y `filterColumns` para `CoTable` y `CoTableFilter`. |
| `CO_UPLOAD_CONFIG` | `InjectionToken<CoUploadConfig>` | Opcional (sin factory) | Configura `maxSizeMb`, `allowPreview` y `maxFiles` por defecto para `CoUploadFile` y `CoUploadFileModal`. |
| `CO_CHARTS_CONFIG` | `InjectionToken<CoChartsConfig>` | Opcional (sin factory) | Configura `colors`, `legend`, `tooltip`, `maxPoints`, `loadingMessage` y `emptyMessage` para todos los gráficos `co-*`. |
| `CO_COLOR_PICKER_CONFIG` | `InjectionToken<CoColorPickerConfig>` | Opcional (sin factory) | Configura `presets`, `variant`, `showHex`, `showPresets` y `showEyedropper` para `CoColorPicker`. |
| `CO_MEDIA_CONFIG` | `InjectionToken<CoMediaConfig>` | Opcional (sin factory) | Configura `adapters`, `labels`, `playbackRates`, `liveOptions`, `livePosition`, `liveColor`, `posterUrl`, `controlsList`, `disablePictureInPicture` y `disableRemotePlayback` para reproductores de video y audio. |

### Función Proveedora

| Función | Firma | Predeterminado | Retorno | Descripción |
| --- | --- | --- | --- | --- |
| `provideCoAngular` | `(options?: CoAngularProviderOptions) => EnvironmentProviders` | `options = {}` | `EnvironmentProviders` | Helper que registra cada propiedad definida en `CoAngularProviderOptions` (`theme`, `seo`, `formErrorMessages`, `tablePreferences`, `clipboardNotifier`, `image`) usando `makeEnvironmentProviders`. Solo se agregan las claves truthy. |

### Interfaces de Configuración de Tokens y Proveedores

#### `CoAngularProviderOptions`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `theme` | `readonly CoThemeConfig` | No | Se provee mediante `CO_THEME_CONFIG`. |
| `image` | `readonly CoImageConfig` | No | Se provee mediante `CO_IMAGE_CONFIG` (`fallbackSrc`, `fallbackText`, `aspectRatio`, `objectFit`, `optimized`, `loading`, `timeoutMs`, `protected`, `downloadAriaLabel`). |
| `toast` | `readonly CoToastConfig` | No | Se provee mediante `CO_TOAST_CONFIG`. |
| `locale` | `readonly CoLocaleConfig` | No | Se provee mediante `CO_LOCALE_CONFIG` (`locale`, `timeZone`, `bytesDecimals`). |
| `labels` | `readonly CoLabelsConfig` | No | Se provee mediante `CO_LABELS_CONFIG` (incluye los presets `CO_LABELS_EN` y `CO_LABELS_ES`). |
| `brand` | `readonly CoBrandConfig` | No | Se provee mediante `CO_BRAND_CONFIG`. |
| `icon` | `readonly CoIconConfig` | No | Se provee mediante `CO_ICON_CONFIG`. |
| `table` | `readonly CoTableConfig` | No | Se provee mediante `CO_TABLE_CONFIG`. |
| `upload` | `readonly CoUploadConfig` | No | Se provee mediante `CO_UPLOAD_CONFIG`. |
| `charts` | `readonly CoChartsConfig` | No | Se provee mediante `CO_CHARTS_CONFIG`. |
| `colorPicker` | `readonly CoColorPickerConfig` | No | Se provee mediante `CO_COLOR_PICKER_CONFIG`. |
| `media` | `readonly CoMediaConfig` | No | Se provee mediante `CO_MEDIA_CONFIG`. |
| `seo` | `readonly CoSeoConfig` | No | Se provee mediante `CO_SEO_CONFIG`. |
| `formErrorMessages` | `readonly ErrorMessages` | No | Se provee mediante `CO_FORM_ERROR_MESSAGES`. |
| `tablePreferences` | `readonly CoTablePreferencesAdapter` | No | Se provee mediante `CO_TABLE_PREFERENCES`. |
| `clipboardNotifier` | `readonly CoClipboardNotifier` | No | Se provee mediante `CO_CLIPBOARD_NOTIFIER`. |

#### `CoThemeConfig`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `storageKey` | `string` | No | Clave de `localStorage` usada por `CoThemeService` (valor por defecto del servicio: `'co-color-scheme'`). |
| `transitionClass` | `string` | No | Clase aplicada al elemento raíz durante transiciones con View Transitions API (predeterminado: `'co-theme-transitioning'`). |
| `fallbackClass` | `string` | No | Clase aplicada al elemento raíz cuando View Transitions API no está disponible (predeterminado: `'co-theme-fallback-transition'`). |
| `defaultPreference` | `ThemePreference` | No | Preferencia inicial cuando no existe valor almacenado (predeterminado: `'system'`). |

#### `CoSeoConfig`

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `appName` | `string` | Sí | Nombre de la aplicación añadido a los títulos de página (valor por defecto si se omite el token: `'C. O. Company'`). |
| `publicUrl` | `string` | No | Origen base para construir enlaces canónicos y `og:url`. `CoSeoService` elimina las barras finales (`/`). |
| `jsonLdScriptId` | `string` | No | Atributo `id` del `<script type="application/ld+json">` (predeterminado: `'co-json-ld'`). |

#### `CoTablePreferencesAdapter`

| Método | Firma | Descripción |
| --- | --- | --- |
| `getPageSize` | `() => number \| undefined` | Devuelve el tamaño de página almacenado o `undefined` si no existe. |
| `setPageSize` | `(size: number) => void` | Persiste el tamaño de página seleccionado. |

#### `CoClipboardNotifier`

| Método | Firma | Descripción |
| --- | --- | --- |
| `notify` | `(message: string, variant: ToastVariant) => void` | Invocado por `CoClipboardService` cuando la copia tiene éxito (`'success'`) o falla (`'error'`). |

---

### Utilidades de Color

#### Constante: `CO_MANAGED_COLOR_VARS`

- **Tipo:** `readonly string[]`
- **Cantidad:** `68` propiedades personalizadas CSS (`26` tokens `--co-*` + `42` tokens `--mat-*` de Angular Material M3 para Angular Material `>= 22`).
- **Seguridad semántica:** Los tokens de error (`--co-status-error`, `--mat-sys-error`) se excluyen intencionadamente para preservar siempre el color semántico de error.

| Grupo | Propiedades CSS Gestionadas |
| --- | --- |
| Núcleo y acentos (`--co-*`, 6) | `--co-accent`, `--co-accent-hover`, `--co-accent-subtle`, `--co-accent-contrast`, `--co-color-primary`, `--co-focus-ring` |
| Tokens de componentes (`--co-*`, 20) | `--co-btn-accent`, `--co-form-accent`, `--co-slider-accent`, `--co-progress-fill`, `--co-progress-buffer`, `--co-tabs-active-text`, `--co-tabs-active-bg`, `--co-tabs-indicator`, `--co-chip-active-border`, `--co-chip-active-text`, `--co-chip-active-bg`, `--co-stepper-accent`, `--co-cmd-accent`, `--co-search-border-focus`, `--co-list-marker-color`, `--co-bt-active-text`, `--co-player-accent`, `--co-player-accent-contrast`, `--co-chart-color-1`, `--co-chart-color-2` |
| Tokens de sistema Material M3 (`--mat-sys-*`, 4) | `--mat-sys-primary`, `--mat-sys-on-primary`, `--mat-sys-primary-container`, `--mat-sys-on-primary-container` |
| Material form-field y select (8) | `--mat-form-field-filled-focus-active-indicator-color`, `--mat-form-field-filled-focus-label-text-color`, `--mat-form-field-filled-caret-color`, `--mat-form-field-outlined-focus-outline-color`, `--mat-form-field-outlined-focus-label-text-color`, `--mat-form-field-outlined-caret-color`, `--mat-form-field-focus-select-arrow-color`, `--mat-select-focused-arrow-color` |
| Material checkbox (7) | `--mat-checkbox-selected-icon-color`, `--mat-checkbox-selected-hover-icon-color`, `--mat-checkbox-selected-focus-icon-color`, `--mat-checkbox-selected-checkmark-color`, `--mat-checkbox-selected-focus-state-layer-color`, `--mat-checkbox-selected-hover-state-layer-color`, `--mat-checkbox-selected-pressed-state-layer-color` |
| Material radio (5) | `--mat-radio-selected-icon-color`, `--mat-radio-selected-hover-icon-color`, `--mat-radio-selected-focus-icon-color`, `--mat-radio-selected-pressed-icon-color`, `--mat-radio-checked-ripple-color` |
| Material slide-toggle (12) | `--mat-slide-toggle-selected-track-color`, `--mat-slide-toggle-selected-hover-track-color`, `--mat-slide-toggle-selected-focus-track-color`, `--mat-slide-toggle-selected-pressed-track-color`, `--mat-slide-toggle-selected-handle-color`, `--mat-slide-toggle-selected-hover-handle-color`, `--mat-slide-toggle-selected-focus-handle-color`, `--mat-slide-toggle-selected-pressed-handle-color`, `--mat-slide-toggle-selected-icon-color`, `--mat-slide-toggle-selected-hover-state-layer-color`, `--mat-slide-toggle-selected-focus-state-layer-color`, `--mat-slide-toggle-selected-pressed-state-layer-color` |
| Material option, datepicker y ripple (6) | `--mat-option-selected-state-label-text-color`, `--mat-datepicker-calendar-date-selected-state-background-color`, `--mat-datepicker-calendar-date-selected-state-text-color`, `--mat-datepicker-calendar-date-in-range-state-background-color`, `--mat-datepicker-calendar-date-today-outline-color`, `--mat-ripple-color` |

#### Funciones de Utilidad de Color

| Función | Firma | Retorno | Comportamiento y Notas |
| --- | --- | --- | --- |
| `isValidCssColor` | `(raw: string \| null \| undefined) => boolean` | `boolean` | Validador seguro para SSR que acepta `hex` (3/4/6/8 dígitos), `rgb`/`rgba`, `hsl`/`hsla` y `oklch` (separadores modernos y heredados). Rechaza valores vacíos, `;`, `{`, `}`, `<`, `>` y `url(`. Si existe `CSS.supports`, realiza validación final con `CSS.supports('color', trimmed)`. |
| `normalizeCssColor` | `(raw: string \| null \| undefined) => string \| null` | `string \| null` | Devuelve `raw.trim()` cuando `isValidCssColor(raw)` es `true`; en caso contrario devuelve `null`. |
| `computeContrastColor` | `(color: string) => '#1d1d1b' \| '#f6f6f6'` | `'#1d1d1b' \| '#f6f6f6'` | Para `hex`, `rgb`/`rgba` y `hsl`/`hsla`, calcula la luminancia relativa sRGB y devuelve `'#1d1d1b'` si es `> 0.34`, o `'#f6f6f6'` en caso contrario. Para `oklch`, devuelve `'#1d1d1b'` si la luminosidad es `>= 0.64`, o `'#f6f6f6'`. Respaldo por defecto: `'#f6f6f6'`. |
| `buildComponentColorVars` | `(rawColor: string \| null \| undefined) => Readonly<Record<string, string>>` | `Readonly<Record<string, string>>` | Devuelve `{}` ante colores vacíos o inválidos (para heredar el tema global). Para colores válidos genera los 68 tokens usando valores derivados con `color-mix()` y `light-dark()`. |
| `applyColorVarsToElement` | `(el: HTMLElement \| null \| undefined, rawColor: string \| null \| undefined) => boolean` | `boolean` | No-op seguro en SSR (devuelve `false` si `el` o `el.style` no existen). Si el color es vacío o inválido, elimina todas las propiedades de `CO_MANAGED_COLOR_VARS`, quita `data-co-color` y devuelve `false`. De lo contrario aplica los 68 tokens, establece `data-co-color` y devuelve `true`. |
| `propagateColorToOverlay` | `(doc: Document \| null \| undefined, panelClass: string, rawColor: string \| null \| undefined) => void` | `void` | Busca `doc.querySelector<HTMLElement>(\`.${panelClass}\`)` y llama a `applyColorVarsToElement(target, rawColor)`. Pensado para paneles overlay CDK (`MatSelect`, `MatAutocomplete`, `MatDatepicker`, `MatTimepicker`, `MatDialog`). |

Valores derivados generados por `buildComponentColorVars(rawColor)`:

| Variable Derivada | Fórmula |
| --- | --- |
| `contrast` | `computeContrastColor(c)` (`'#1d1d1b'` o `'#f6f6f6'`) |
| `hover` | `color-mix(in srgb, ${c} 85%, light-dark(#000000, #ffffff))` |
| `subtle` | `color-mix(in srgb, ${c} 16%, transparent)` |
| `buffer` | `color-mix(in srgb, ${c} 28%, transparent)` |
| `chart2` | `color-mix(in srgb, ${c} 62%, light-dark(#ffffff, #e2e8f0))` |
| `--co-focus-ring` | `0 0 0 2px ${c}` |

---

### Tipos Unión Compartidos (`type`)

| Tipo | Definición | Notas |
| --- | --- | --- |
| `IconFontSet` | `'material-icons' \| 'material-icons-outlined' \| 'material-icons-round' \| 'material-icons-sharp' \| 'material-icons-two-tone' \| (string & {})` | Familias de fuentes de iconos Material con autocompletado abierto. |
| `MaterialIcon` | Unión de 53 nombres de iconos Material (`'add'`, `'arrow_back'`, `'arrow_forward'`, `'calendar_today'`, `'check'`, `'check_circle'`, `'chevron_left'`, `'chevron_right'`, `'close'`, `'closed_caption'`, `'cloud_upload'`, `'content_copy'`, `'dark_mode'`, `'delete'`, `'description'`, `'download'`, `'edit'`, `'error'`, `'error_outline'`, `'expand_less'`, `'expand_more'`, `'filter_list'`, `'forward_10'`, `'fullscreen'`, `'fullscreen_exit'`, `'graphic_eq'`, `'home'`, `'inbox'`, `'info'`, `'light_mode'`, `'live_tv'`, `'menu'`, `'more_vert'`, `'open_in_new'`, `'pause'`, `'play_arrow'`, `'radio'`, `'refresh'`, `'replay_10'`, `'search'`, `'settings'`, `'speed'`, `'stop'`, `'subtitles'`, `'tune'`, `'upload_file'`, `'visibility'`, `'visibility_off'`, `'volume_down'`, `'volume_mute'`, `'volume_off'`, `'volume_up'`, `'warning'`) más `(string & {})` | Tipo de icono con autocompletado en IDE. |
| `BadgeVariant` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'` | Variantes visuales para insignias de estado. |
| `StatePanelMode` | `'loading' \| 'empty' \| 'error'` | Modos de visualización para paneles de estado. |
| `CoBrandLogoVariant` | `'horizontal' \| 'lockup' \| 'isotype'` | Variantes de disposición del logotipo. |
| `ThemePreference` | `'system' \| 'light' \| 'dark'` | Preferencia de tema del usuario. |
| `ToastVariant` | `'info' \| 'success' \| 'warning' \| 'error'` | Severidad semántica de la notificación toast. |
| `ToastAppearance` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` | Estilo visual del toast. |
| `UploadableFileType` | Amplia unión de tipos MIME, comodines (`'*/*'`, `'image/*'`, `'audio/*'`, `'video/*'`, `'text/*'`, `'font/*'`), y extensiones de PDF/edición, Office, hojas de cálculo, presentaciones, imágenes, diseño/gráficos, audio, video, streaming/subtítulos, archivos/paquetes, texto plano/docs, datos estructurados/config, código fuente, bases de datos/copias de seguridad, seguridad/certificados, correo/calendario, fuentes, CAD/3D y ejecutables/binarios, más `(string & {})`. | Usado en `UploadFileModalData.accept`. |
| `HTMLInputTypeAttributeText` | `'text' \| 'email' \| 'password' \| 'number' \| 'tel' \| 'url'` | Tipos HTML permitidos para entradas de texto. |
| `ErrorMessagesFunction` | `(errors: ValidationErrors) => string` | Formateador dinámico para `ValidationErrors` de Angular. |
| `ErrorMessages` | `Record<string, string \| ErrorMessagesFunction>` | Mapa de claves de validación a cadenas estáticas o funciones formateadoras. |
| `PickerTypes` | `'date:single' \| 'date:range' \| 'time'` | Selector de modo para controles de fecha/hora `Temporal`. |
| `ColumnTable<T>` | `{ [K in keyof T]?: ColumnTableCell<T> \| ColumnTableComponent<T> } & { [computedKey: string]: ColumnTableCell<T> \| ColumnTableComponent<T> \| undefined }` | Asocia propiedades del modelo o claves computadas a definiciones de columna. |

---

### Interfaces Compartidas (`interface`)

#### Tema, Navegación y SEO

| Interfaz | Propiedades |
| --- | --- |
| `ThemeTransitionOrigin` | `readonly x: number`, `readonly y: number` |
| `BreadcrumbItem` | `readonly label: string`, `readonly path?: string` |
| `SeoMetadata` | `readonly title: string`, `readonly description: string`, `readonly path?: string`, `readonly noIndex?: boolean`, `readonly jsonLd?: Record<string, unknown>` |
| `AppShellNavItem` | `readonly id?: string` (por defecto `route` o `label`), `readonly label: string`, `readonly isSection?: boolean`, `readonly route?: string`, `readonly fragment?: string`, `readonly queryParams?: Readonly<Record<string, string \| number \| boolean>>`, `readonly icon?: MaterialIcon` (ignorado si `isSection` es `true`), `readonly exact?: boolean`, `readonly badge?: string \| number \| null`, `readonly children?: readonly AppShellNavItem[]`, `readonly expanded?: boolean` |

#### Sistema de Toasts

| Interfaz | Propiedades |
| --- | --- |
| `ToastPosition` | `readonly horizontal: MatSnackBarHorizontalPosition`, `readonly vertical: MatSnackBarVerticalPosition` |
| `CoToastConfig` | `readonly appearance?: ToastAppearance`, `readonly position?: ToastPosition`, `readonly durationMs?: number` (predeterminado: `5000`), `readonly detailedDurationMs?: number` (predeterminado: `6000`), `readonly closeAriaLabel?: string`, `readonly sourcePrefix?: string` (predeterminado: `'Source:'`) |
| `ToastAction` | `readonly label: string`, `readonly callback: () => void` |
| `SimpleToastData` | `readonly message: string`, `readonly variant: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly closeAriaLabel?: string` |
| `DetailedToastData` | `readonly title: string`, `readonly message: string`, `readonly source?: string`, `readonly variant: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly expandable: boolean`, `readonly actions?: readonly ToastAction[]`, `readonly closeAriaLabel?: string`, `readonly sourcePrefix?: string` |
| `ToastServiceDetail` | `readonly title: string`, `readonly message: string`, `readonly source?: string`, `readonly variant?: ToastVariant`, `readonly appearance?: ToastAppearance`, `readonly position?: ToastPosition`, `readonly expandable?: boolean`, `readonly actions?: readonly ToastAction[]`, `readonly persistent?: boolean` |

#### Modales

| Interfaz | Propiedades |
| --- | --- |
| `UploadFileModalData` | `readonly title?: string`, `readonly accept: readonly UploadableFileType[]`, `readonly maxSizeMb?: number`, `readonly multiple?: boolean`, `readonly maxFiles?: number \| null`, `readonly allowPreview?: boolean`, `readonly color?: string \| null` |
| `ConfirmModalData` | `readonly title: string`, `readonly message: string`, `readonly confirmText?: string`, `readonly cancelText?: string`, `readonly destructive?: boolean`, `readonly color?: string \| null` |
| `DocumentViewerModalData` | `readonly title: string`, `readonly filename: string`, `readonly mimeType?: string \| null`, `readonly blob?: Blob`, `readonly loadBlob?: () => Promise<Blob>`, `readonly color?: string \| null` |

#### Formularios (nativos con Temporal)

| Interfaz | Propiedades |
| --- | --- |
| `SelectOptionsData<T = string \| number>` | `readonly value: T`, `readonly label: string` |
| `TemporalRangeValue` | `readonly start: Temporal.PlainDateTime \| null`, `readonly end: Temporal.PlainDateTime \| null` |
| `DateRangeText` | `readonly start: string`, `readonly end: string` |

#### Tablas de Datos

| Interfaz | Propiedades |
| --- | --- |
| `ColumnTableCell<T>` | `readonly header: string`, `readonly cell: (element: T) => string \| number` |
| `ComponentTable<T>` | `readonly type: Type<unknown>`, `readonly inputs: (element: T) => Record<string, unknown>` |
| `ColumnTableComponent<T>` | `readonly header: string`, `readonly component: ComponentTable<T>` |
| `ActionTable<T>` | `readonly name: string \| ((element: T) => string)`, `readonly icon: MaterialIcon \| ((element: T) => MaterialIcon)`, `readonly action: (element: T) => void`, `readonly disabled?: (element: T) => boolean`, `readonly hidden?: (element: T) => boolean` |
| `ServerSideConfig` | `readonly totalItems: number`, `readonly pageIndex?: number`, `readonly loading?: boolean` |
| `TableConfig<T extends object = Record<string, unknown>>` | `readonly data: readonly T[]`, `readonly sizeOptions?: readonly number[]`, `readonly pageSize?: number`, `readonly columns?: ColumnTable<T>`, `readonly actions?: readonly ActionTable<T>[]`, `readonly messageNoData?: string`, `readonly messageLoading?: string`, `readonly actionsAriaLabel?: string`, `readonly selectAllAriaLabel?: string`, `readonly selectRowAriaLabel?: string`, `readonly footer?: (ComponentTable<readonly T[]> & { readonly clearBg?: boolean }) \| string`, `readonly stickyLastRow?: boolean`, `readonly tableLayout?: boolean`, `readonly trackBy?: (index: number, item: T) => unknown`, `readonly server?: ServerSideConfig`, `readonly sortedServer?: boolean`, `readonly ariaLabel?: string`, `readonly rowClickable?: boolean`, `readonly visibleRows?: number`, `readonly tableMaxHeight?: number`, `readonly selectable?: boolean` |

---

## Ejemplos

### 1. Inicio Rápido: Configuración en el Arranque con `provideCoAngular()`

Configura la persistencia del tema, valores SEO por defecto, mensajes globales de validación, tamaño de página de tablas y notificaciones del portapapeles en `app.config.ts`.

```ts
// app.config.ts
import { type ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  provideCoAngular,
  type CoTablePreferencesAdapter,
  type ToastVariant,
} from '@co-company/angular';
import { routes } from './app.routes';

const localTablePreferences: CoTablePreferencesAdapter = {
  getPageSize(): number | undefined {
    if (typeof localStorage === 'undefined') return undefined;
    const raw = localStorage.getItem('acme.table.pageSize');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  },
  setPageSize(size: number): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem('acme.table.pageSize', String(size));
  },
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideCoAngular({
      theme: {
        storageKey: 'acme-theme',
        defaultPreference: 'system',
        transitionClass: 'acme-theme-wipe',
        fallbackClass: 'acme-theme-fade',
      },
      seo: {
        appName: 'Acme Operations',
        publicUrl: 'https://ops.acme.example/',
        jsonLdScriptId: 'acme-json-ld',
      },
      formErrorMessages: {
        required: 'Por favor completa este campo.',
        email: 'Ingresa un correo corporativo válido.',
        minlength: (errs) => `Ingresa al menos ${errs['requiredLength']} caracteres.`,
        pattern: 'El valor no coincide con el formato esperado.',
      },
      tablePreferences: localTablePreferences,
      clipboardNotifier: {
        notify(message: string, variant: ToastVariant) {
          console.info(`[clipboard:${variant}] ${message}`);
        },
      },
    }),
  ],
};
```

### 2. Validación de Colores, Contraste y Propagación a Overlays

Valida de forma segura colores provenientes de configuración externa (por ejemplo multitenant), calcula el color de contraste legible, aplica los 68 tokens al host y los refleja en un overlay CDK abierto.

```ts
import { DOCUMENT } from '@angular/common';
import { Component, ElementRef, inject, input } from '@angular/core';
import {
  applyColorVarsToElement,
  buildComponentColorVars,
  computeContrastColor,
  isValidCssColor,
  normalizeCssColor,
  propagateColorToOverlay,
} from '@co-company/angular';

@Component({
  selector: 'app-tenant-banner',
  standalone: true,
  template: `
    <section class="banner">
      <button type="button" (click)="applyTenantColor(brandColor())">
        Aplicar acento del cliente
      </button>
      <button type="button" (click)="resetAccent()">
        Restablecer tema global
      </button>
    </section>
  `,
})
export class TenantBannerComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);

  readonly brandColor = input<string>('oklch(0.68 0.19 250)');

  applyTenantColor(rawInput: string): void {
    // Rechaza entradas inseguras como "red; background: url(javascript:...)"
    if (!isValidCssColor(rawInput)) {
      console.warn('Color CSS inválido rechazado:', rawInput);
      applyColorVarsToElement(this.host.nativeElement, null);
      return;
    }

    const normalized = normalizeCssColor(rawInput)!;
    const foreground = computeContrastColor(normalized);
    const vars = buildComponentColorVars(normalized);

    console.debug(`Aplicando ${Object.keys(vars).length} variables (contraste: ${foreground})`);

    // Actualiza el elemento host y establece data-co-color="<normalized>"
    applyColorVarsToElement(this.host.nativeElement, normalized);

    // Refleja las variables en un panel overlay de Material si está abierto
    propagateColorToOverlay(this.doc, 'tenant-select-panel', normalized);
  }

  resetAccent(): void {
    // Elimina todas las variables de CO_MANAGED_COLOR_VARS y el atributo data-co-color
    applyColorVarsToElement(this.host.nativeElement, undefined);
    propagateColorToOverlay(this.doc, 'tenant-select-panel', null);
  }
}
```

### 3. Contratos de Formularios, Tablas y Navegación con Temporal

Usa las interfaces compartidas entre módulos de funcionalidad para asegurar tipado consistente con valores TC39 `Temporal` (nunca `Date`).

```ts
// invoices.models.ts
import type {
  AppShellNavItem,
  TableConfig,
  TemporalRangeValue,
} from '@co-company/angular';

export interface InvoiceRow {
  readonly id: string;
  readonly customer: string;
  readonly issuedAt: Temporal.PlainDateTime;
  readonly amountCents: number;
}

export const defaultInvoiceWindow: TemporalRangeValue = {
  start: Temporal.Now.plainDateTimeISO().subtract({ days: 30 }),
  end: Temporal.Now.plainDateTimeISO(),
};

export function createInvoiceTableConfig(rows: readonly InvoiceRow[]): TableConfig<InvoiceRow> {
  return {
    data: rows,
    pageSize: 25,
    sizeOptions: [10, 25, 50],
    selectable: true,
    ariaLabel: 'Tabla de facturas',
    trackBy: (_index, item) => item.id,
    columns: {
      id: { header: 'Factura #', cell: (row) => row.id },
      customer: { header: 'Cliente', cell: (row) => row.customer },
      issuedAt: {
        header: 'Emitida',
        cell: (row) => row.issuedAt.toPlainDate().toString(),
      },
      amountCents: {
        header: 'Monto (USD)',
        cell: (row) => `$${(row.amountCents / 100).toFixed(2)}`,
      },
    },
    actions: [
      {
        name: 'Copiar ID',
        icon: 'content_copy',
        action: (row) => console.info('Copiar factura', row.id),
      },
    ],
  };
}

export const operationsNav: readonly AppShellNavItem[] = [
  { label: 'Facturación', isSection: true },
  {
    id: 'invoices',
    label: 'Facturas',
    route: '/billing/invoices',
    icon: 'description',
    badge: 4,
    queryParams: { window: 'last-30d' },
  },
];
```

### 4. Sobrescribir Tokens DI Individuales por Ruta (Composición)

En rutas lazy-loaded o micro-frontends que necesiten distintos `CO_FORM_ERROR_MESSAGES` o `CO_SEO_CONFIG` sin reemplazar el `provideCoAngular()` raíz, provee los tokens directamente en la ruta.

```ts
import type { Routes } from '@angular/router';
import { CO_FORM_ERROR_MESSAGES, CO_SEO_CONFIG } from '@co-company/angular';

export const billingRoutes: Routes = [
  {
    path: 'billing',
    providers: [
      {
        provide: CO_SEO_CONFIG,
        useValue: {
          appName: 'Acme Facturación',
          publicUrl: 'https://billing.acme.example',
        },
      },
      {
        provide: CO_FORM_ERROR_MESSAGES,
        useValue: {
          required: 'Requerido para cumplimiento fiscal.',
          min: (errs) => `El monto mínimo facturable es ${errs['min']}.`,
        },
      },
    ],
    loadComponent: () =>
      import('./billing-shell.component').then((m) => m.BillingShellComponent),
  },
];
```

---

## Notas de SSR, Zoneless y Tematización

- **Seguridad en SSR:** `isValidCssColor()` comprueba `typeof CSS !== 'undefined' && typeof CSS.supports === 'function'`. `applyColorVarsToElement()` y `propagateColorToOverlay()` no hacen nada si el nodo DOM o `style` no están disponibles en el servidor.
- **Modo claro / oscuro:** `buildComponentColorVars()` utiliza `light-dark()` dentro de `color-mix()` para que los tonos hover y de gráfico secundario se adapten automáticamente al cambiar entre tema claro y oscuro.
- **Preservación de errores semánticos:** `CO_MANAGED_COLOR_VARS` excluye intencionadamente `--co-status-error` y `--mat-sys-error` para que los colores de marca personalizados nunca oculten estados de error o validación.
