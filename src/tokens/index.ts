import { InjectionToken, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import type {
  CoAppShellConfig,
  CoModalGlobalConfig,
  CoToastConfig,
  ErrorMessages,
  IconFontSet,
  ThemePreference,
  ToastVariant,
} from '../types';

export * from './color.utils';

export interface CoThemeConfig {
  readonly storageKey?: string;
  readonly transitionClass?: string;
  readonly fallbackClass?: string;
  readonly defaultPreference?: ThemePreference;
}

export interface CoSeoConfig {
  readonly appName: string;
  readonly publicUrl?: string;
  readonly jsonLdScriptId?: string;
}

export interface CoTablePreferencesAdapter {
  getPageSize(): number | undefined;
  setPageSize(size: number): void;
}

export interface CoClipboardNotifier {
  notify(message: string, variant: ToastVariant): void;
}

export type CoImageAspectRatioConfig =
  | '1 / 1'
  | '4 / 3'
  | '3 / 2'
  | '16 / 9'
  | '21 / 9'
  | '3 / 4'
  | '2 / 3'
  | '9 / 16'
  | 'auto';

export type CoImageObjectFitConfig = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';

export interface CoImageConfig {
  /** Global secondary fallback image URL applied to `co-image` instances when `fallbackSrc` is not explicitly provided. */
  readonly fallbackSrc?: string | null;
  /** Global fallback text displayed when primary and secondary images fail and `fallbackText` is not explicitly provided. */
  readonly fallbackText?: string;
  /** Global default aspect ratio for `co-image` (default: `'auto'`). */
  readonly aspectRatio?: CoImageAspectRatioConfig;
  /** Global default `object-fit` mode for `co-image` (default: `'cover'`). */
  readonly objectFit?: CoImageObjectFitConfig;
  /** Global default for `NgOptimizedImage` integration (default: `true`). */
  readonly optimized?: boolean;
  /** Global default native loading strategy (default: `'lazy'`). */
  readonly loading?: 'lazy' | 'eager' | 'auto';
  /** Global default load timeout in milliseconds (default: `null`). */
  readonly timeoutMs?: number | null;
  /** Global default client-side deterrence preset (default: `false`). */
  readonly protected?: boolean;
  /** Global default accessible label for the floating download button. */
  readonly downloadAriaLabel?: string;
}

export interface CoLocaleConfig {
  /** Default BCP 47 locale tag used by `coDateTime` and other locale-aware utilities (e.g. `'es-CO'`, `'en-US'`). */
  readonly locale?: string;
  /** Default IANA time zone identifier used by `coDateTime` (e.g. `'America/Bogota'`, `'UTC'`). */
  readonly timeZone?: string;
  /** Default number of decimal places for `coBytes` pipe (default: `1`). */
  readonly bytesDecimals?: number;
}

export interface CoBrandConfig {
  /** Brand display name used by `co-brand-badge` when `[brandName]` is omitted. */
  readonly brandName?: string;
  /** Horizontal logo image URL used by `co-brand-badge`. */
  readonly logoUrl?: string;
  /** Compact isotype image URL used by `co-brand-badge`. */
  readonly isotypeUrl?: string;
  /** Accessible alt text for the brand logo. */
  readonly logoAlt?: string;
  /** Optional prefix shown above/before the brand badge (e.g. `'Operated by'`). */
  readonly prefix?: string;
  /** Optional short brand description. */
  readonly description?: string;
}

export interface CoIconConfig {
  /** Default Material icon font set for `co-icon` (default: `'material-icons-outlined'`). */
  readonly fontSet?: IconFontSet;
  /** Default CSS size for `co-icon` (default: `'1.125rem'`). */
  readonly defaultSize?: string;
}

export interface CoLabelsConfig {
  readonly common?: {
    readonly confirm?: string;
    readonly cancel?: string;
    readonly close?: string;
    readonly clear?: string;
    readonly apply?: string;
    readonly retry?: string;
    readonly loading?: string;
    readonly empty?: string;
    readonly error?: string;
    readonly back?: string;
    readonly next?: string;
    readonly finish?: string;
    readonly optional?: string;
    readonly search?: string;
    readonly noResults?: string;
    readonly selectAll?: string;
  };
  readonly modal?: {
    readonly confirmText?: string;
    readonly cancelText?: string;
  };
  readonly documentViewer?: {
    readonly open?: string;
    readonly download?: string;
    readonly close?: string;
    readonly loading?: string;
    readonly errorTitle?: string;
    readonly zoomIn?: string;
    readonly zoomOut?: string;
    readonly resetZoom?: string;
    readonly fitToScreen?: string;
  };
  readonly themeToggle?: {
    readonly switchToLight?: string;
    readonly switchToDark?: string;
  };
  readonly copyButton?: {
    readonly label?: string;
    readonly copiedLabel?: string;
    readonly notifyMessage?: string;
  };
  readonly searchInput?: {
    readonly placeholder?: string;
    readonly ariaLabel?: string;
    readonly clearAriaLabel?: string;
  };
  readonly statePanel?: {
    readonly loading?: string;
    readonly empty?: string;
    readonly error?: string;
  };
  readonly loadingScreen?: {
    readonly label?: string;
  };
  readonly pageHeader?: {
    readonly rootLabel?: string;
    readonly rootPath?: string;
    readonly navAriaLabel?: string;
  };
  readonly alert?: {
    readonly showDetails?: string;
    readonly hideDetails?: string;
    readonly closeAriaLabel?: string;
  };
  readonly drawer?: {
    readonly closeAriaLabel?: string;
  };
  readonly chipFilter?: {
    readonly clearLabel?: string;
  };
  readonly stepper?: {
    readonly backLabel?: string;
    readonly nextLabel?: string;
    readonly finishLabel?: string;
    readonly optionalLabel?: string;
  };
  readonly upload?: {
    readonly title?: string;
    readonly dropzone?: string;
    readonly confirm?: string;
    readonly cancel?: string;
    readonly preview?: string;
    readonly success?: string;
    readonly failed?: string;
    readonly uploading?: string;
  };
  readonly table?: {
    readonly noData?: string;
    readonly actionsAriaLabel?: string;
    readonly filtersTitle?: string;
    readonly filterButton?: string;
    readonly clear?: string;
    readonly cancel?: string;
    readonly apply?: string;
  };
  readonly forms?: {
    readonly noResults?: string;
    readonly clearAriaLabel?: string;
    readonly selectAll?: string;
    readonly rangeStart?: string;
    readonly rangeEnd?: string;
  };
  readonly charts?: {
    readonly loading?: string;
    readonly empty?: string;
    readonly searchPlaceholder?: string;
    readonly centerLabel?: string;
  };
  readonly pipeline?: {
    readonly retry?: string;
    readonly ariaLabel?: string;
  };
  readonly backgroundTasks?: {
    readonly title?: string;
    readonly empty?: string;
  };
  readonly image?: {
    readonly downloadAriaLabel?: string;
  };
  readonly appShell?: {
    readonly expand?: string;
    readonly collapse?: string;
    readonly menuAriaLabel?: string;
    readonly navAriaLabel?: string;
  };
}

/** Ready-to-use English UI label preset for `CO_LABELS_CONFIG`. */
export const CO_LABELS_EN: CoLabelsConfig = {
  common: {
    confirm: 'Confirm',
    cancel: 'Cancel',
    close: 'Close',
    clear: 'Clear',
    apply: 'Apply',
    retry: 'Retry',
    loading: 'Loading...',
    empty: 'No data available.',
    error: 'An error occurred.',
    back: 'Back',
    next: 'Next',
    finish: 'Finish',
    optional: 'Optional',
    search: 'Search...',
    noResults: 'No results found',
    selectAll: 'Select all',
  },
  modal: { confirmText: 'Confirm', cancelText: 'Cancel' },
  documentViewer: {
    open: 'Open',
    download: 'Download',
    close: 'Close',
    loading: 'Loading document...',
    errorTitle: 'Could not load document',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetZoom: 'Reset zoom',
    fitToScreen: 'Fit to screen',
  },
  themeToggle: { switchToLight: 'Switch to light theme', switchToDark: 'Switch to dark theme' },
  copyButton: { label: 'Copy', copiedLabel: 'Copied', notifyMessage: 'Copied to clipboard' },
  searchInput: { placeholder: 'Search...', ariaLabel: 'Search', clearAriaLabel: 'Clear search' },
  statePanel: {
    loading: 'Loading...',
    empty: 'No records found.',
    error: 'Something went wrong.',
  },
  loadingScreen: { label: 'Loading...' },
  pageHeader: { rootLabel: 'Home', rootPath: '/', navAriaLabel: 'Breadcrumb' },
  alert: { showDetails: 'Show details', hideDetails: 'Hide details', closeAriaLabel: 'Close alert' },
  drawer: { closeAriaLabel: 'Close panel' },
  chipFilter: { clearLabel: 'Clear' },
  stepper: { backLabel: 'Back', nextLabel: 'Next', finishLabel: 'Finish', optionalLabel: 'Optional' },
  upload: {
    title: 'Upload file',
    dropzone: 'Drag files here or click to browse',
    confirm: 'Upload',
    cancel: 'Cancel',
    preview: 'Preview',
    success: 'Uploaded',
    failed: 'Failed',
    uploading: 'Uploading...',
  },
  table: {
    noData: 'No data available',
    actionsAriaLabel: 'Row actions',
    filtersTitle: 'Filters',
    filterButton: 'Filter',
    clear: 'Clear',
    cancel: 'Cancel',
    apply: 'Apply',
  },
  forms: {
    noResults: 'No results found',
    clearAriaLabel: 'Clear selection',
    selectAll: 'Select all',
    rangeStart: 'Start date',
    rangeEnd: 'End date',
  },
  charts: {
    loading: 'Loading chart...',
    empty: 'No data to display',
    searchPlaceholder: 'Search...',
    centerLabel: 'Total',
  },
  pipeline: { retry: 'Retry', ariaLabel: 'Pipeline progress' },
  backgroundTasks: { title: 'Background tasks', empty: 'No active tasks' },
  image: { downloadAriaLabel: 'Download image' },
  appShell: {
    expand: 'Expand',
    collapse: 'Collapse',
    menuAriaLabel: 'Toggle navigation menu',
    navAriaLabel: 'Primary navigation',
  },
};

/** Ready-to-use Spanish UI label preset for `CO_LABELS_CONFIG`. */
export const CO_LABELS_ES: CoLabelsConfig = {
  common: {
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    close: 'Cerrar',
    clear: 'Limpiar',
    apply: 'Aplicar',
    retry: 'Reintentar',
    loading: 'Cargando...',
    empty: 'No hay datos disponibles.',
    error: 'Ocurrió un error.',
    back: 'Atrás',
    next: 'Siguiente',
    finish: 'Finalizar',
    optional: 'Opcional',
    search: 'Buscar...',
    noResults: 'Sin resultados',
    selectAll: 'Seleccionar todo',
  },
  modal: { confirmText: 'Confirmar', cancelText: 'Cancelar' },
  documentViewer: {
    open: 'Abrir',
    download: 'Descargar',
    close: 'Cerrar',
    loading: 'Cargando documento...',
    errorTitle: 'No se pudo cargar el documento',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    resetZoom: 'Restablecer zoom',
    fitToScreen: 'Ajustar a pantalla',
  },
  themeToggle: { switchToLight: 'Cambiar a tema claro', switchToDark: 'Cambiar a tema oscuro' },
  copyButton: { label: 'Copiar', copiedLabel: 'Copiado', notifyMessage: 'Copiado al portapapeles' },
  searchInput: {
    placeholder: 'Buscar...',
    ariaLabel: 'Buscar',
    clearAriaLabel: 'Limpiar búsqueda',
  },
  statePanel: {
    loading: 'Cargando...',
    empty: 'No se encontraron registros.',
    error: 'Ocurrió un error inesperado.',
  },
  loadingScreen: { label: 'Cargando...' },
  pageHeader: { rootLabel: 'Inicio', rootPath: '/', navAriaLabel: 'Ruta de navegación' },
  alert: {
    showDetails: 'Ver detalles',
    hideDetails: 'Ocultar detalles',
    closeAriaLabel: 'Cerrar alerta',
  },
  drawer: { closeAriaLabel: 'Cerrar panel' },
  chipFilter: { clearLabel: 'Limpiar' },
  stepper: {
    backLabel: 'Atrás',
    nextLabel: 'Siguiente',
    finishLabel: 'Finalizar',
    optionalLabel: 'Opcional',
  },
  upload: {
    title: 'Subir archivo',
    dropzone: 'Arrastra archivos aquí o haz clic para seleccionar',
    confirm: 'Subir',
    cancel: 'Cancelar',
    preview: 'Vista previa',
    success: 'Completado',
    failed: 'Error',
    uploading: 'Subiendo...',
  },
  table: {
    noData: 'No hay datos disponibles',
    actionsAriaLabel: 'Acciones de fila',
    filtersTitle: 'Filtros',
    filterButton: 'Filtrar',
    clear: 'Limpiar',
    cancel: 'Cancelar',
    apply: 'Aplicar',
  },
  forms: {
    noResults: 'Sin resultados',
    clearAriaLabel: 'Limpiar selección',
    selectAll: 'Seleccionar todo',
    rangeStart: 'Fecha inicial',
    rangeEnd: 'Fecha final',
  },
  charts: {
    loading: 'Cargando gráfico...',
    empty: 'Sin datos para mostrar',
    searchPlaceholder: 'Buscar...',
    centerLabel: 'Total',
  },
  pipeline: { retry: 'Reintentar', ariaLabel: 'Progreso del proceso' },
  backgroundTasks: { title: 'Tareas en segundo plano', empty: 'Sin tareas activas' },
  image: { downloadAriaLabel: 'Descargar imagen' },
  appShell: {
    expand: 'Expandir',
    collapse: 'Contraer',
    menuAriaLabel: 'Alternar menú de navegación',
    navAriaLabel: 'Navegación principal',
  },
};

export interface CoTableConfig {
  /** Default rows per page when neither `tablePreferences` nor `[config.pageSize]` sets one. */
  readonly defaultPageSize?: number;
  /** Default page size options for the table paginator. */
  readonly pageSizeOptions?: readonly number[];
  /** Default empty-state message when `[config.messageNoData]` is omitted. */
  readonly messageNoData?: string;
  /** Default accessible label for row action menus. */
  readonly actionsAriaLabel?: string;
  /** Default browser storage backend for `co-table-filter` (`'session'` | `'local'`). */
  readonly filterStorage?: 'session' | 'local';
  /** Default column layout for `co-table-filter` (`'auto'` | `1` | `2`). */
  readonly filterColumns?: 'auto' | 1 | 2;
}

export interface CoUploadConfig {
  /** Default maximum file size in megabytes for `co-upload-file` and `CoUploadFileModal`. */
  readonly maxSizeMb?: number;
  /** Default flag enabling built-in file preview before submission. */
  readonly allowPreview?: boolean;
  /** Default maximum number of files when `multiple` is enabled (`null` = unlimited). */
  readonly maxFiles?: number | null;
}

export interface CoChartsConfig {
  /** Global default color palette for all `co-*` chart components. */
  readonly colors?: readonly string[];
  /** Global default legend visibility and position. */
  readonly legend?: { readonly visible?: boolean; readonly position?: 'top' | 'bottom' };
  /** Global default interactive tooltip toggle. */
  readonly tooltip?: boolean;
  /** Global default downsampling threshold for line/area charts. */
  readonly maxPoints?: number;
  /** Global default loading message for `co-chart-frame`. */
  readonly loadingMessage?: string;
  /** Global default empty-state message for `co-chart-frame`. */
  readonly emptyMessage?: string;
}

export interface CoColorPickerConfig {
  /** Global default color swatch presets for `co-color-picker`. */
  readonly presets?: readonly string[];
  /** Global default visual variant (`'pill'` | `'field'`). */
  readonly variant?: 'pill' | 'field';
  /** Global default visibility for the HEX text input. */
  readonly showHex?: boolean;
  /** Global default visibility for preset swatches. */
  readonly showPresets?: boolean;
  /** Global default visibility for the EyeDropper button. */
  readonly showEyedropper?: boolean;
}

export type CoMediaLivePosition = 'top-right' | 'top-left' | 'bottom-controls';

export interface CoMediaLiveOptionsConfig {
  readonly autoReconnect?: boolean;
  readonly maxReconnectAttempts?: number;
  readonly reconnectBaseDelayMs?: number;
  readonly liveEdgeThresholdSeconds?: number;
  readonly minDvrWindowSeconds?: number;
}

export interface CoMediaConfig {
  /** Global protocol adapters (e.g. HLS, DASH, WebRTC, YouTube) used by video and audio players. */
  readonly adapters?: readonly unknown[];
  /** Global player UI labels merged with component-level `[labels]`. */
  readonly labels?: Readonly<Record<string, string | undefined>>;
  /** Global playback speed options (default: `[0.75, 1, 1.25, 1.5, 2]`). */
  readonly playbackRates?: readonly number[];
  /** Global live streaming reconnection and DVR window options. */
  readonly liveOptions?: CoMediaLiveOptionsConfig;
  /** Global default LIVE badge placement in `co-video-player`. */
  readonly livePosition?: CoMediaLivePosition;
  /** Global default CSS color for the LIVE badge and Go Live indicator. */
  readonly liveColor?: string | null;
  /** Global default poster image URL for `co-video-player`. */
  readonly posterUrl?: string;
  /** Global default `controlsList` attribute for `<video>` / `<audio>`. */
  readonly controlsList?: string | null;
  /** Global default `disablePictureInPicture` flag for `co-video-player`. */
  readonly disablePictureInPicture?: boolean;
  /** Global default `disableRemotePlayback` flag for media players. */
  readonly disableRemotePlayback?: boolean;
}

export const CO_THEME_CONFIG = new InjectionToken<CoThemeConfig>('CO_THEME_CONFIG');

export const CO_SEO_CONFIG = new InjectionToken<CoSeoConfig>('CO_SEO_CONFIG');

export const CO_FORM_ERROR_MESSAGES = new InjectionToken<ErrorMessages>('CO_FORM_ERROR_MESSAGES');

export const CO_TABLE_PREFERENCES = new InjectionToken<CoTablePreferencesAdapter>(
  'CO_TABLE_PREFERENCES',
);

export const CO_CLIPBOARD_NOTIFIER = new InjectionToken<CoClipboardNotifier>(
  'CO_CLIPBOARD_NOTIFIER',
);

export const CO_IMAGE_CONFIG = new InjectionToken<CoImageConfig>('CO_IMAGE_CONFIG');

/** Injection token for configuring default toast appearance, position, duration, and labels. */
export const CO_TOAST_CONFIG = new InjectionToken<CoToastConfig>('CO_TOAST_CONFIG');

/** Injection token for configuring default locale, time zone, and byte formatting decimals. */
export const CO_LOCALE_CONFIG = new InjectionToken<CoLocaleConfig>('CO_LOCALE_CONFIG');

/** Injection token for centralizing UI/i18n labels across `@co-company/angular` components. */
export const CO_LABELS_CONFIG = new InjectionToken<CoLabelsConfig>('CO_LABELS_CONFIG');

/** Injection token for configuring default brand identity metadata for `co-brand-badge`. */
export const CO_BRAND_CONFIG = new InjectionToken<CoBrandConfig>('CO_BRAND_CONFIG');

/** Injection token for configuring default icon font set and size for `co-icon`. */
export const CO_ICON_CONFIG = new InjectionToken<CoIconConfig>('CO_ICON_CONFIG');

/** Injection token for configuring default table pagination, labels, and filter layout. */
export const CO_TABLE_CONFIG = new InjectionToken<CoTableConfig>('CO_TABLE_CONFIG');

/** Injection token for configuring default file upload size limits, max files, and preview. */
export const CO_UPLOAD_CONFIG = new InjectionToken<CoUploadConfig>('CO_UPLOAD_CONFIG');

/** Injection token for configuring default chart colors, legend, tooltip, and messages. */
export const CO_CHARTS_CONFIG = new InjectionToken<CoChartsConfig>('CO_CHARTS_CONFIG');

/** Injection token for configuring default `co-color-picker` presets, variant, and controls. */
export const CO_COLOR_PICKER_CONFIG = new InjectionToken<CoColorPickerConfig>(
  'CO_COLOR_PICKER_CONFIG',
);

/** Injection token for configuring global media adapters, labels, playback rates, and live defaults. */
export const CO_MEDIA_CONFIG = new InjectionToken<CoMediaConfig>('CO_MEDIA_CONFIG');

/** Injection token for configuring default size, padding, backdrop blur, and behavior for `CoModalService`. */
export const CO_MODAL_CONFIG = new InjectionToken<CoModalGlobalConfig>('CO_MODAL_CONFIG');

/** Injection token for configuring default `CoAppShell` collapse button position, hover expand, and overflow axes. */
export const CO_APP_SHELL_CONFIG = new InjectionToken<CoAppShellConfig>('CO_APP_SHELL_CONFIG');

export interface CoAngularProviderOptions {
  readonly theme?: CoThemeConfig;
  readonly seo?: CoSeoConfig;
  readonly formErrorMessages?: ErrorMessages;
  readonly tablePreferences?: CoTablePreferencesAdapter;
  readonly clipboardNotifier?: CoClipboardNotifier;
  readonly image?: CoImageConfig;
  readonly toast?: CoToastConfig;
  readonly locale?: CoLocaleConfig;
  readonly labels?: CoLabelsConfig;
  readonly brand?: CoBrandConfig;
  readonly icon?: CoIconConfig;
  readonly table?: CoTableConfig;
  readonly upload?: CoUploadConfig;
  readonly charts?: CoChartsConfig;
  readonly colorPicker?: CoColorPickerConfig;
  readonly media?: CoMediaConfig;
  readonly modal?: CoModalGlobalConfig;
  readonly appShell?: CoAppShellConfig;
}

/**
 * Convenience provider helper to configure `@co-company/angular` DI tokens at app bootstrap.
 */
export function provideCoAngular(options: CoAngularProviderOptions = {}): EnvironmentProviders {
  const providers = [];
  if (options.theme) {
    providers.push({ provide: CO_THEME_CONFIG, useValue: options.theme });
  }
  if (options.seo) {
    providers.push({ provide: CO_SEO_CONFIG, useValue: options.seo });
  }
  if (options.formErrorMessages) {
    providers.push({ provide: CO_FORM_ERROR_MESSAGES, useValue: options.formErrorMessages });
  }
  if (options.tablePreferences) {
    providers.push({ provide: CO_TABLE_PREFERENCES, useValue: options.tablePreferences });
  }
  if (options.clipboardNotifier) {
    providers.push({ provide: CO_CLIPBOARD_NOTIFIER, useValue: options.clipboardNotifier });
  }
  if (options.image) {
    providers.push({ provide: CO_IMAGE_CONFIG, useValue: options.image });
  }
  if (options.toast) {
    providers.push({ provide: CO_TOAST_CONFIG, useValue: options.toast });
  }
  if (options.locale) {
    providers.push({ provide: CO_LOCALE_CONFIG, useValue: options.locale });
  }
  if (options.labels) {
    providers.push({ provide: CO_LABELS_CONFIG, useValue: options.labels });
  }
  if (options.brand) {
    providers.push({ provide: CO_BRAND_CONFIG, useValue: options.brand });
  }
  if (options.icon) {
    providers.push({ provide: CO_ICON_CONFIG, useValue: options.icon });
  }
  if (options.table) {
    providers.push({ provide: CO_TABLE_CONFIG, useValue: options.table });
  }
  if (options.upload) {
    providers.push({ provide: CO_UPLOAD_CONFIG, useValue: options.upload });
  }
  if (options.charts) {
    providers.push({ provide: CO_CHARTS_CONFIG, useValue: options.charts });
  }
  if (options.colorPicker) {
    providers.push({ provide: CO_COLOR_PICKER_CONFIG, useValue: options.colorPicker });
  }
  if (options.media) {
    providers.push({ provide: CO_MEDIA_CONFIG, useValue: options.media });
  }
  if (options.modal) {
    providers.push({ provide: CO_MODAL_CONFIG, useValue: options.modal });
  }
  if (options.appShell) {
    providers.push({ provide: CO_APP_SHELL_CONFIG, useValue: options.appShell });
  }
  return makeEnvironmentProviders(providers);
}
