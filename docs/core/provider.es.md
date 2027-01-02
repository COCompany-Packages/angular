> **Idioma:** [English](./provider.md) | **Español** · [README del paquete](../../README.es.md) · [Tokens y Utilidades](./tokens-and-providers.es.md)

# Guía Completa de `provideCoAngular()`

Referencia exhaustiva del proveedor raíz `provideCoAngular(options?)` de `@co-company/angular`: qué es lo mínimo que acepta, qué es obligatorio y qué es opcional en cada nivel de anidamiento, todos los valores válidos, valores por defecto, reglas de precedencia y qué componentes/servicios consumen cada propiedad.

---

## 1. Lo mínimo que acepta

```ts
import { provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular(), // o provideCoAngular({})
  ],
};
```

- **Parámetro `options`:** **Opcional** (por defecto `{}`).
- **Todas las 18 claves de primer nivel son opcionales.** Solo se registran en el inyector de Angular los tokens correspondientes a las claves que pases explícitamente.
- **Tree-shaking garantizado:** configurar una clave (por ejemplo `image` o `labels`) **no** importa componentes, librerías de terceros ni código de otros puntos de entrada secundarios.
- **Prioridad estricta (regla global):**
  1. **Input local del componente** (incluso valores explícitos como `""`, `null` o `false`) → **siempre gana**.
  2. **Valor configurado en `provideCoAngular(...)`** (o token DI individual a nivel de ruta).
  3. **Valor por defecto interno** del componente/servicio/pipe.

---

## 2. Resumen de propiedades de primer nivel (`CoAngularProviderOptions`)

| Propiedad | Tipo | Obligatoria | Token DI registrado | Propósito principal |
| --- | --- | --- | --- | --- |
| `theme` | `CoThemeConfig` | No | `CO_THEME_CONFIG` | Persistencia y clases de transición del tema claro/oscuro. |
| `seo` | `CoSeoConfig` | No | `CO_SEO_CONFIG` | Nombre de app, URL pública canónica y JSON-LD. |
| `formErrorMessages` | `ErrorMessages` | No | `CO_FORM_ERROR_MESSAGES` | Mensajes globales de error de validación en formularios. |
| `tablePreferences` | `CoTablePreferencesAdapter` | No | `CO_TABLE_PREFERENCES` | Adaptador de lectura/escritura para persistir `pageSize` en tablas. |
| `clipboardNotifier` | `CoClipboardNotifier` | No | `CO_CLIPBOARD_NOTIFIER` | Callback de notificación al copiar al portapapeles. |
| `image` | `CoImageConfig` | No | `CO_IMAGE_CONFIG` | Fallbacks, `aspectRatio`, `objectFit`, optimización y protección para `co-image`. |
| `toast` | `CoToastConfig` | No | `CO_TOAST_CONFIG` | Apariencia, posición, duración y textos por defecto de toasts. |
| `locale` | `CoLocaleConfig` | No | `CO_LOCALE_CONFIG` | Idioma BCP 47, zona horaria IANA y decimales para pipes. |
| `labels` | `CoLabelsConfig` | No | `CO_LABELS_CONFIG` | Diccionario centralizado de textos/etiquetas UI (incluye presets `CO_LABELS_ES` y `CO_LABELS_EN`). |
| `brand` | `CoBrandConfig` | No | `CO_BRAND_CONFIG` | Identidad de marca por defecto para `co-brand-badge`. |
| `icon` | `CoIconConfig` | No | `CO_ICON_CONFIG` | Familia de fuente y tamaño por defecto para `co-icon`. |
| `table` | `CoTableConfig` | No | `CO_TABLE_CONFIG` | Paginación, textos vacíos y configuración de filtros de tablas. |
| `upload` | `CoUploadConfig` | No | `CO_UPLOAD_CONFIG` | Tamaño máximo, vista previa y límite de archivos en carga. |
| `charts` | `CoChartsConfig` | No | `CO_CHARTS_CONFIG` | Paleta de colores, leyenda, tooltip, downsampling y mensajes de gráficos. |
| `colorPicker` | `CoColorPickerConfig` | No | `CO_COLOR_PICKER_CONFIG` | Presets, variante visual y controles por defecto de `co-color-picker`. |
| `media` | `CoMediaConfig` | No | `CO_MEDIA_CONFIG` | Adaptadores de streaming, etiquetas, velocidades y opciones LIVE para reproductores. |
| `appShell` | `CoAppShellConfig` | No | `CO_APP_SHELL_CONFIG` | Posición del botón de colapso, expansión al hover y comportamiento/ocultamiento de barras de overflow en `co-app-shell`. |
| `modal` | `CoModalGlobalConfig` | No | `CO_MODAL_CONFIG` | Tamaño, padding, posición, `overflow`, `hideScrollbar`, desenfoque y cierre por defecto en `CoModalService` / `<co-modal-shell>`. |

---

## 3. Detalle completo por propiedad (incluyendo objetos anidados)

### 3.1 `theme` (`CoThemeConfig`)

Configura `CoThemeService` (`@co-company/angular/services`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `storageKey` | `string` | No | `'co-color-scheme'` | Clave usada en `localStorage` para recordar la preferencia del usuario. |
| `transitionClass` | `string` | No | `'co-theme-transitioning'` | Clase CSS añadida al elemento raíz durante el cambio de tema con View Transitions API. |
| `fallbackClass` | `string` | No | `'co-theme-fallback-transition'` | Clase CSS alternativa cuando el navegador no soporta View Transitions API. |
| `defaultPreference` | `'system' \| 'light' \| 'dark'` | No | `'system'` | Tema inicial cuando no existe una preferencia previa guardada. |

---

### 3.2 `seo` (`CoSeoConfig`)

Configura `CoSeoService` (`@co-company/angular/services`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `appName` | `string` | **Sí** *(si se incluye `seo`)* | `'C. O. Company'` *(solo si se omite todo `seo`)* | Nombre de la aplicación concatenado a los títulos de página. |
| `publicUrl` | `string` | No | `undefined` | Origen público base (ej. `'https://app.ejemplo.com'`) para construir `<link rel="canonical">` y `og:url`. |
| `jsonLdScriptId` | `string` | No | `'co-json-ld'` | Atributo `id` del elemento `<script type="application/ld+json">` administrado por el servicio. |

---

### 3.3 `formErrorMessages` (`ErrorMessages`)

Configura los mensajes de validación globales de todos los controles basados en `CoFormControlBase` y `CoBooleanControlBase` (`co-input`, `co-select`, `co-autocomplete`, `co-textarea`, `co-date-picker`, `co-checkbox`, `co-checkbox-group`, `co-radio-group`, `co-toggle`, `co-input-chips`, `co-color-picker`, `co-slider`).

- **Tipo:** `Record<string, string | ((errors: ValidationErrors) => string)>`
- **Obligatoria:** No.
- **Claves comunes soportadas** (puedes agregar cualquier clave de validador personalizado):
  - `required`: cadena o función.
  - `email`: cadena o función.
  - `minlength`: función que recibe `errors` (ej. `(e) => \`Mínimo ${e['requiredLength']} caracteres\``).
  - `maxlength`: función que recibe `errors` (`e['requiredLength']`).
  - `min`: función que recibe `errors` (`e['min']`).
  - `max`: función que recibe `errors` (`e['max']`).
  - `pattern`: cadena o función.

---

### 3.4 `tablePreferences` (`CoTablePreferencesAdapter`)

Adaptador para persistir y restaurar el `pageSize` seleccionado por el usuario en `CoTable`.

| Propiedad / Método | Firma | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `getPageSize` | `() => number \| undefined` | **Sí** *(si se incluye `tablePreferences`)* | Devuelve el tamaño de página guardado o `undefined` si aún no existe. |
| `setPageSize` | `(size: number) => void` | **Sí** *(si se incluye `tablePreferences`)* | Guarda el nuevo tamaño de página cada vez que el usuario cambia el paginador. |

---

### 3.5 `clipboardNotifier` (`CoClipboardNotifier`)

Hook invocado por `CoClipboardService.copy()` tras copiar al portapapeles.

| Propiedad / Método | Firma | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `notify` | `(message: string, variant: ToastVariant) => void` | **Sí** *(si se incluye `clipboardNotifier`)* | Recibe el texto de notificación y la severidad (`'info' \| 'success' \| 'warning' \| 'error'`). |

---

### 3.6 `image` (`CoImageConfig`)

Configura los valores globales por defecto de `co-image` (`CoImage`). Cualquier input pasado directamente en `<co-image>` tiene prioridad estricta.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `fallbackSrc` | `string \| null` | No | `''` | URL de imagen secundaria cuando `src` falla o está vacío. Pasar `[fallbackSrc]="null"` o `""` en el componente suprime este valor. |
| `fallbackText` | `string` | No | `alt` o `'Image unavailable'` | Texto de respaldo mostrado cuando fallan `src` y `fallbackSrc`. |
| `aspectRatio` | `'1 / 1' \| '4 / 3' \| '3 / 2' \| '16 / 9' \| '21 / 9' \| '3 / 4' \| '2 / 3' \| '9 / 16' \| 'auto'` | No | `'auto'` | Proporción CSS estática del contenedor `.co-img-frame`. |
| `objectFit` | `'cover' \| 'contain' \| 'fill' \| 'scale-down' \| 'none'` | No | `'cover'` | Modo CSS `object-fit` de la imagen. |
| `optimized` | `boolean` | No | `true` | Activa `NgOptimizedImage` automáticamente para URLs elegibles (no `data:` ni `blob:`). |
| `loading` | `'lazy' \| 'eager' \| 'auto'` | No | `'lazy'` | Estrategia de carga nativa del navegador. |
| `timeoutMs` | `number \| null` | No | `null` | Tiempo máximo en milisegundos antes de disparar el fallback por timeout (`null` = sin límite). |
| `protected` | `boolean` | No | `false` | Activa el preset de disuasión en navegador (bloqueo de menú contextual, arrastre, selección y pulsación larga). |
| `downloadAriaLabel` | `string` | No | `'Download image'` | Etiqueta ARIA del botón flotante de descarga (si se omite, intenta usar `labels.image.downloadAriaLabel`). |

---

### 3.7 `toast` (`CoToastConfig`)

Configura `CoToastService` (`@co-company/angular/components/toast`). Comparte el **mismo** `InjectionToken` (`CO_TOAST_CONFIG`) que `provideCoToast()`.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `appearance` | `'accent-left' \| 'soft' \| 'minimal' \| 'solid'` | No | `'accent-left'` | Estilo visual por defecto de todos los toasts. |
| `position` | `ToastPosition` *(objeto anidado)* | No | `{ horizontal: 'end', vertical: 'top' }` | Posición por defecto en el viewport. |
| `durationMs` | `number` | No | `5000` | Duración en ms para toasts simples. |
| `detailedDurationMs` | `number` | No | `6000` | Duración en ms para toasts detallados. |
| `closeAriaLabel` | `string` | No | `'Close notification'` | Etiqueta ARIA del botón de cierre. |
| `sourcePrefix` | `string` | No | `'Source:'` | Prefijo mostrado antes del campo `source` en toasts detallados. |

#### Objeto anidado `toast.position` (`ToastPosition`)

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `horizontal` | `'start' \| 'center' \| 'end' \| 'left' \| 'right'` | **Sí** *(si se incluye `toast.position`)* | Alineación horizontal de `MatSnackBar`. |
| `vertical` | `'top' \| 'bottom'` | **Sí** *(si se incluye `toast.position`)* | Alineación vertical de `MatSnackBar`. |

---

### 3.8 `locale` (`CoLocaleConfig`)

Configura los pipes `coDateTime` y `coBytes` (`@co-company/angular/pipes`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `locale` | `string` | No | `'en-US'` | Etiqueta de idioma BCP 47 (ej. `'es-CO'`, `'es-MX'`, `'en-US'`). |
| `timeZone` | `string` | No | Zona local del entorno | Identificador IANA de zona horaria (ej. `'America/Bogota'`, `'UTC'`). |
| `bytesDecimals` | `number` | No | `1` | Número de decimales por defecto para el pipe `coBytes`. |

---

### 3.9 `labels` (`CoLabelsConfig`)

Centraliza las etiquetas visibles y atributos ARIA de toda la librería. **Todas las secciones y todas sus claves son opcionales.**

La librería exporta dos presets listos para usar:
- `CO_LABELS_ES` (español)
- `CO_LABELS_EN` (inglés)

Puedes pasar un preset completo o sobrescribir solo las secciones que necesites:

```ts
provideCoAngular({
  labels: {
    ...CO_LABELS_ES,
    table: { ...CO_LABELS_ES.table, noData: 'Sin registros para mostrar' },
  },
})
```

#### Todos los objetos anidados dentro de `labels` (`CoLabelsConfig`)

1. **`labels.common`** *(opcional — sirve también como respaldo secundario para otros grupos)*:
   - `confirm?: string` (`'Confirm'` / `'Confirmar'`)
   - `cancel?: string` (`'Cancel'` / `'Cancelar'`)
   - `close?: string` (`'Close'` / `'Cerrar'`)
   - `clear?: string` (`'Clear'` / `'Limpiar'`)
   - `apply?: string` (`'Apply'` / `'Aplicar'`)
   - `retry?: string` (`'Retry'` / `'Reintentar'`)
   - `loading?: string` (`'Loading...'` / `'Cargando...'`)
   - `empty?: string` (`'No data available.'` / `'No hay datos disponibles.'`)
   - `error?: string` (`'An error occurred.'` / `'Ocurrió un error.'`)
   - `back?: string` (`'Back'` / `'Atrás'`)
   - `next?: string` (`'Next'` / `'Siguiente'`)
   - `finish?: string` (`'Finish'` / `'Finalizar'`)
   - `optional?: string` (`'Optional'` / `'Opcional'`)
   - `search?: string` (`'Search...'` / `'Buscar...'`)
   - `noResults?: string` (`'No results found'` / `'Sin resultados'`)
   - `selectAll?: string` (`'Select all'` / `'Seleccionar todo'`)

2. **`labels.modal`** *(opcional — `CoConfirmModal`)*:
   - `confirmText?: string` (respaldo: `common.confirm` → `'Confirm'`)
   - `cancelText?: string` (respaldo: `common.cancel` → `'Cancel'`)

3. **`labels.documentViewer`** *(opcional — `CoDocumentViewer`)*:
   - `open?: string` (`'Open'`)
   - `download?: string` (`'Download'`)
   - `close?: string` (respaldo: `common.close` → `'Close'`)
   - `loading?: string` (respaldo: `common.loading` → `'Loading document…'`)
   - `errorTitle?: string` (`'Unable to preview document'`)
   - `zoomIn?: string` (`'Zoom in'`)
   - `zoomOut?: string` (`'Zoom out'`)
   - `resetZoom?: string` (`'Reset zoom'`)
   - `fitToScreen?: string` (`'Fit to screen'`)

4. **`labels.themeToggle`** *(opcional — `CoThemeToggle`)*:
   - `switchToLight?: string` (`'Switch to light theme'`)
   - `switchToDark?: string` (`'Switch to dark theme'`)

5. **`labels.copyButton`** *(opcional — `CoCopyButton`)*:
   - `label?: string` (`'Copy'`)
   - `copiedLabel?: string` (`'Copied'`)
   - `notifyMessage?: string` (mensaje enviado a `CoClipboardService` cuando el componente no define `notifyMessage`)

6. **`labels.searchInput`** *(opcional — `CoSearchInput`)*:
   - `placeholder?: string` (respaldo: `common.search` → `'Search…'`)
   - `ariaLabel?: string` (`'Search'`)
   - `clearAriaLabel?: string` (respaldo: `common.clear` → `'Clear search'`)

7. **`labels.statePanel`** *(opcional — `CoStatePanel`)*:
   - `loading?: string` (respaldo: `common.loading` → `'Loading data…'`)
   - `empty?: string` (respaldo: `common.empty` → `'No items available'`)
   - `error?: string` (respaldo: `common.error` → `'Unable to load data'`)

8. **`labels.loadingScreen`** *(opcional — `CoLoadingScreen`)*:
   - `label?: string` (respaldo: `common.loading` → `'Loading…'`)

9. **`labels.pageHeader`** *(opcional — `CoPageHeader`)*:
   - `rootLabel?: string` (`'Home'`)
   - `rootPath?: string` (`'/'`)
   - `navAriaLabel?: string` (`'Breadcrumb navigation'`)

10. **`labels.alert`** *(opcional — `CoAlert`)*:
    - `showDetails?: string` (`'Show details'`)
    - `hideDetails?: string` (`'Hide details'`)
    - `closeAriaLabel?: string` (respaldo: `common.close` → `'Dismiss alert'`)

11. **`labels.drawer`** *(opcional — `CoDrawer`)*:
    - `closeAriaLabel?: string` (respaldo: `common.close` → `'Close panel'`)

12. **`labels.chipFilter`** *(opcional — `CoChipFilter`)*:
    - `clearLabel?: string` (respaldo: `common.clear` → `'Clear'`)

13. **`labels.stepper`** *(opcional — `CoStepper`)*:
    - `backLabel?: string` (respaldo: `common.back` → `'Back'`)
    - `nextLabel?: string` (respaldo: `common.next` → `'Next'`)
    - `finishLabel?: string` (respaldo: `common.finish` → `'Finish'`)
    - `optionalLabel?: string` (respaldo: `common.optional` → `'Optional'`)

14. **`labels.upload`** *(opcional — `CoUploadFile` y `CoUploadFileModal`)*:
    - `title?: string` (`'Upload files'`)
    - `dropzone?: string` (`'Drag files here or click to select'`)
    - `confirm?: string` (respaldo: `common.confirm` → `'Confirm files'`)
    - `cancel?: string` (respaldo: `common.cancel` → `'Cancel'`)
    - `preview?: string` (`'Preview file'`)
    - `success?: string` (`'Succeeded'`)
    - `failed?: string` (`'Failed'`)
    - `uploading?: string` (`'Uploading'`)

15. **`labels.table`** *(opcional — `CoTable` y `CoTableFilter`)*:
    - `noData?: string` (respaldo: `common.empty` → `'No data available'`)
    - `actionsAriaLabel?: string` (`'Row actions'`)
    - `filtersTitle?: string` (`'Filters'`)
    - `filterButton?: string` (`'Filter'`)
    - `clear?: string` (respaldo: `common.clear` → `'Clear'`)
    - `cancel?: string` (respaldo: `common.cancel` → `'Cancel'`)
    - `apply?: string` (respaldo: `common.apply` → `'Apply'`)

16. **`labels.forms`** *(opcional — `CoAutocomplete`, `CoCheckboxGroup`, `CoDatePicker`)*:
    - `noResults?: string` (respaldo: `common.noResults` → `'No matching options'`)
    - `clearAriaLabel?: string` (respaldo: `common.clear` → `'Clear selection'`)
    - `selectAll?: string` (respaldo: `common.selectAll` → `'Select all'`)
    - `rangeStart?: string` (`'Start'`)
    - `rangeEnd?: string` (`'End'`)

17. **`labels.charts`** *(opcional — `CoChartFrame`, `CoDataTable`, `CoPieChart`)*:
    - `loading?: string` (respaldo: `common.loading` → `'Loading chart data…'`)
    - `empty?: string` (respaldo: `common.empty` → `'No data available.'`)
    - `searchPlaceholder?: string` (respaldo: `common.search` → `'Filter rows…'`)
    - `centerLabel?: string` (`'Total'`)

18. **`labels.pipeline`** *(opcional — `CoPipeline`)*:
    - `retry?: string` (respaldo: `common.retry` → `'Retry'`)
    - `ariaLabel?: string` (`'Task pipeline progress'`)

19. **`labels.backgroundTasks`** *(opcional — `CoBackgroundTasksPanel`)*:
    - `title?: string` (`'Background tasks'`)
    - `empty?: string` (respaldo: `common.empty` → `'No background tasks yet.'`)

20. **`labels.image`** *(opcional — `CoImage`)*:
    - `downloadAriaLabel?: string` (`'Download image'`)

21. **`labels.appShell`** *(opcional — `CoAppShell`)*:
    - `expand?: string` (`'Expand sidebar'`)
    - `collapse?: string` (`'Collapse sidebar'`)
    - `menuAriaLabel?: string` (`'Open menu'`)
    - `navAriaLabel?: string` (`'Main navigation'`)

---

### 3.10 `brand` (`CoBrandConfig`)

Configura `co-brand-badge` (`CoBrandBadge`) cuando no recibe los inputs localmente.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `brandName` | `string` | No | `'Brand'` | Nombre de marca mostrado en el wordmark y `aria-label`. |
| `logoUrl` | `string` | No | `''` | URL del logotipo horizontal o lockup. |
| `isotypeUrl` | `string` | No | `''` | URL del isotipo compacto (si se omite, usa `logoUrl`). |
| `logoAlt` | `string` | No | `brandName` | Texto alternativo de la imagen del logotipo. |
| `prefix` | `string` | No | `''` | Prefijo superior opcional (ej. `'Operado por'`). |
| `description` | `string` | No | `''` | Descripción corta mostrada cuando `[showDescription]="true"`. |

---

### 3.11 `icon` (`CoIconConfig`)

Configura `co-icon` (`CoIcon`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `fontSet` | `'material-icons' \| 'material-icons-outlined' \| 'material-icons-round' \| 'material-icons-sharp' \| 'material-icons-two-tone' \| string` | No | `'material-icons-outlined'` | Familia de iconos de Angular Material. |
| `defaultSize` | `string` | No | `'1.25rem'` | Tamaño CSS por defecto del icono. |

---

### 3.12 `table` (`CoTableConfig`)

Configura `co-table` (`CoTable`) y `co-table-filter` (`CoTableFilter`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `defaultPageSize` | `number` | No | `pageSizeOptions[0]` o `10` | Filas por página cuando ni `config.pageSize` ni `tablePreferences` devuelven un valor. |
| `pageSizeOptions` | `readonly number[]` | No | `[10, 25, 50]` | Opciones del paginador cuando `config.sizeOptions` no se especifica. |
| `messageNoData` | `string` | No | `labels.table.noData` o `'No data available'` | Mensaje mostrado cuando la tabla no tiene filas. |
| `actionsAriaLabel` | `string` | No | `labels.table.actionsAriaLabel` o `'Row actions'` | Etiqueta ARIA del menú de acciones por fila. |
| `filterStorage` | `'session' \| 'local'` | No | `'session'` | Almacenamiento Web usado por `co-table-filter` cuando tiene `storageKey`. |
| `filterColumns` | `'auto' \| 1 \| 2` | No | `'auto'` | Distribución de columnas en el modal de filtros (`'auto'` usa 2 columnas con `>= 3` controles). |

---

### 3.13 `upload` (`CoUploadConfig`)

Configura `co-upload-file` (`CoUploadFile`) y `CoUploadFileModal`.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `maxSizeMb` | `number` | No | `10` | Tamaño máximo permitido por archivo en megabytes. |
| `allowPreview` | `boolean` | No | `false` *(en `co-upload-file`)* / `true` *(en `CoUploadFileModal`)* | Habilita el botón de vista previa antes de confirmar la carga. |
| `maxFiles` | `number \| null` | No | `null` | Límite máximo de archivos cuando `multiple` es `true` (`null` = ilimitado). |

---

### 3.14 `charts` (`CoChartsConfig`)

Configura `CoChartFrame`, `CoLineChart`, `CoAreaChart`, `CoBarChart`, `CoPieChart`, `CoHeatmapChart`, `CoScatterChart` y `CoDataTable`.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `colors` | `readonly string[]` | No | Paleta interna de tokens `--co-chart-color-*` | Lista de colores CSS usada en orden para las series. |
| `legend` | `{ readonly visible?: boolean; readonly position?: 'top' \| 'bottom' }` *(objeto anidado)* | No | `{ visible: true, position: 'top' }` *(en pie: `'bottom'`)* | Configuración por defecto de la leyenda. |
| `tooltip` | `boolean` | No | `true` | Habilita o deshabilita el tooltip interactivo flotante. |
| `maxPoints` | `number` | No | `240` | Umbral de downsampling LTTB para `CoLineChart` y `CoAreaChart`. |
| `loadingMessage` | `string` | No | `labels.charts.loading` o `'Loading chart data…'` | Texto mostrado durante `[loading]="true"`. |
| `emptyMessage` | `string` | No | `labels.charts.empty` o `'No data available.'` | Texto mostrado durante `[empty]="true"`. |

#### Objeto anidado `charts.legend`

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `visible` | `boolean` | No | `true` | Muestra u oculta la leyenda. |
| `position` | `'top' \| 'bottom'` | No | `'top'` *(pie: `'bottom'`)* | Ubicación de la leyenda dentro de `co-chart-frame`. |

---

### 3.15 `colorPicker` (`CoColorPickerConfig`)

Configura `co-color-picker` (`CoColorPicker`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `presets` | `readonly string[]` | No | Paleta por defecto de 12 colores | Lista de colores HEX mostrados como muestras rápidas. |
| `variant` | `'pill' \| 'field'` | No | `'pill'` | Presentación del disparador (`'pill'` compacto o `'field'` campo de formulario). |
| `showHex` | `boolean` | No | `true` | Muestra el código HEX junto al swatch en modo `'pill'`. |
| `showPresets` | `boolean` | No | `true` | Muestra la grilla de muestras rápidas dentro del popover. |
| `showEyedropper` | `boolean` | No | `true` | Muestra el botón cuentagotas cuando el navegador soporta `EyeDropper`. |

---

### 3.16 `media` (`CoMediaConfig`)

Configura `CoVideoPlayerComponent`, `CoVideoPlaylistComponent` y `CoAudioPlayerComponent`.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `adapters` | `readonly unknown[]` *(instancias de `MediaProtocolAdapter`)* | No | Adaptador HTML5 nativo | Adaptadores globales (ej. `createHlsJsAdapter()`, `createShakaAdapter()`, `WebRtcWhepAdapter`). |
| `labels` | `Readonly<Record<string, string \| undefined>>` *(compatible con `CoPlayerLabels`)* | No | `{}` | Etiquetas globales de los controles; se fusionan con `[labels]` local (el local sobreescribe cada clave). |
| `playbackRates` | `readonly number[]` | No | `[0.75, 1, 1.25, 1.5, 2]` | Velocidades de reproducción disponibles. |
| `liveOptions` | `CoMediaLiveOptionsConfig` *(objeto anidado)* | No | Valores internos de `MediaPlaybackCore` | Opciones de reconexión automática y ventana DVR para streams en vivo. |
| `livePosition` | `'top-right' \| 'top-left' \| 'bottom-controls'` | No | `'top-right'` | Posición de la insignia LIVE / LIVE DVR en `co-video-player`. |
| `liveColor` | `string \| null` | No | `null` | Color CSS personalizado para la insignia LIVE y el indicador "Ir al vivo". |
| `posterUrl` | `string` | No | `''` | Imagen póster por defecto para `co-video-player`. |
| `controlsList` | `string \| null` | No | `null` | Atributo HTML `controlsList` aplicado a `<video>` / `<audio>` (ej. `'nodownload'`). |
| `disablePictureInPicture` | `boolean` | No | `false` | Deshabilita Picture-in-Picture en `co-video-player`. |
| `disableRemotePlayback` | `boolean` | No | `false` | Añade `disableRemotePlayback` al elemento `<video>`. |

#### Objeto anidado `media.liveOptions` (`CoMediaLiveOptionsConfig`)

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `autoReconnect` | `boolean` | No | Reintenta reconectar automáticamente ante caídas del stream LIVE. |
| `maxReconnectAttempts` | `number` | No | Número máximo de reintentos consecutivos de reconexión. |
| `reconnectBaseDelayMs` | `number` | No | Retardo base en milisegundos para el backoff exponencial. |
| `liveEdgeThresholdSeconds` | `number` | No | Umbral en segundos para considerar que el reproductor está en el borde en vivo. |
| `minDvrWindowSeconds` | `number` | No | Ventana mínima seekable en segundos para clasificar un stream como `live-dvr`. |

#### Claves soportadas en `media.labels` (`CoPlayerLabels` — todas opcionales)

`live`, `liveDvr`, `buffering`, `reconnecting`, `play`, `pause`, `pauseDisabled`, `stop`, `rewind`, `forward`, `previous`, `next`, `shuffle`, `repeat`, `goLive`, `mute`, `unmute`, `volume`, `playbackSpeed`, `subtitlesEnable`, `subtitlesDisable`, `subtitlesUnavailable`, `quality`, `fullscreenEnter`, `fullscreenExit`, `expandToBar`, `collapseToCard`, `pinBar`, `unpinBar`, `playlist`, `playlistEmpty`, `played`, `moveUp`, `moveDown`, `removeItem`, `position`.

---

### 3.17 `appShell` (`CoAppShellConfig`)

Configura los valores globales por defecto de `co-app-shell` (`CoAppShell`).

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `collapseButtonPosition` | `'topbar' \| 'sidebar'` | No | `'topbar'` | Ubicación por defecto del botón de colapsar/expandir la barra lateral. |
| `expandOnHover` | `boolean` | No | `false` | Expande temporalmente el sidebar colapsado al pasar el cursor en escritorio. |
| `hoverExpandMode` | `'overlay' \| 'push'` | No | `'overlay'` | Modo de expansión al hover: superpuesto (`'overlay'`) o desplazando el contenido (`'push'`). |
| `hoverDelayMs` | `number` | No | `60` | Retardo en milisegundos al abrir/cerrar por hover. |
| `hideFooterWhenCollapsed` | `boolean` | No | `false` | Oculta automáticamente el pie del sidebar cuando está colapsado. |
| `navOverflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'y'` | Control de ejes de scroll del área de navegación lateral. |
| `contentOverflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'y'` | Control de ejes de scroll del contenedor principal de contenido. |
| `navHideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Oculta visualmente las barras de scroll del sidebar manteniendo el desplazamiento activo. |
| `contentHideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Oculta visualmente las barras de scroll del área de contenido manteniendo el desplazamiento activo. |
| `stickyTopbar` | `boolean` | No | `true` | Mantiene fija la barra superior al desplazarse. |
| `persistNavState` | `boolean` | No | `false` | Persiste el estado colapsado/submenús abiertos en `sessionStorage`. |

---

### 3.18 `modal` (`CoModalGlobalConfig`)

Configura los valores globales por defecto de `CoModalService`, `CoModalHost` y `<co-modal-shell>` (`@co-company/angular/components/modals`). Comparte el mismo token (`CO_MODAL_CONFIG`) que `provideCoModal()`.

| Propiedad | Tipo | Obligatoria | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `defaultSize` | `'auto' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | No | `'auto'` | Ancho responsivo predefinido cuando `open()` no indica `size` ni `width`. |
| `padding` | `'none' \| 'compact' \| 'normal'` | No | `'normal'` | Espaciado interno del cuerpo del modal. |
| `position` | `'center' \| 'top'` | No | `'center'` | Alineación vertical en el viewport. |
| `scrollable` | `'auto' \| 'never'` | No | `'auto'` | `'auto'` habilita scroll solo si supera `maxHeight`; `'never'` desactiva barras. |
| `overflow` | `'none' \| 'x' \| 'y' \| 'both' \| 'auto'` | No | `'auto'` | Control granular de ejes de scroll (tiene prioridad sobre `scrollable`). |
| `hideScrollbar` | `'none' \| 'x' \| 'y' \| 'both'` | No | `'none'` | Oculta visualmente las barras de scroll en X, Y o ambos ejes manteniendo el desplazamiento activo. |
| `backdropBlur` | `boolean` | No | `true` | Aplica desenfoque sutil sobre el fondo detrás del modal. |
| `closable` | `boolean` | No | `true` | Permite cerrar con clic fuera del modal, tecla `Escape` o botón `X`. |
| `maxHeight` | `string` | No | `'92dvh'` | Altura máxima CSS del contenedor del modal. |

---

## 4. Ejemplo completo en `app.config.ts`

```ts
import { type ApplicationConfig } from '@angular/core';
import { CO_LABELS_ES, provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      theme: {
        storageKey: 'mi-app-tema',
        defaultPreference: 'system',
      },
      seo: {
        appName: 'Mi Plataforma', // obligatorio si se incluye `seo`
        publicUrl: 'https://miplataforma.com',
      },
      locale: {
        locale: 'es-CO',
        timeZone: 'America/Bogota',
        bytesDecimals: 2,
      },
      labels: {
        ...CO_LABELS_ES,
        table: { ...CO_LABELS_ES.table, noData: 'No hay resultados.' },
      },
      brand: {
        brandName: 'Mi Plataforma',
        prefix: 'Operado por',
        logoUrl: '/assets/logo.svg',
      },
      icon: {
        fontSet: 'material-icons-outlined',
        defaultSize: '1.25rem',
      },
      toast: {
        appearance: 'soft',
        position: { horizontal: 'end', vertical: 'top' }, // ambos obligatorios si se incluye `position`
        durationMs: 4000,
      },
      image: {
        fallbackSrc: '/assets/placeholder.webp',
        fallbackText: 'Imagen no disponible',
        aspectRatio: 'auto',
        objectFit: 'cover',
        loading: 'lazy',
      },
      table: {
        defaultPageSize: 25,
        pageSizeOptions: [10, 25, 50, 100],
        filterStorage: 'session',
        filterColumns: 'auto',
      },
      upload: {
        maxSizeMb: 50,
        allowPreview: true,
        maxFiles: 10,
      },
      charts: {
        colors: ['#1652cc', '#15803d', '#b45309', '#c91d26'],
        legend: { visible: true, position: 'bottom' },
        tooltip: true,
        maxPoints: 300,
      },
      colorPicker: {
        variant: 'pill',
        showHex: true,
        showPresets: true,
        presets: ['#1652cc', '#15803d', '#b45309', '#c91d26'],
      },
      media: {
        livePosition: 'top-right',
        liveColor: '#e11d48',
        playbackRates: [0.75, 1, 1.25, 1.5, 2],
        liveOptions: {
          autoReconnect: true,
          maxReconnectAttempts: 5,
          reconnectBaseDelayMs: 1000,
        },
        labels: {
          live: 'EN VIVO',
          play: 'Reproducir',
          pause: 'Pausar',
        },
      },
      appShell: {
        collapseButtonPosition: 'topbar',
        navOverflow: 'both',
        contentOverflow: 'both',
        navHideScrollbar: 'both',
        contentHideScrollbar: 'both',
      },
      modal: {
        defaultSize: 'auto',
        overflow: 'both',
        hideScrollbar: 'both',
        backdropBlur: true,
      },
    }),
  ],
};
```
