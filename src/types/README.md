# `@co-company/angular` — Tipos Compartidos (`src/types`)

Definiciones de tipos e interfaces compartidas por toda la librería y reexportadas desde el punto de entrada raíz `@co-company/angular`. Todos los tipos de fecha utilizan de forma exclusiva la API nativa **TC39 Temporal** (`Temporal.PlainDateTime`).

```ts
import type {
  // Iconos, marca y UI
  IconFontSet,
  MaterialIcon,
  BadgeVariant,
  StatePanelMode,
  CoBrandLogoVariant,
  ThemePreference,
  ThemeTransitionOrigin,
  BreadcrumbItem,
  AppShellNavItem,
  // SEO y notificaciones
  SeoMetadata,
  ToastVariant,
  ToastPosition,
  ToastAction,
  SimpleToastData,
  DetailedToastData,
  ToastServiceDetail,
  // Archivos y modales
  UploadableFileType,
  UploadFileModalData,
  ConfirmModalData,
  DocumentViewerModalData,
  // Formularios (Temporal-native)
  HTMLInputTypeAttributeText,
  ErrorMessagesFunction,
  ErrorMessages,
  SelectOptionsData,
  TemporalRangeValue,
  DateRangeText,
  PickerTypes,
  // Tablas
  ColumnTableCell,
  ComponentTable,
  ColumnTableComponent,
  ColumnTable,
  ActionTable,
  ServerSideConfig,
  TableConfig,
} from '@co-company/angular';
```

---

## 1. Iconografía, Marca, Tema y Navegación

| Tipo / Interfaz | Definición / Propiedades | Qué hace |
| --- | --- | --- |
| `IconFontSet` | `'material-icons' \| 'material-icons-outlined' \| 'material-icons-round' \| 'material-icons-sharp' \| 'material-icons-two-tone' \| (string & {})` | Conjunto de fuentes tipográficas aceptado por `CoIcon`. |
| `MaterialIcon` | Unión de nombres frecuentes de Material Icons + `(string & {})` | Autocompletado de iconos sin restringir iconos personalizados. |
| `BadgeVariant` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'` | Variantes semánticas para `CoBadge`. |
| `StatePanelMode` | `'loading' \| 'empty' \| 'error'` | Modos de estado soportados por `CoStatePanel`. |
| `CoBrandLogoVariant` | `'horizontal' \| 'lockup' \| 'isotype'` | Variantes del logotipo corporativo en `CoBrandBadge` y `CoLoadingScreen`. |
| `ThemePreference` | `'system' \| 'light' \| 'dark'` | Preferencia de tema gestionada por `CoThemeService` y `CoThemeToggle`. |
| `ThemeTransitionOrigin` | `{ readonly x: number; readonly y: number }` | Coordenadas en píxeles de origen para la animación circular de cambio de tema. |
| `BreadcrumbItem` | `{ readonly label: string; readonly path?: string }` | Elemento de migas de pan para `CoHeaderPage`. |
| `AppShellNavItem` | `{ readonly label: string; readonly route: string; readonly icon: MaterialIcon; readonly exact?: boolean; readonly badge?: string \| number \| null }` | Ítem de navegación lateral en `CoAppShell`. |

---

## 2. SEO y Notificaciones (Toast)

| Tipo / Interfaz | Definición / Propiedades | Qué hace |
| --- | --- | --- |
| `SeoMetadata` | `{ title: string; description: string; path?: string; noIndex?: boolean; jsonLd?: Record<string, unknown> }` | Metadatos pasados a `CoSeoService.update()`. |
| `ToastVariant` | `'info' \| 'success' \| 'warning' \| 'error'` | Severidad visual de `CoSimpleToast`, `CoDetailedToast` y `CO_CLIPBOARD_NOTIFIER`. |
| `ToastPosition` | `{ horizontal: MatSnackBarHorizontalPosition; vertical: MatSnackBarVerticalPosition }` | Posicionamiento de snackbar en `CoToastService`. |
| `ToastAction` | `{ label: string; callback: () => void }` | Botón de acción dentro de `CoDetailedToast`. |
| `SimpleToastData` | `{ message: string; variant: ToastVariant; closeAriaLabel?: string }` | Payload `MAT_SNACK_BAR_DATA` de `CoSimpleToast`. |
| `DetailedToastData` | `{ title: string; message: string; source?: string; variant: ToastVariant; expandable: boolean; actions?: readonly ToastAction[]; closeAriaLabel?: string; sourcePrefix?: string }` | Payload `MAT_SNACK_BAR_DATA` de `CoDetailedToast`. |
| `ToastServiceDetail` | `{ title: string; message: string; source?: string; variant?: ToastVariant; position?: ToastPosition; expandable?: boolean; actions?: readonly ToastAction[]; persistent?: boolean }` | Configuración recibida por `CoToastService.detailed()`. |

---

## 3. Archivos y Modales

| Tipo / Interfaz | Definición / Propiedades | Qué hace |
| --- | --- | --- |
| `UploadableFileType` | Unión de MIME y extensiones comunes (`'*/*'`, `'image/*'`, `'application/pdf'`, `'.docx'`, `'.xlsx'`, `'.csv'`, etc.) + `(string & {})` | Restricciones de archivos aceptados en `CoUploadFile` y `CoUploadFileModal`. |
| `UploadFileModalData` | `{ title?: string; accept: readonly UploadableFileType[]; maxSizeMb?: number; multiple?: boolean; maxFiles?: number \| null }` | Datos de entrada para `CoUploadFileModal`. |
| `ConfirmModalData` | `{ title: string; message: string; confirmText?: string; cancelText?: string; destructive?: boolean }` | Datos de entrada para `CoConfirmModal` y `CoConfirmDialogService.confirm()`. |
| `DocumentViewerModalData` | `{ title: string; filename: string; mimeType?: string \| null; blob?: Blob; loadBlob?: () => Promise<Blob> }` | Datos de entrada para `CoDocumentViewerModal` y `CoDocumentViewerService.open()`. |

---

## 4. Formularios (Nativos con TC39 Temporal)

| Tipo / Interfaz | Definición / Propiedades | Qué hace |
| --- | --- | --- |
| `HTMLInputTypeAttributeText` | `'text' \| 'email' \| 'password' \| 'number' \| 'tel' \| 'url'` | Tipos HTML admitidos por `CoInput`. |
| `ErrorMessagesFunction` | `(errors: ValidationErrors) => string` | Función generadora dinámica de mensajes de validación. |
| `ErrorMessages` | `Record<string, string \| ErrorMessagesFunction>` | Mapa clave-error → mensaje consumido por `CO_FORM_ERROR_MESSAGES` y `createControlErrorSignal`. |
| `SelectOptionsData` | `{ readonly value: string \| number; readonly label: string }` | Opción estándar para `CoSelect` y `CoModalFilter`. |
| `TemporalRangeValue` | `{ readonly start: Temporal.PlainDateTime \| null; readonly end: Temporal.PlainDateTime \| null }` | Valor emitido y recibido por `CoDatePicker` en modo `'date:range'`. |
| `DateRangeText` | `{ readonly start: string; readonly end: string }` | Etiquetas o placeholders de inicio y fin para rangos de fechas. |
| `PickerTypes` | `'date:single' \| 'date:range' \| 'time'` | Modos de selección temporal admitidos por `CoDatePicker`. |

---

## 5. Tablas (`CoTable`)

| Tipo / Interfaz | Definición / Propiedades | Qué hace |
| --- | --- | --- |
| `ColumnTableCell<T>` | `{ readonly header: string; readonly cell: (element: T) => string \| number }` | Columna de texto plano renderizada mediante una función pura. |
| `ComponentTable<T>` | `{ readonly type: Type<unknown>; readonly inputs: (element: T) => Record<string, unknown> }` | Descriptor para instanciar dinámicamente un componente en una celda con `NgComponentOutlet`. |
| `ColumnTableComponent<T>` | `{ readonly header: string; readonly component: ComponentTable<T> }` | Columna cuyo contenido es un componente Angular dinámico. |
| `ColumnTable<T>` | Mapa tipado por claves de `T` más claves computadas → `ColumnTableCell<T> \| ColumnTableComponent<T>` | Diccionario de columnas de `TableConfig<T>`. |
| `ActionTable<T>` | `{ name: string \| ((el: T) => string); icon: MaterialIcon \| ((el: T) => MaterialIcon); action: (el: T) => void; disabled?: (el: T) => boolean; hidden?: (el: T) => boolean }` | Acción del menú contextual de cada fila en `CoTable`. |
| `ServerSideConfig` | `{ readonly totalItems: number; readonly loading?: boolean }` | Configuración de paginación e indicador de carga del lado del servidor. |
| `TableConfig<T>` | Objeto completo de configuración para `<co-table [config]="...">` | Define filas, columnas, paginación, selección, acciones, servidor y textos accesibles. |

---

## Ejemplo práctico de tipado estricto

```ts
import type {
  AppShellNavItem,
  BreadcrumbItem,
  SeoMetadata,
  TemporalRangeValue,
} from '@co-company/angular';

export const REPORT_NAV_ITEMS: readonly AppShellNavItem[] = [
  { label: 'Resumen', route: '/dashboard', icon: 'home', exact: true },
  { label: 'Reportes', route: '/reports', icon: 'description', badge: 3 },
];

export const REPORT_BREADCRUMBS: readonly BreadcrumbItem[] = [
  { label: 'Inicio', path: '/dashboard' },
  { label: 'Reportes' },
];

export const REPORT_SEO: SeoMetadata = {
  title: 'Reportes mensuales',
  description: 'Consulta métricas e indicadores operativos.',
  path: '/reports',
};

// Rango de fechas construido exclusivamente con TC39 Temporal
export const CURRENT_QUARTER_RANGE: TemporalRangeValue = {
  start: Temporal.PlainDateTime.from('2026-04-01T00:00:00'),
  end: Temporal.PlainDateTime.from('2026-06-30T23:59:59'),
};
```
