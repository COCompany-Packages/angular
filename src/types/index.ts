import type { Type } from '@angular/core';
import type { ValidationErrors } from '@angular/forms';
import type { MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';

export type IconFontSet =
  | 'material-icons'
  | 'material-icons-outlined'
  | 'material-icons-round'
  | 'material-icons-sharp'
  | 'material-icons-two-tone'
  | (string & {});

export type MaterialIcon =
  | 'add'
  | 'arrow_back'
  | 'arrow_forward'
  | 'calendar_today'
  | 'check'
  | 'check_circle'
  | 'chevron_left'
  | 'chevron_right'
  | 'close'
  | 'closed_caption'
  | 'cloud_upload'
  | 'content_copy'
  | 'dark_mode'
  | 'delete'
  | 'description'
  | 'download'
  | 'edit'
  | 'error'
  | 'error_outline'
  | 'expand_less'
  | 'expand_more'
  | 'filter_list'
  | 'forward_10'
  | 'fullscreen'
  | 'fullscreen_exit'
  | 'graphic_eq'
  | 'home'
  | 'inbox'
  | 'info'
  | 'light_mode'
  | 'live_tv'
  | 'menu'
  | 'more_vert'
  | 'open_in_new'
  | 'pause'
  | 'play_arrow'
  | 'radio'
  | 'refresh'
  | 'replay_10'
  | 'search'
  | 'settings'
  | 'speed'
  | 'stop'
  | 'subtitles'
  | 'tune'
  | 'upload_file'
  | 'visibility'
  | 'visibility_off'
  | 'volume_down'
  | 'volume_mute'
  | 'volume_off'
  | 'volume_up'
  | 'warning'
  | (string & {});

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error' | 'live';

export type StatePanelMode = 'loading' | 'empty' | 'error';

export type CoBrandLogoVariant = 'horizontal' | 'lockup' | 'isotype';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeTransitionOrigin {
  readonly x: number;
  readonly y: number;
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly path?: string;
}

export interface SeoMetadata {
  readonly title: string;
  readonly description: string;
  readonly path?: string;
  readonly noIndex?: boolean;
  readonly jsonLd?: Record<string, unknown>;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export type ToastAppearance = 'accent-left' | 'soft' | 'minimal' | 'solid';

export interface ToastPosition {
  readonly horizontal: MatSnackBarHorizontalPosition;
  readonly vertical: MatSnackBarVerticalPosition;
}

export interface CoToastConfig {
  /** Default visual style for all toasts (`'accent-left'`, `'soft'`, `'minimal'`, `'solid'`). */
  readonly appearance?: ToastAppearance;
  /** Default viewport position. */
  readonly position?: ToastPosition;
  /** Default duration in ms for simple toasts (default: `5000`). */
  readonly durationMs?: number;
  /** Default duration in ms for detailed toasts (default: `6000`). */
  readonly detailedDurationMs?: number;
  /** Default accessible label for the close button. */
  readonly closeAriaLabel?: string;
  /** Default prefix before `source` in detailed toasts (default: `'Source:'`). */
  readonly sourcePrefix?: string;
}

export interface ToastAction {
  readonly label: string;
  readonly callback: () => void;
}

export interface SimpleToastData {
  readonly message: string;
  readonly variant: ToastVariant;
  readonly appearance?: ToastAppearance;
  readonly closeAriaLabel?: string;
  readonly tokens?: Readonly<Record<string, string>>;
}

export interface DetailedToastData {
  readonly title: string;
  readonly message: string;
  readonly source?: string;
  readonly variant: ToastVariant;
  readonly appearance?: ToastAppearance;
  readonly expandable: boolean;
  readonly actions?: readonly ToastAction[];
  readonly closeAriaLabel?: string;
  readonly sourcePrefix?: string;
  readonly tokens?: Readonly<Record<string, string>>;
}

export interface ToastServiceDetail {
  readonly title: string;
  readonly message: string;
  readonly source?: string;
  readonly variant?: ToastVariant;
  readonly appearance?: ToastAppearance;
  readonly position?: ToastPosition;
  readonly expandable?: boolean;
  readonly actions?: readonly ToastAction[];
  readonly persistent?: boolean;
  readonly tokens?: Readonly<Record<string, string>>;
  readonly panelClass?: string | readonly string[];
}

export type UploadableFileType =
  | '*/*'
  // Wildcards
  | 'image/*'
  | 'audio/*'
  | 'video/*'
  | 'text/*'
  | 'font/*'
  // PDF & publishing
  | 'application/pdf'
  | 'application/epub+zip'
  | '.pdf'
  | '.xps'
  | '.epub'
  | '.mobi'
  // Office / word processing
  | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  | 'application/msword'
  | 'application/vnd.oasis.opendocument.text'
  | 'application/rtf'
  | '.docx'
  | '.doc'
  | '.docm'
  | '.dotx'
  | '.odt'
  | '.rtf'
  | '.pages'
  // Spreadsheets
  | 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  | 'application/vnd.ms-excel'
  | 'application/vnd.ms-excel.sheet.macroenabled.12'
  | 'application/vnd.oasis.opendocument.spreadsheet'
  | 'text/csv'
  | 'text/tab-separated-values'
  | '.xlsx'
  | '.xls'
  | '.xlsm'
  | '.xlsb'
  | '.ods'
  | '.csv'
  | '.tsv'
  | '.numbers'
  // Presentations
  | 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  | 'application/vnd.ms-powerpoint'
  | 'application/vnd.oasis.opendocument.presentation'
  | '.pptx'
  | '.ppt'
  | '.pptm'
  | '.ppsx'
  | '.odp'
  | '.key'
  // Images (raster & vector)
  | 'image/png'
  | 'image/jpeg'
  | 'image/webp'
  | 'image/gif'
  | 'image/svg+xml'
  | 'image/bmp'
  | 'image/x-icon'
  | 'image/avif'
  | 'image/tiff'
  | 'image/heic'
  | 'image/heif'
  | '.png'
  | '.jpg'
  | '.jpeg'
  | '.webp'
  | '.gif'
  | '.svg'
  | '.bmp'
  | '.ico'
  | '.avif'
  | '.tif'
  | '.tiff'
  | '.heic'
  | '.heif'
  | '.jfif'
  // Design & graphics
  | 'image/vnd.adobe.photoshop'
  | 'application/postscript'
  | '.psd'
  | '.ai'
  | '.eps'
  | '.fig'
  | '.sketch'
  | '.xd'
  | '.indd'
  // Audio
  | 'audio/mpeg'
  | 'audio/wav'
  | 'audio/ogg'
  | 'audio/mp4'
  | 'audio/aac'
  | 'audio/flac'
  | 'audio/opus'
  | '.mp3'
  | '.wav'
  | '.ogg'
  | '.oga'
  | '.m4a'
  | '.aac'
  | '.flac'
  | '.opus'
  | '.wma'
  | '.aiff'
  | '.mid'
  | '.midi'
  // Video
  | 'video/mp4'
  | 'video/webm'
  | 'video/quicktime'
  | 'video/x-matroska'
  | 'video/x-msvideo'
  | 'video/mp2t'
  | '.mp4'
  | '.webm'
  | '.mov'
  | '.mkv'
  | '.avi'
  | '.m4v'
  | '.wmv'
  | '.flv'
  | '.mpg'
  | '.mpeg'
  | '.3gp'
  | '.ogv'
  | '.m2ts'
  // Streaming & subtitles
  | 'application/vnd.apple.mpegurl'
  | 'application/dash+xml'
  | 'text/vtt'
  | 'application/x-subrip'
  | '.m3u8'
  | '.mpd'
  | '.vtt'
  | '.srt'
  | '.ass'
  | '.sub'
  // Archives & packages
  | 'application/zip'
  | 'application/vnd.rar'
  | 'application/x-7z-compressed'
  | 'application/x-tar'
  | 'application/gzip'
  | '.zip'
  | '.rar'
  | '.7z'
  | '.tar'
  | '.gz'
  | '.tgz'
  | '.bz2'
  | '.xz'
  | '.iso'
  | '.apk'
  | '.dmg'
  // Plain text & docs
  | 'text/plain'
  | 'text/markdown'
  | '.txt'
  | '.md'
  | '.mdx'
  | '.log'
  | '.rst'
  | '.tex'
  | '.nfo'
  // Structured data & config
  | 'application/json'
  | 'application/xml'
  | 'text/xml'
  | 'application/yaml'
  | 'text/yaml'
  | '.json'
  | '.jsonl'
  | '.xml'
  | '.yaml'
  | '.yml'
  | '.toml'
  | '.ini'
  | '.env'
  | '.properties'
  | '.plist'
  | '.parquet'
  | '.avro'
  // Source code
  | 'text/javascript'
  | 'text/html'
  | 'text/css'
  | 'application/sql'
  | '.ts'
  | '.tsx'
  | '.js'
  | '.jsx'
  | '.mjs'
  | '.cjs'
  | '.html'
  | '.css'
  | '.scss'
  | '.sass'
  | '.less'
  | '.sql'
  | '.py'
  | '.java'
  | '.kt'
  | '.go'
  | '.rs'
  | '.c'
  | '.cpp'
  | '.h'
  | '.cs'
  | '.php'
  | '.rb'
  | '.sh'
  | '.ps1'
  | '.bat'
  | '.graphql'
  | '.proto'
  | '.vue'
  | '.svelte'
  // Databases & backups
  | 'application/vnd.sqlite3'
  | '.db'
  | '.sqlite'
  | '.sqlite3'
  | '.mdb'
  | '.accdb'
  | '.bak'
  | '.dump'
  // Security, certificates & signatures
  | 'application/x-pem-file'
  | 'application/x-x509-ca-cert'
  | 'application/x-pkcs12'
  | '.pem'
  | '.crt'
  | '.cer'
  | '.pfx'
  | '.p12'
  | '.csr'
  | '.jks'
  | '.asc'
  | '.sig'
  // Email & calendar
  | 'message/rfc822'
  | 'text/calendar'
  | 'text/vcard'
  | '.eml'
  | '.msg'
  | '.mbox'
  | '.ics'
  | '.vcf'
  // Fonts
  | 'font/woff'
  | 'font/woff2'
  | 'font/ttf'
  | 'font/otf'
  | '.woff'
  | '.woff2'
  | '.ttf'
  | '.otf'
  | '.eot'
  // CAD & 3D
  | 'model/gltf+json'
  | 'model/gltf-binary'
  | 'model/stl'
  | '.dwg'
  | '.dxf'
  | '.stl'
  | '.obj'
  | '.fbx'
  | '.gltf'
  | '.glb'
  | '.step'
  | '.iges'
  // Executables & binaries
  | 'application/wasm'
  | 'application/octet-stream'
  | '.exe'
  | '.msi'
  | '.deb'
  | '.rpm'
  | '.wasm'
  | '.bin'
  | (string & {});

export type CoOverflowMode = 'none' | 'x' | 'y' | 'both' | 'auto';

/** Controls which scrollbar track(s) are visually hidden while keeping scrolling functional. */
export type CoHideScrollbarMode = 'none' | 'x' | 'y' | 'both';

export type CoModalSize = 'auto' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';

export type CoModalPadding = 'none' | 'compact' | 'normal';

export type CoModalPosition = 'center' | 'top';

export type CoModalScrollable = 'auto' | 'never';

export interface CoAppShellConfig {
  /** Default collapse button location (`'topbar'` by default, or `'sidebar'`). */
  readonly collapseButtonPosition?: 'sidebar' | 'topbar';
  /** Default hover-expand behavior when collapsed on desktop. */
  readonly expandOnHover?: boolean;
  /** Default hover expansion strategy (`'overlay'` or `'push'`). */
  readonly hoverExpandMode?: 'overlay' | 'push';
  /** Default hover open/close delay in ms (default: `60`). */
  readonly hoverDelayMs?: number;
  /** Hide sidebar footer automatically when collapsed. */
  readonly hideFooterWhenCollapsed?: boolean;
  /** Default scrollbar / overflow behavior for the sidebar navigation (`'none' | 'x' | 'y' | 'both' | 'auto'`). */
  readonly navOverflow?: CoOverflowMode;
  /** Default scrollbar / overflow behavior for the main shell content (`'none' | 'x' | 'y' | 'both' | 'auto'`). */
  readonly contentOverflow?: CoOverflowMode;
  /** Visually hide scrollbars on sidebar nav while keeping scrolling functional (`'none' | 'x' | 'y' | 'both'`). */
  readonly navHideScrollbar?: CoHideScrollbarMode;
  /** Visually hide scrollbars on shell content while keeping scrolling functional (`'none' | 'x' | 'y' | 'both'`). */
  readonly contentHideScrollbar?: CoHideScrollbarMode;
  /** Default sticky topbar behavior. */
  readonly stickyTopbar?: boolean;
  /** Default session persistence for navigation state. */
  readonly persistNavState?: boolean;
}

export interface CoModalGlobalConfig {
  /** Global default size preset for `CoModalService.open()` (default: `'auto'`). */
  readonly defaultSize?: CoModalSize;
  /** Global default inner padding for `CoModalShell` / automatic chrome (default: `'normal'`). */
  readonly padding?: CoModalPadding;
  /** Global default vertical alignment in viewport (default: `'center'`). */
  readonly position?: CoModalPosition;
  /** Global default scroll behavior (`'auto'` scrolls only body when > maxHeight; `'never'` disables scrollbars). */
  readonly scrollable?: CoModalScrollable;
  /** Granular overflow axis control (`'none' | 'x' | 'y' | 'both' | 'auto'`). Overrides `scrollable` when set. */
  readonly overflow?: CoOverflowMode;
  /** Visually hide modal scrollbars on X, Y, or both axes while keeping scrolling functional (`'none' | 'x' | 'y' | 'both'`). */
  readonly hideScrollbar?: CoHideScrollbarMode;
  /** Global default blur backdrop behind modals (default: `true`). */
  readonly backdropBlur?: boolean;
  /** Global default for allowing Escape / backdrop click to close modals (default: `true`). */
  readonly closable?: boolean;
  /** Global default max-height CSS value (default: `'92dvh'`). */
  readonly maxHeight?: string;
}

export interface AlertModalData {
  readonly title: string;
  readonly message: string;
  readonly variant?: ToastVariant;
  readonly icon?: MaterialIcon;
  readonly confirmText?: string;
  readonly color?: string | null;
  readonly size?: CoModalSize;
}

export interface PromptModalData {
  readonly title: string;
  readonly message?: string;
  readonly label?: string;
  readonly placeholder?: string;
  readonly initialValue?: string;
  readonly inputType?: HTMLInputTypeAttributeText;
  readonly required?: boolean;
  readonly confirmText?: string;
  readonly cancelText?: string;
  readonly validator?: (value: string) => string | null;
  readonly color?: string | null;
  readonly size?: CoModalSize;
}

export interface UploadFileModalData {
  readonly title?: string;
  readonly accept: readonly UploadableFileType[];
  readonly maxSizeMb?: number;
  readonly multiple?: boolean;
  readonly maxFiles?: number | null;
  readonly allowPreview?: boolean;
  readonly color?: string | null;
}

export interface ConfirmModalData {
  readonly title: string;
  readonly message: string;
  readonly confirmText?: string;
  readonly cancelText?: string;
  readonly destructive?: boolean;
  readonly color?: string | null;
}

export interface DocumentViewerModalData {
  readonly title: string;
  readonly filename: string;
  readonly mimeType?: string | null;
  readonly blob?: Blob;
  readonly loadBlob?: () => Promise<Blob>;
  readonly color?: string | null;
}

// ─── Form Types (Temporal-native) ────────────────────────────────────

export type HTMLInputTypeAttributeText = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';

export type ErrorMessagesFunction = (errors: ValidationErrors) => string;

export type ErrorMessages = Record<string, string | ErrorMessagesFunction>;

export interface SelectOptionsData<T = string | number> {
  readonly value: T;
  readonly label: string;
}

export interface TemporalRangeValue {
  readonly start: Temporal.PlainDateTime | null;
  readonly end: Temporal.PlainDateTime | null;
}

export interface DateRangeText {
  readonly start: string;
  readonly end: string;
}

export type PickerTypes = 'date:single' | 'date:range' | 'time';

// ─── Table Types ─────────────────────────────────────────────────────

export interface ColumnTableCell<T> {
  readonly header: string;
  readonly cell: (element: T) => string | number;
}

export interface ComponentTable<T> {
  readonly type: Type<unknown>;
  readonly inputs: (element: T) => Record<string, unknown>;
}

export interface ColumnTableComponent<T> {
  readonly header: string;
  readonly component: ComponentTable<T>;
}

export type ColumnTable<T> = {
  [K in keyof T]?: ColumnTableCell<T> | ColumnTableComponent<T>;
} & {
  [computedKey: string]: ColumnTableCell<T> | ColumnTableComponent<T> | undefined;
};

export interface ActionTable<T> {
  readonly name: string | ((element: T) => string);
  readonly icon: MaterialIcon | ((element: T) => MaterialIcon);
  readonly action: (element: T) => void;
  readonly disabled?: (element: T) => boolean;
  readonly hidden?: (element: T) => boolean;
  /** Renders the menu item in destructive/danger red styling. */
  readonly danger?: boolean | ((element: T) => boolean);
  /** Inserts a visual separator line before this action in the row menu. */
  readonly dividerBefore?: boolean;
  /** Optional small uppercase section header shown above this action. */
  readonly groupLabel?: string;
}

export interface ServerSideConfig {
  readonly totalItems: number;
  readonly pageIndex?: number;
  readonly loading?: boolean;
}

export interface TableConfig<T extends object = Record<string, unknown>> {
  readonly data: readonly T[];
  readonly sizeOptions?: readonly number[];
  readonly pageSize?: number;
  readonly columns?: ColumnTable<T>;
  readonly actions?: readonly ActionTable<T>[];
  readonly messageNoData?: string;
  readonly messageLoading?: string;
  readonly actionsAriaLabel?: string;
  readonly selectAllAriaLabel?: string;
  readonly selectRowAriaLabel?: string;
  readonly footer?: (ComponentTable<readonly T[]> & { readonly clearBg?: boolean }) | string;
  readonly stickyLastRow?: boolean;
  readonly tableLayout?: boolean;
  readonly trackBy?: (index: number, item: T) => unknown;
  readonly server?: ServerSideConfig;
  readonly sortedServer?: boolean;
  readonly ariaLabel?: string;
  readonly rowClickable?: boolean;
  readonly visibleRows?: number;
  readonly tableMaxHeight?: number;
  readonly selectable?: boolean;
}

// ─── App Shell Navigation Types ──────────────────────────────────────

export interface AppShellNavItem {
  /** Optional stable identifier used for submenu expand persistence (defaults to `route` or `label`). */
  readonly id?: string;
  readonly label: string;
  /** When `true`, renders a flat non-clickable section header (e.g. `Business`, `Management`). */
  readonly isSection?: boolean;
  /** Route path. Optional for folder/group items that only toggle nested `children`. */
  readonly route?: string;
  /** Optional URL fragment (e.g. `'sec-forms'`) for section-level navigation. */
  readonly fragment?: string;
  /** Optional route query parameters. */
  readonly queryParams?: Readonly<Record<string, string | number | boolean>>;
  /** Optional Material icon. Ignored for `isSection` headers. */
  readonly icon?: MaterialIcon;
  readonly exact?: boolean;
  readonly badge?: string | number | null;
  /** Nested child navigation items rendered in a smooth collapsible submenu. */
  readonly children?: readonly AppShellNavItem[];
  /** Whether a parent item with `children` starts expanded by default. */
  readonly expanded?: boolean;
}
