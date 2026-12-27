# `@co-company/angular/components/ui`

Colección de **29 componentes de interfaz standalone** diseñados con identidad visual parametrizable mediante variables CSS (`--co-*`), soporte automático de tema claro/oscuro (`light-dark()`), accesibilidad ARIA completa, navegación por teclado y animaciones respetuosas de `prefers-reduced-motion`.

```ts
import {
  CoIcon,
  CoBadge,
  CoCard,
  CoPageHeader,
  CoStatePanel,
  CoLoadingScreen,
  CoBrandBadge,
  CoThemeToggle,
  CoUploadFile,
  CoAppShell,
  CoAlert,
  CoAvatar,
  CoAvatarGroup,
  CoSkeleton,
  CoDrawer,
  CoSearchInput,
  CoCopyButton,
  CoChipFilter,
  CoTabs,
  CoAccordion,
  CoStepper,
  CoCommandPalette,
  CoColorPicker,
  CoProgressBar,
  CoMenu,
  CoButton,
  CoButtonToggle,
  CoButtonGroup,
  CoList,
} from '@co-company/angular/components/ui';
```

---

## 1. `CoIcon` (`co-icon`)

Envoltorio accesible y alineado verticalmente para `MatIcon` con soporte de tamaño, color y set tipográfico.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `icon` *(requerido)* | `MaterialIcon` | — | Nombre del icono de Material Icons. |
| `color` | `string` | `'currentColor'` | Color CSS (`--co-icon-color`). |
| `size` | `string` | `'1.25rem'` | Tamaño en CSS (`width`, `height`, `font-size`). |
| `fontSet` | `IconFontSet` | `'material-icons-outlined'` | Conjunto de iconos Material (`outlined`, `round`, `sharp`, etc.). |
| `ariaLabel` | `string` | `''` | Si se define, expone `role="img"` y `aria-label`; si está vacío, oculta el icono decorativo (`aria-hidden="true"`). |

---

## 2. `CoBadge` (`co-badge`)

Píldora semántica compacta con punto animado opcional e icono.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `text` *(requerido)* | `string` | — | Texto mostrado dentro de la insignia. |
| `variant` | `BadgeVariant` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'`) | `'neutral'` | Define el esquema cromático `--co-status-*`. En `'live'` activa automáticamente el punto pulsante. |
| `icon` | `MaterialIcon \| null` | `null` | Icono opcional a la izquierda del texto. |
| `pulse` | `boolean` | `false` | Muestra un punto con animación de pulso independientemente de la variante. |

---

## 3. `CoCard` (`co-card`)

Tarjeta basada en `MatCard` con cabecera y pie opcionales detectados mediante las directivas `CoCardHeader` y `CoCardFooter` (`@co-company/angular/directives`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `elevated` | `boolean` | `false` | Cambia la apariencia de `'outlined'` a `'raised'` aplicando `--co-shadow-sm`. |
| `[coCardHeader]` *(slot)* | `ng-content` + directiva `CoCardHeader` | Opcional | Renderiza `mat-card-header` con borde inferior. |
| *(default)* *(slot)* | `ng-content` | — | Cuerpo principal dentro de `mat-card-content`. |
| `[coCardFooter]` *(slot)* | `ng-content` + directiva `CoCardFooter` | Opcional | Renderiza `mat-card-footer` con fondo `--co-surface-layer-2`. |

---

## 4. `CoPageHeader` (`co-page-header`)

Cabecera estándar de página con migas de pan (*breadcrumbs*), título, subtítulo y slot de acciones derechas.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` *(requerido)* | `string` | — | Título principal (`<h1>`). |
| `subtitle` | `string` | `''` | Descripción opcional bajo el título. |
| `routes` | `readonly BreadcrumbItem[]` | `[]` | Lista de migas `{ label, path? }`. Los ítems sin `path` marcan `aria-current="page"`. |
| `rootPath` | `string` | `'/'` | Ruta base del enlace inicial y prefijo para rutas relativas. |
| `rootLabel` | `string` | `'Home'` | Texto del primer enlace en la navegación de migas. |
| `navAriaLabel` | `string` | `'Breadcrumb navigation'` | Etiqueta `aria-label` del `<nav>`. |
| *(default)* *(slot)* | `ng-content` | Opcional | Botones o controles colocados al extremo derecho. |

---

## 5. `CoStatePanel` (`co-state-panel`)

Panel unificado para estados de carga (`loading`), vacío (`empty`) y error (`error`) con rol ARIA dinámico (`status` o `alert`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `mode` *(requerido)* | `StatePanelMode` (`'loading' \| 'empty' \| 'error'`) | — | Selecciona el spinner o icono semántico y el rol ARIA. |
| `title` | `string` | Según `mode` | Título del estado (usa `loadingLabel`, `emptyLabel` o `errorLabel` si se omite). |
| `description` | `string` | `''` | Texto descriptivo secundario. |
| `icon` | `MaterialIcon \| null` | `'inbox'` / `'error_outline'` | Sobrescribe el icono en modos `'empty'` y `'error'`. |
| `actionLabel` | `string` | `''` | Si no está vacío, renderiza un botón CTA en modos `'empty'` y `'error'`. |
| `loadingLabel` / `emptyLabel` / `errorLabel` | `string` | `'Loading data…'` / `'No items available'` / `'Unable to load data'` | Textos predeterminados localizables por modo. |
| `action` *(output)* | `void` | — | Se emite al pulsar el botón de acción. |

---

## 6. `CoLoadingScreen` (`co-loading-screen`)

Superposición de pantalla completa fija (`z-index: 9998`) con spinner centrado para arranques o transiciones globales.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `label` | `string` | `'Loading…'` | Mensaje mostrado debajo del spinner. |
| `diameter` | `number` | `40` | Diámetro en píxeles de `<mat-spinner>`. |

---

## 7. `CoBrandBadge` (`co-brand-badge`)

Insignia de marca flexible que soporta logotipo por URL, isotipo, iniciales SVG automáticas o proyección personalizada `[coBrandLogo]`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `brandName` | `string` | `'Brand'` | Nombre de marca visible (y fuente para generar iniciales SVG si no hay imagen). |
| `logoUrl` | `string` | `''` | URL del logotipo completo (lockup) o respaldo del isotipo. |
| `isotypeUrl` | `string` | `''` | URL específica del isotipo cuadrado. |
| `logoAlt` | `string` | `brandName()` | Texto `alt` de las imágenes de marca. |
| `useCustomSlot` | `boolean` | `false` | Oculta el SVG por defecto cuando se proyecta contenido en `[coBrandLogo]`. |
| `prefix` | `string` | `''` | Etiqueta superior pequeña (ej. `'Powered by'`). |
| `variant` | `CoBrandLogoVariant` (`'horizontal' \| 'lockup' \| 'isotype'`) | `'horizontal'` | Disposición del símbolo, divisor y wordmark. |
| `showDescription` | `boolean` | `false` | Muestra el texto de `description` debajo del lockup. |
| `description` | `string` | `''` | Descripción institucional opcional. |
| `compact` | `boolean` | `false` | Reduce tamaño de símbolo y tipografía para cabeceras densas. |
| `[coBrandLogo]` *(slot)* | `ng-content` | Opcional | SVG o imagen personalizada en lugar del isotipo predeterminado. |

---

## 8. `CoThemeToggle` (`co-theme-toggle`)

Botón de icono conectado a `CoThemeService` que alterna entre claro y oscuro originando la animación View Transition en las coordenadas exactas del clic.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `switchToLightLabel` | `string` | `'Switch to light theme'` | Tooltip y `aria-label` cuando el tema activo es oscuro. |
| `switchToDarkLabel` | `string` | `'Switch to dark theme'` | Tooltip y `aria-label` cuando el tema activo es claro. |

---

## 9. `CoUploadFile` (`co-upload-file`)

Zona interactiva de arrastrar y soltar (*drag & drop*) con validación de extensiones/MIME, límite de tamaño en MB, control de duplicados y cantidad máxima de archivos.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `accept` *(requerido)* | `readonly UploadableFileType[]` | — | Tipos MIME o extensiones permitidas (ej. `['.pdf', 'image/*']`). |
| `maxSizeMb` | `number` | `10` | Peso máximo permitido por archivo en MB. |
| `multiple` | `boolean` | `false` | Permite adjuntar varios archivos. |
| `maxFiles` | `number \| null` | `null` | Límite total de archivos cuando `multiple` es `true`. |
| `showConfirmButton` | `boolean` | `true` | Muestra los botones **Clear** y confirmar debajo de la lista. |
| `dropzoneLabel` | `string` | `'Drag files here or click to select'` | Texto principal de la zona de carga. |
| `confirmLabel` | `string` | `'Confirm files'` | Etiqueta del botón de confirmación. |
| `filesConfirmed` *(output)* | `File[]` | — | Se emite al pulsar el botón de confirmar. |
| `filesChange` *(output)* | `File[]` | — | Se emite inmediatamente al añadir, eliminar o limpiar archivos. |
| `selectedFiles` / `isDragging` / `errorMessage` | Señales públicas | `[]` / `false` / `null` | Estado reactivo accesible desde referencias `#ref`. |
| `clearAll()` *(método)* | `() => void` | — | Limpia todos los archivos seleccionados y errores. |

---

## 10. `CoAppShell` (`co-app-shell`)

Estructura de aplicación responsiva de altura completa (`100dvh`, donde la barra lateral y la barra superior permanecen fijas y solo `<main class="co-shell-content">` hace scroll) con barra lateral colapsable, expansión suave al pasar el mouse configurable, cajón deslizante automático bajo `960 px` (`BreakpointObserver`) y navegación con `RouterLinkActive`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `navItems` | `readonly AppShellNavItem[]` | `[]` | Enlaces de navegación (`{ label, route, icon, exact?, badge? }`). |
| `collapsed` | `boolean` | `false` | Estado colapsado inicial de la barra lateral en escritorio. |
| `collapsible` | `boolean` | `true` | Muestra u oculta el botón para colapsar/expandir la barra lateral en escritorio. |
| `expandOnHover` | `boolean` | `false` | Cuando está colapsada en escritorio, despliega suavemente la barra lateral al acercar el mouse y la vuelve a colapsar al retirarlo. |
| `hoverExpandMode` | `AppShellHoverMode` (`'overlay' \| 'push'`) | `'overlay'` | En `'overlay'` se despliega por encima del contenido con sombra (sin moverlo); en `'push'` empuja el contenido suavemente. |
| `hoverDelayMs` | `number` | `60` | Retardo en milisegundos al entrar/salir con el mouse para evitar despliegues accidentales. |
| `hideFooterWhenCollapsed` | `boolean` | `false` | Si es `true`, oculta el pie del sidebar al colapsar; por defecto permanece visible y se adapta al ancho colapsado. |
| `showTopbar` | `boolean` | `true` | Muestra u oculta la barra de navegación superior (en móvil sin topbar muestra un botón flotante para abrir el menú). |
| `stickyTopbar` | `boolean` | `true` | Mantiene fija la barra superior mientras solo `<main>` hace scroll; en `false`, la barra superior se desplaza junto con el contenido. |
| `navAriaLabel` / `menuAriaLabel` / `expandLabel` / `collapseLabel` | `string` | `'Main navigation'` / `'Open menu'` / `'Expand sidebar'` / `'Collapse sidebar'` | Etiquetas accesibles para navegación y controles del sidebar. |
| `expandIcon` / `collapseIcon` / `menuIcon` | `MaterialIcon` | `'chevron_right'` / `'chevron_left'` / `'menu'` | Iconos configurables para expandir/colapsar la barra lateral en escritorio y abrir el menú móvil. |
| `collapsedChange` *(output)* | `boolean` | — | Se emite al fijar o contraer la barra lateral mediante el botón de colapso. |
| `[coShellBrand]` *(slot)* | `ng-content` | Opcional | Logo o marca en la cabecera del sidebar (`CoBrandBadge` oculta automáticamente el wordmark al colapsar para mostrar solo el isotipo). |
| `[coShellSidebarFooter]` *(slot)* | `ng-content` | Opcional | Pie de la barra lateral (permanece visible al colapsar salvo `hideFooterWhenCollapsed="true"` o si se provee `[coShellSidebarFooterCollapsed]`). |
| `[coShellSidebarFooterCollapsed]` *(slot)* | `ng-content` | Opcional | Versión compacta (ej. icono o avatar) mostrada en el pie del sidebar mientras está colapsado. |
| `[coShellTopbarStart]` / `[coShellTopbarEnd]` *(slots)* | `ng-content` | Opcional | Zonas izquierda y derecha de la barra superior fija. |
| *(default)* *(slot)* | `ng-content` | — | Contenido principal desplazable dentro de `<main class="co-shell-content">`. |

**Variables CSS:** `--co-shell-sidebar-width` (`256px`), `--co-shell-sidebar-collapsed-width` (`76px`), `--co-surface-layer-1`, `--co-surface-layer-2`, `--co-border-subtle`, `--co-shadow-lg`.

---

## 11. `CoAlert` (`co-alert`)

Banner o alerta semántica en línea con modo compacto (`simple`) o enriquecido (`detailed`) con sección desplegable de detalles, botones de acción y cierre opcional.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `variant` | `CoAlertVariant` (`'info' \| 'success' \| 'warning' \| 'error' \| 'neutral' \| 'accent'`) | `'info'` | Esquema cromático e icono por defecto (`role="alert"` en `error`/`warning`, `role="status"` en el resto). |
| `mode` | `CoAlertMode` (`'simple' \| 'detailed'`) | `'detailed'` | En `'simple'` omite el título y detalles desplegables para banners de una línea. |
| `color` | `string \| null` | `null` | Color CSS personalizado (ej. `'#7C3AED'`) que recalcula acento, fondo y borde con `color-mix()`. |
| `title` / `message` / `details` | `string` | `''` | Encabezado, cuerpo y texto adicional colapsable. |
| `icon` | `MaterialIcon \| null` | Según `variant` | Sobrescribe el icono semántico. |
| `actionLabel` / `secondaryActionLabel` | `string` | `''` | Etiquetas de los botones CTA primario y secundario. |
| `dismissible` | `boolean` | `false` | Muestra botón de cierre (`close`). |
| `dismissed` *(model)* | `boolean` | `false` | Controla visibilidad con enlace bidireccional `[(dismissed)]`. |
| `showDetailsLabel` / `hideDetailsLabel` / `closeAriaLabel` | `string` | `'Show details'` / `'Hide details'` / `'Dismiss alert'` | Textos localizables del acordeón de detalles y cierre. |
| `actionClick` / `secondaryActionClick` / `closed` *(outputs)* | `void` | — | Eventos de clic en botones CTA y cierre. |
| *(default)* / `[coAlertActions]` *(slots)* | `ng-content` | Opcional | Contenido adicional en el cuerpo y controles personalizados en el área de acciones. |

**Variables CSS:** `--co-alert-bg`, `--co-alert-border`, `--co-alert-text`, `--co-alert-muted`, `--co-alert-accent`, `--co-alert-radius`, `--co-alert-font`.

---

## 12 y 13. `CoAvatar` (`co-avatar`) y `CoAvatarGroup` (`co-avatar-group`)

### `CoAvatar`

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `name` | `string` | `''` | Nombre completo (genera iniciales automáticas si falta `src` o falla la carga). |
| `src` | `string` | `''` | URL de la fotografía del usuario (`loading="lazy"`). |
| `size` | `CoAvatarSize` (`'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`) | `'md'` | Diámetro predefinido (`24`, `30`, `38`, `48` o `64 px`). |
| `presence` | `CoAvatarPresence` (`'online' \| 'away' \| 'busy' \| 'offline' \| null`) | `null` | Indicador circular de estado en la esquina inferior derecha. |
| `ariaLabel` | `string` | `name()` | Etiqueta accesible del contenedor `role="img"`. |

### `CoAvatarGroup`

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `items` | `readonly CoAvatarGroupItem[]` | `[]` | Lista `{ name, src?, presence? }`. |
| `max` | `number` | `4` | Máximo de avatares visibles antes de mostrar la burbuja `+N`. |
| `size` | `CoAvatarSize` | `'sm'` | Tamaño uniforme aplicado a todos los avatares y al contador `+N`. |
| `ariaLabel` | `string` | `'Users'` | Etiqueta accesible del grupo (`role="group"`). |

**Variables CSS:** `--co-avatar-bg`, `--co-avatar-text`, `--co-avatar-border`, `--co-avatar-font`.

---

## 14. `CoSkeleton` (`co-skeleton`)

Marcador de carga animado libre de CLS (`role="status"`, `aria-busy="true"`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `variant` | `CoSkeletonVariant` (`'text' \| 'circle' \| 'rect' \| 'card' \| 'table-row'`) | `'text'` | Forma estructural del esqueleto. |
| `lines` | `number` | `3` | Cantidad de líneas en `'text'` o filas en `'table-row'` (acotado entre `1` y `20`). |
| `width` / `height` | `string \| null` | `null` | Dimensiones CSS personalizadas para `circle`, `rect` o `text`. |
| `animated` | `boolean` | `true` | Activa el barrido shimmer (se pausa automáticamente con `prefers-reduced-motion`). |
| `ariaLabel` | `string` | `'Loading content'` | Etiqueta accesible anunciada a lectores de pantalla. |

**Variables CSS:** `--co-skeleton-base`, `--co-skeleton-highlight`, `--co-skeleton-radius`.

---

## 15. `CoDrawer` (`co-drawer`)

Panel lateral deslizante modal (`role="dialog"`, `aria-modal="true"`) con fondo difuminado, bloqueo del scroll del `body` y cierre con `Escape`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `open` *(model)* | `boolean` | `false` | Controla apertura y cierre animado (`[(open)]`). |
| `title` / `subtitle` | `string` | `''` | Encabezado y descripción del panel. |
| `position` | `CoDrawerPosition` (`'right' \| 'left'`) | `'right'` | Borde de la pantalla desde el que emerge el panel. |
| `width` | `string` | `'440px'` | Ancho del panel (limitado por `max-width: 94vw`). |
| `closeOnBackdrop` / `closeOnEscape` | `boolean` | `true` | Permite cerrar al pulsar fuera o presionar `Escape`. |
| `closeAriaLabel` | `string` | `'Close panel'` | Etiqueta accesible del botón de cierre. |
| `closed` *(output)* | `void` | — | Se emite al cerrar el panel (también expone método público `close()`). |
| `[coDrawerHeader]` / *(default)* / `[coDrawerFooter]` *(slots)* | `ng-content` | Opcional | Contenido extra en cabecera, cuerpo desplazable y pie de botones. |

**Variables CSS:** `--co-z-drawer`, `--co-drawer-bg`, `--co-drawer-border`, `--co-drawer-text`, `--co-drawer-muted`, `--co-drawer-backdrop`, `--co-drawer-shadow`, `--co-drawer-font`.

---

## 16. `CoSearchInput` (`co-search-input`)

Campo de búsqueda con *debounce* configurable, indicador de carga, botón limpiar y atajo global para enfocar.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` *(model)* | `string` | `''` | Texto actual con enlace bidireccional `[(value)]`. |
| `placeholder` / `ariaLabel` / `clearAriaLabel` | `string` | `'Search…'` / `'Search'` / `'Clear search'` | Textos visibles y accesibles. |
| `debounceMs` | `number` | `250` | Retardo en milisegundos antes de emitir `searchChange`. |
| `loading` / `disabled` | `boolean` | `false` | Muestra spinner o deshabilita la interacción. |
| `shortcutHint` | `string` | `''` | Etiqueta `<kbd>` visual mostrada cuando el campo está vacío (ej. `'/'`). |
| `focusKey` | `string` | `''` | Tecla global (ej. `'/'`) que enfoca automáticamente el campo cuando no se escribe en otro input. |
| `searchChange` *(output)* | `string` | — | Se emite tras el `debounceMs` o inmediatamente al limpiar. |
| `submitted` *(output)* | `string` | — | Se emite al presionar `Enter`. |
| `focus()` / `clear()` *(métodos)* | `() => void` | — | Enfoca el input o limpia el valor programáticamente. |

**Variables CSS:** `--co-search-bg`, `--co-search-border`, `--co-search-border-focus`, `--co-search-text`, `--co-search-placeholder`, `--co-search-radius`, `--co-search-font`.

---

## 17. `CoCopyButton` (`co-copy-button`)

Botón o campo monoespaciado de solo lectura para copiar texto usando `CoClipboardService` con confirmación temporal.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` *(requerido)* | `string` | — | Texto exacto que se copiará al portapapeles. |
| `displayText` | `string` | `value()` | Texto mostrado en el modo `'field'` si difiere del valor copiado. |
| `variant` | `CoCopyVariant` (`'button' \| 'field'`) | `'button'` | Botón simple o caja con código + botón integrado. |
| `label` / `copiedLabel` | `string` | `'Copy'` / `'Copied'` | Etiquetas antes y después de copiar. |
| `showLabel` | `boolean` | `true` | Oculta el texto en modo `'button'` para dejar solo el icono. |
| `feedbackDurationMs` | `number` | `1600` | Tiempo (ms) que permanece el estado visual de confirmación. |
| `notifyMessage` | `string \| undefined` | `undefined` | Mensaje opcional pasado a `CO_CLIPBOARD_NOTIFIER`. |
| `copiedChange` *(output)* | `boolean` | — | Emite `true` cuando la copia tiene éxito (también expone `copy(): Promise<boolean>`). |

**Variables CSS:** `--co-copy-bg`, `--co-copy-border`, `--co-copy-text`, `--co-copy-success`, `--co-copy-radius`, `--co-copy-font`.

---

## 18. `CoChipFilter<T>` (`co-chip-filter`)

Barra de chips filtrables de selección única o múltiple con iconos, contadores y botón de limpieza.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `options` | `readonly CoChipFilterOption<T>[]` | `[]` | Opciones `{ value, label, icon?, count?, disabled? }`. |
| `selected` *(model)* | `readonly T[]` | `[]` | Valores seleccionados (`[(selected)]`). |
| `multiple` | `boolean` | `true` | Permite múltiples chips activos o selección exclusiva. |
| `showClear` / `clearLabel` | `boolean` / `string` | `true` / `'Clear'` | Muestra botón para limpiar cuando hay al menos un filtro activo. |
| `ariaLabel` | `string` | `'Filter options'` | Etiqueta accesible del grupo `role="group"`. |
| `selectionChange` *(output)* | `readonly T[]` | — | Emite la nueva lista seleccionada (también expone método `clear()`). |

**Variables CSS:** `--co-chip-bg`, `--co-chip-hover-bg`, `--co-chip-active-bg`, `--co-chip-border`, `--co-chip-active-border`, `--co-chip-text`, `--co-chip-active-text`, `--co-chip-radius`, `--co-chip-font`.

---

## 19. `CoTabs` (`co-tabs`)

Pestañas accesibles por teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`) con indicador deslizante animado (*glider*) y transición direccional del panel.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `tabs` | `readonly CoTabItem[]` | `[]` | Pestañas `{ id, label, icon?, badge?, disabled?, content? }`. |
| `activeTabId` *(model)* | `string \| null` | Primera pestaña habilitada | ID de la pestaña activa (`[(activeTabId)]`). |
| `variant` | `CoTabsVariant` (`'underline' \| 'pill'`) | `'underline'` | Estilo de línea inferior o segmento encapsulado. |
| `ariaLabel` | `string` | `'Tabs'` | Etiqueta accesible del `role="tablist"`. |
| `tabChange` *(output)* | `CoTabItem` | — | Emite la pestaña seleccionada (también expone `selectTab(tab)`). |
| *(default)* *(slot)* | `ng-content` | Opcional | Contenido enriquecido proyectado dentro del `tabpanel` activo. |

**Variables CSS:** `--co-tabs-bg`, `--co-tabs-border`, `--co-tabs-text`, `--co-tabs-active-text`, `--co-tabs-active-bg`, `--co-tabs-indicator`, `--co-tabs-radius`, `--co-tabs-font`.

---

## 20. `CoAccordion` (`co-accordion`)

Acordeón animado con transiciones CSS Grid (`0fr` ↔ `1fr`), soporte de una o múltiples secciones abiertas simultáneamente, iconos y subtítulos.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `items` | `readonly CoAccordionItem[]` | `[]` | Secciones `{ id, title, subtitle?, content, icon?, disabled? }`. |
| `multiple` | `boolean` | `false` | Permite mantener varias secciones abiertas al mismo tiempo. |
| `expandedIds` *(model)* | `readonly string[]` | `[]` | IDs expandidos con enlace bidireccional `[(expandedIds)]`. |
| `expandedChange` *(output)* | `readonly string[]` | — | Se emite al alternar una sección (también expone `toggle(item)`). |

**Variables CSS:** `--co-accordion-bg`, `--co-accordion-hover-bg`, `--co-accordion-border`, `--co-accordion-text`, `--co-accordion-muted`, `--co-accordion-radius`, `--co-accordion-font`.

---

## 21. `CoStepper` (`co-stepper`)

Asistente paso a paso responsivo (pasa automáticamente a vertical si su contenedor es ≤ `440 px` vía `@container`), con conectores animados y navegación lineal opcional.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `steps` | `readonly CoStepperStep[]` | `[]` | Pasos `{ id, label, description?, icon?, optional?, completed?, disabled? }`. |
| `activeStepIndex` *(model)* | `number` | `0` | Índice del paso activo (`[(activeStepIndex)]`). |
| `orientation` | `CoStepperOrientation` (`'horizontal' \| 'vertical'`) | `'horizontal'` | Orientación del encabezado de pasos. |
| `linear` | `boolean` | `false` | Restringe el salto manual hacia adelante a un máximo de `activeStepIndex + 1`. |
| `showNavigation` | `boolean` | `true` | Muestra los botones **Back**, **Next** y **Finish** en el pie. |
| `backLabel` / `nextLabel` / `finishLabel` / `optionalLabel` / `ariaLabel` | `string` | `'Back'` / `'Next'` / `'Finish'` / `'Optional'` / `'Step wizard'` | Etiquetas localizables. |
| `stepChange` *(output)* | `{ index: number; step: CoStepperStep }` | — | Se emite al cambiar de paso. |
| `finished` *(output)* | `void` | — | Se emite al pulsar el botón final en el último paso. |
| *(default)* *(slot)* | `ng-content` | Opcional | Contenido dinámico del paso activo. |
| `goToStep(i)` / `previous()` / `next()` / `finish()` | Métodos públicos | — | Control imperativo del asistente. |

**Variables CSS:** `--co-stepper-bg`, `--co-stepper-border`, `--co-stepper-text`, `--co-stepper-muted`, `--co-stepper-accent`, `--co-stepper-success`, `--co-stepper-radius`, `--co-stepper-font`.

---

## 22. `CoCommandPalette` (`co-command-palette`)

Paleta global de comandos activable con `Ctrl+K` / `Cmd+K` o mediante `[(open)]`, con búsqueda instantánea por título/descripción/grupo/palabras clave y navegación por teclado (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `open` *(model)* | `boolean` | `false` | Estado de visibilidad con animación entrada/salida (`[(open)]`). |
| `commands` | `readonly CoCommandItem[]` | `[]` | Comandos `{ id, label, group?, description?, icon?, shortcut?, keywords?, disabled? }`. |
| `placeholder` | `string` | `'Type a command or search…'` | Placeholder del cuadro de búsqueda. |
| `emptyMessage` | `string` | `'No matching commands found.'` | Mensaje cuando no hay coincidencias. |
| `ariaLabel` | `string` | `'Command palette'` | Etiqueta del diálogo `role="dialog"`. |
| `enableGlobalShortcut` | `boolean` | `true` | Registra los atajos globales `Ctrl+K` / `Cmd+K` y `Escape`. |
| `commandSelect` *(output)* | `CoCommandItem` | — | Emite el comando elegido y cierra la paleta (también expone método `close()`). |

**Variables CSS:** `--co-z-command`, `--co-cmd-bg`, `--co-cmd-surface`, `--co-cmd-border`, `--co-cmd-text`, `--co-cmd-muted`, `--co-cmd-accent`, `--co-cmd-backdrop`, `--co-cmd-radius`, `--co-cmd-font`.

---

## 23. `CoColorPicker` (`co-color-picker`)

Selector de color avanzado con plano 2D de saturación/brillo (HSV), barra arcoíris de tono, entrada HEX en vivo, muestras predefinidas, soporte opcional para `EyeDropper` API del navegador y compatibilidad completa con formularios reactivos (`ControlValueAccessor` + `[control]`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` *(model)* | `string` | `'#1652CC'` | Color HEX activo (`[(value)]`). |
| `control` | `FormControl<string \| null> \| null` | `null` | `FormControl` reactivo opcional sincronizado bidireccionalmente. |
| `name` / `label` | `string` | `''` | Etiqueta visible del campo o píldora (`name` tiene prioridad como alias compatible con `CoInput`). |
| `variant` | `CoColorPickerVariant` (`'pill' \| 'field'`) | `'pill'` | Botón compacto tipo píldora o campo de formulario completo con edición HEX inline, `hint` y errores. |
| `presets` | `readonly string[]` | 12 colores institucionales | Muestras rápidas mostradas en cuadrícula de 6 columnas. |
| `showHex` / `showPresets` / `showEyedropper` | `boolean` | `true` | Controla visibilidad del código HEX en modo píldora, cuadrícula de presets y cuentagotas. |
| `required` / `disabled` | `boolean` | `false` | Estado obligatorio y deshabilitado. |
| `hint` | `string` | `''` | Texto de ayuda debajo del campo en modo `'field'`. |
| `errorMessages` | `ErrorMessages` | `{}` | Mensajes personalizados por clave de validación. |
| `ariaLabel` | `string` | `'Select color'` | Etiqueta accesible del disparador y popover. |
| `togglePopover()` / `close()` / `selectHex(hex)` | Métodos públicos | — | Control programático del popover y selección de color. |

**Variables CSS:** `--co-color-picker-bg`, `--co-color-picker-border`, `--co-color-picker-text`, `--co-color-picker-muted`, `--co-color-picker-radius`, `--co-color-picker-shadow`, `--co-color-picker-font`.

---

## 24. `CoProgressBar` (`co-progress-bar`)

Barra de progreso accesible (`role="progressbar"`) acelerada por GPU con modos `determinate`, `indeterminate` y `buffer`, rayas animadas opcionales y variantes semánticas.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Progreso actual (acotado entre `0` y `max`). |
| `max` | `number` | `100` | Valor máximo de referencia (mínimo `1`). |
| `bufferValue` | `number` | `0` | Nivel secundario de precarga visible cuando `mode === 'buffer'`. |
| `mode` | `CoProgressMode` (`'determinate' \| 'indeterminate' \| 'buffer'`) | `'determinate'` | Modo de visualización del progreso. |
| `variant` | `CoProgressVariant` (`'primary' \| 'info' \| 'success' \| 'warning' \| 'error'`) | `'primary'` | Color semántico de relleno. |
| `size` | `CoProgressSize` (`'sm' \| 'md' \| 'lg'`) | `'md'` | Grosor de pista (`4px`, `8px` o `12px`). |
| `label` | `string` | `''` | Etiqueta superior izquierda. |
| `valueLabel` | `string` | `'<porcentaje>%'` | Texto personalizado superior derecho cuando `showValue` es `true`. |
| `showValue` | `boolean` | `false` | Muestra la lectura numérica/porcentual (oculta en `'indeterminate'`). |
| `striped` / `animated` | `boolean` | `false` / `true` | Aplica patrón rayado diagonal y animación continua sobre la barra. |
| `color` | `string \| null` | `null` | Color CSS personalizado que sobrescribe la variante (`--co-progress-fill`). |
| `ariaLabel` | `string` | `label() \|\| 'Progress'` | Etiqueta accesible de la barra. |

**Variables CSS:** `--co-progress-bg`, `--co-progress-fill`, `--co-progress-buffer`, `--co-progress-text`, `--co-progress-muted`, `--co-progress-radius`, `--co-progress-font`.

---

## 25. `CoMenu` (`co-menu`)

Menú contextual de acciones reutilizable en cualquier vista (tarjetas, cabeceras, barras o filas), con animación fluida de apertura/cierre, navegación por teclado (`ArrowUp`, `ArrowDown`, `Home`, `End`, `Escape`), atajos, divisores, acciones destructivas y disparador personalizable vía `[coMenuTrigger]`.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `items` *(requerido)* | `readonly CoMenuItem[]` | — | Lista de acciones (`{ id?, label, icon?, description?, shortcut?, disabled?, hidden?, danger?, dividerBefore?, action? }`). |
| `triggerIcon` | `MaterialIcon` | `'more_vert'` | Icono del disparador por defecto. |
| `triggerLabel` | `string` | `''` | Etiqueta opcional del disparador (si se define, muestra botón con texto + chevron animado). |
| `triggerVariant` | `CoMenuTriggerVariant` (`'icon' \| 'outline' \| 'ghost' \| 'solid'`) | `'icon'` | Estilo del botón disparador. |
| `align` / `position` | `CoMenuAlign` (`'start' \| 'end'`) / `CoMenuPosition` (`'below' \| 'above'`) | `'end'` / `'below'` | Alineación horizontal y dirección vertical del panel. |
| `minWidth` | `string` | `'196px'` | Ancho mínimo del panel flotante. |
| `disabled` / `closeOnSelect` | `boolean` | `false` / `true` | Deshabilita apertura o mantiene abierto el menú tras seleccionar. |
| `itemSelect` / `openedChange` *(outputs)* | `CoMenuItem` / `boolean` | — | Eventos al elegir una acción y al abrir/cerrar el panel. |
| `[coMenuTrigger]` *(slot)* | `ng-content` | Opcional | Permite inyectar un disparador propio en lugar del botón integrado. |

**Variables CSS:** `--co-menu-bg`, `--co-menu-hover-bg`, `--co-menu-border`, `--co-menu-text`, `--co-menu-muted`, `--co-menu-danger`, `--co-menu-radius`, `--co-menu-shadow`, `--co-menu-font`.

---

## 26. `CoButton` (`co-button`)

Botón institucional standalone con variantes, tamaños, iconos alineados, estado de carga con spinner, color personalizable y micro-animación táctil.

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `variant` | `CoButtonVariant` (`'solid' \| 'outline' \| 'soft' \| 'ghost' \| 'danger'`) | `'solid'` | Estilo visual del botón (reactivo a `--co-accent`). |
| `size` | `CoButtonSize` (`'sm' \| 'md' \| 'lg'`) | `'md'` | Altura (`32`, `38` o `44 px`) y tipografía. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Tipo HTML nativo del botón. |
| `icon` / `iconPosition` | `MaterialIcon \| null` / `'start' \| 'end'` | `null` / `'start'` | Icono opcional al inicio o al final. |
| `iconOnly` / `rounded` / `fullWidth` | `boolean` | `false` | Modo cuadrado solo icono, bordes píldora o ancho completo. |
| `loading` / `disabled` | `boolean` | `false` | Muestra spinner inline y bloquea interacciones. |
| `color` | `string \| null` | `null` | Sobrescribe `--co-accent` para esta instancia. |
| `clicked` *(output)* | `MouseEvent` | — | Se emite al pulsar cuando no está deshabilitado ni cargando. |

---

## 27. `CoButtonToggle` (`co-button-toggle`)

Botón conmutador y selector segmentado accesible (`ControlValueAccessor`). Cuando recibe `[options]` actúa como grupo segmentado o delineado (selección única con píldora deslizante animada o `multiple`); sin `[options]` actúa como botón conmutador individual (`[(pressed)]`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `options` | `readonly CoButtonToggleOption<T>[]` | `[]` | Opciones (`{ value, label?, icon?, ariaLabel?, disabled? }`). Si está vacío, renderiza botón toggle único. |
| `value` / `values` *(models)* | `T \| null` / `readonly T[]` | `null` / `[]` | Valor activo (modo único o `multiple`). |
| `multiple` / `allowDeselect` | `boolean` | `false` | Permite selección múltiple o deseleccionar el ítem activo en modo único. |
| `pressed` *(model)* | `boolean` | `false` | Estado pulsado en modo botón toggle individual. |
| `label` / `pressedLabel` / `icon` / `pressedIcon` | `string` / `MaterialIcon \| null` | `''` / `null` | Textos e iconos en modo botón individual. |
| `variant` / `size` | `'segmented' \| 'outline'` / `'sm' \| 'md' \| 'lg'` | `'segmented'` / `'md'` | Estilo y tamaño del control. |
| `fullWidth` / `disabled` | `boolean` | `false` | Ancho completo y estado deshabilitado. |

**Variables CSS:** `--co-bt-bg`, `--co-bt-active-bg`, `--co-bt-border`, `--co-bt-text`, `--co-bt-active-text`, `--co-bt-radius`, `--co-bt-font`.

---

## 28. `CoButtonGroup` (`co-button-group`)

Agrupador de botones (`<co-button>`, `<co-menu>` o `<button>`) con bordes unidos o espaciados en orientación horizontal o vertical (`role="group"`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `orientation` | `CoButtonGroupOrientation` (`'horizontal' \| 'vertical'`) | `'horizontal'` | Dirección del grupo. |
| `attached` | `boolean` | `true` | Fusiona bordes internos y aplana esquinas intermedias; en `false` aplica `--co-btn-group-gap`. |
| `fullWidth` | `boolean` | `false` | Expande los botones equitativamente al 100 % del contenedor. |
| `ariaLabel` | `string` | `'Button group'` | Etiqueta accesible del grupo. |

---

## 29. `CoList` (`co-list`)

Lista semántica estilizada que renderiza internamente `<ol>` para marcadores ordenados (`number`, `letter`, `letter-upper`, `roman`) y `<ul>` para marcadores no ordenados (`dot` por defecto, `icon` o `none`).

| Nombre | Tipo | Por defecto | Qué hace |
| --- | --- | --- | --- |
| `items` *(requerido)* | `readonly CoListItem<T>[]` | — | Elementos (`{ id?, label, description?, meta?, icon?, iconColor?, badge?, badgeVariant?, disabled?, data? }`). |
| `marker` | `CoListMarker` (`'dot' \| 'number' \| 'letter' \| 'letter-upper' \| 'roman' \| 'icon' \| 'none'`) | `'dot'` | Tipo de marcador (`dot` = punto por defecto; `number`/`letter`/`letter-upper`/`roman` usan `<ol>`; `dot`/`icon`/`none` usan `<ul>`). |
| `icon` | `MaterialIcon` | `'check_circle'` | Icono global cuando `marker="icon"` (cada ítem puede sobrescribirlo con `item.icon`). |
| `markerColor` | `string \| null` | `null` | Color personalizado para punto, icono o insignia ordinal (por defecto `--co-accent`). |
| `start` | `number` | `1` | Número inicial del `<ol>` ordenado. |
| `variant` | `CoListVariant` (`'plain' \| 'divided' \| 'bordered' \| 'card'`) | `'plain'` | Presentación visual de la lista. |
| `density` | `CoListDensity` (`'compact' \| 'comfortable' \| 'relaxed'`) | `'comfortable'` | Espaciado interno de los elementos. |
| `interactive` | `boolean` | `false` | Habilita hover animado, foco por teclado y evento `itemClick`. |
| `itemClick` *(output)* | `CoListItem<T>` | — | Se emite al pulsar o activar con teclado un ítem cuando `interactive` es `true`. |

**Variables CSS:** `--co-list-bg`, `--co-list-hover-bg`, `--co-list-border`, `--co-list-text`, `--co-list-muted`, `--co-list-marker-color`, `--co-list-radius`, `--co-list-gap`, `--co-list-font`.

---

## Ejemplo práctico completo

```ts
import { Component, signal } from '@angular/core';
import {
  CoAlert,
  CoAvatarGroup,
  CoBadge,
  CoCard,
  CoChipFilter,
  CoColorPicker,
  CoCommandPalette,
  CoCopyButton,
  CoDrawer,
  CoPageHeader,
  CoProgressBar,
  CoSearchInput,
  CoTabs,
  CoThemeToggle,
  type CoCommandItem,
  type CoTabItem,
} from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-workspace-overview',
  standalone: true,
  imports: [
    CoPageHeader,
    CoThemeToggle,
    CoAlert,
    CoCard,
    CoCardHeader,
    CoCardFooter,
    CoBadge,
    CoAvatarGroup,
    CoSearchInput,
    CoChipFilter,
    CoTabs,
    CoProgressBar,
    CoColorPicker,
    CoCopyButton,
    CoDrawer,
    CoCommandPalette,
  ],
  template: `
    <co-page-header
      name="Centro de Operaciones"
      subtitle="Componentes UI standalone con tematización en tiempo real"
      [routes]="[{ label: 'Panel', path: '/panel' }, { label: 'Operaciones' }]"
    >
      <co-avatar-group [items]="team" [max]="3" size="sm" />
      <co-color-picker [(value)]="accentHex" label="Acento" variant="pill" />
      <co-theme-toggle />
      <button type="button" (click)="drawerOpen.set(true)">Abrir detalles</button>
    </co-page-header>

    <co-alert
      variant="info"
      mode="detailed"
      title="Ventana de mantenimiento programada"
      [message]="'Inicio previsto: ' + maintenanceWindow.toString()"
      details="Los servicios permanecerán en modo solo lectura durante 10 minutos."
      actionLabel="Ver plan"
      [dismissible]="true"
    />

    <co-card [elevated]="true">
      <div coCardHeader style="display: flex; justify-content: space-between; align-items: center;">
        <strong>Catálogo de módulos</strong>
        <co-badge text="ACTIVO" variant="success" [pulse]="true" />
      </div>

      <co-search-input
        [(value)]="query"
        placeholder="Buscar módulo…"
        shortcutHint="/"
        focusKey="/"
      />

      <co-chip-filter
        [options]="filterOptions"
        [(selected)]="selectedTags"
        clearLabel="Limpiar"
      />

      <co-tabs [tabs]="tabs" [(activeTabId)]="activeTab" variant="pill" />

      <co-progress-bar
        label="Migración de activos"
        [value]="72"
        [bufferValue]="88"
        mode="buffer"
        [showValue]="true"
        [striped]="true"
      />

      <div coCardFooter style="display: flex; justify-content: space-between; align-items: center;">
        <co-copy-button
          variant="field"
          value="npm i @co-company/angular"
          label="Copiar"
          copiedLabel="Copiado"
        />
        <button type="button" (click)="paletteOpen.set(true)">Comandos (Ctrl+K)</button>
      </div>
    </co-card>

    <co-drawer [(open)]="drawerOpen" title="Inspector lateral" subtitle="Propiedades rápidas">
      <p>Color seleccionado: {{ accentHex() }}</p>
      <div coDrawerFooter>
        <button type="button" (click)="drawerOpen.set(false)">Cerrar</button>
      </div>
    </co-drawer>

    <co-command-palette
      [(open)]="paletteOpen"
      [commands]="commands"
      (commandSelect)="onCommand($event)"
    />
  `,
})
export class WorkspaceOverviewComponent {
  readonly maintenanceWindow = Temporal.PlainDateTime.from('2026-06-15T02:00:00');
  readonly accentHex = signal('#1652CC');
  readonly query = signal('');
  readonly selectedTags = signal<readonly string[]>(['ui']);
  readonly activeTab = signal<string | null>('overview');
  readonly drawerOpen = signal(false);
  readonly paletteOpen = signal(false);

  readonly team = [
    { name: 'Ana Morales', presence: 'online' as const },
    { name: 'Carlos Ríos', presence: 'away' as const },
    { name: 'Lucía Vega', presence: 'busy' as const },
    { name: 'Tomás Gil', presence: 'offline' as const },
  ];

  readonly filterOptions = [
    { value: 'ui', label: 'Interfaz', count: 24 },
    { value: 'charts', label: 'Gráficos', count: 11 },
    { value: 'media', label: 'Multimedia', count: 3 },
  ];

  readonly tabs: readonly CoTabItem[] = [
    { id: 'overview', label: 'Resumen', icon: 'home', content: 'Vista general de estado.' },
    { id: 'metrics', label: 'Métricas', badge: 4, content: 'Indicadores clave del sistema.' },
  ];

  readonly commands: readonly CoCommandItem[] = [
    { id: 'open-drawer', label: 'Abrir inspector lateral', group: 'Acciones', shortcut: 'D' },
    { id: 'clear-filters', label: 'Limpiar filtros', group: 'Acciones' },
  ];

  onCommand(cmd: CoCommandItem): void {
    if (cmd.id === 'open-drawer') this.drawerOpen.set(true);
    if (cmd.id === 'clear-filters') this.selectedTags.set([]);
  }
}
```
