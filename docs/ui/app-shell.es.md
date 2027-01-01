> **Idioma:** [English](./app-shell.md) | **Español** · [README del paquete](../../README.es.md)

# `CoAppShell` (`co-app-shell`)

```ts
import {
  CoAppShell,
  type AppShellHoverMode,
} from '@co-company/angular/components/ui';
import type { AppShellNavItem } from '@co-company/angular';
```

## Descripción general

`CoAppShell` es un contenedor de layout de aplicación a pantalla completa (`100vh` / `100dvh`) que combina una barra lateral colapsable con árbol de navegación, una barra superior (*topbar*) opcional fija o desplazable, un cajón móvil responsivo (activado por debajo de `960px`) y el área principal de contenido.

Úsalo como estructura raíz en paneles autenticados, consolas de administración y aplicaciones con múltiples secciones que necesiten:
- Navegación lateral jerárquica con encabezados de sección no interactivos, insignias (*badges*), fragmentos, *query params* y grupos anidados desplegables.
- Controles de colapso en escritorio (en el encabezado del *sidebar* o en el *topbar*) con expansión opcional al pasar el cursor (`overlay` o `push`).
- Detección automática de ruta activa y expansión de grupos ancestros mediante Angular `Router` (`optional: true`).
- Persistencia segura en SSR mediante `sessionStorage` para la última ruta visitada, grupos expandidos y estado colapsado.
- Personalización dinámica con propiedades CSS `--co-shell-*` y sobrescritura de acento por instancia con `[color]` vía `CoColorDirective`.

> **Nota sobre detección de cambios y modo zoneless:** `CoAppShell` utiliza la estrategia de detección de cambios por defecto (no declara `OnPush` explícitamente en el decorador `@Component`), pero su API es 100 % basada en Signals (`input()`, `output()`, `signal()`, `computed()`, `linkedSignal()`). Funciona correctamente dentro de padres `OnPush`, aplicaciones *zoneless* y entornos SSR (todo acceso a `window.sessionStorage` está protegido con `isPlatformBrowser(PLATFORM_ID)`).

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoAppShell` | Clase (`@Component`) | `@co-company/angular/components/ui` | Contenedor standalone de layout de aplicación (`co-app-shell`). |
| `AppShellHoverMode` | Tipo | `@co-company/angular/components/ui` | `'overlay' \| 'push'` — define si la expansión al pasar el mouse flota sobre el contenido o lo desplaza. |
| `AppShellNavItem` | Interfaz | `@co-company/angular` | Estructura de nodo de navegación aceptada por `[navItems]`. |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-app-shell` |
| Standalone | `true` |
| Detección de cambios | Por defecto (API basada en Signals) |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `MatButtonModule`, `NgTemplateOutlet`, `RouterLink`, `CoIcon` |
| Dependencias DI | `BreakpointObserver`, `DestroyRef`, `Router` (`optional: true`), `PLATFORM_ID` |
| Breakpoint móvil | `(max-width: 960px)` |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `navItems` | `readonly AppShellNavItem[]` | `[]` | Árbol de elementos de navegación, encabezados de sección y grupos anidados desplegables. |
| `collapsed` | `boolean` | `false` | Estado colapsado inicial/vinculado del *sidebar* en escritorio (respaldado por `linkedSignal`). |
| `collapsible` | `boolean` | `true` | Muestra u oculta el botón de colapsar en escritorio. |
| `collapseButtonPosition` | `'sidebar' \| 'topbar'` | `'sidebar'` | Ubica el botón de colapsar en el encabezado del *sidebar* o al inicio del *topbar*. |
| `expandOnHover` | `boolean` | `false` | Expande temporalmente el *sidebar* colapsado en escritorio al pasar el cursor. |
| `hoverExpandMode` | `AppShellHoverMode` | `'overlay'` | `'overlay'` superpone el *sidebar* sobre el contenido (`z-index: 50`, sombra); `'push'` ensancha el slot y empuja el contenido. |
| `hoverDelayMs` | `number` | `60` | Retardo en ms antes de expandir al hacer *hover* (mínimo `90ms` al salir cuando es distinto de cero; `0` actúa al instante). |
| `hideFooterWhenCollapsed` | `boolean` | `false` | Si es `true`, oculta `.co-shell-sidebar-footer` completamente al colapsar. Por defecto permanece visible y se adapta al ancho reducido. |
| `showTopbar` | `boolean` | `true` | Muestra u oculta la barra superior. En móvil con `showTopbar = false`, renderiza un botón flotante (`.co-shell-mobile-menu-fab`). |
| `stickyTopbar` | `boolean` | `true` | Fija la barra superior mientras solo `<main class="co-shell-content">` hace scroll. Si es `false`, la barra superior se desplaza junto al contenido. |
| `accordionNav` | `boolean` | `false` | Si es `true`, al expandir un grupo de primer nivel se cierran los grupos hermanos. |
| `persistNavState` | `boolean` | `true` | Guarda `lastRoute`, claves de grupos `expanded` y estado `collapsed` en `window.sessionStorage` (seguro en SSR). |
| `navStorageKey` | `string` | `'co-app-shell-nav'` | Clave de `sessionStorage` utilizada cuando `persistNavState` está activo. |
| `autoRestoreLastRoute` | `boolean` | `false` | Si es `true` y la ruta actual es `'/'`, redirige a la última ruta guardada (`lastRoute`, si es distinta de `'/'`) mediante `Router.navigateByUrl`. |
| `navAriaLabel` | `string` | `'Main navigation'` | Atributo `aria-label` aplicado a `<aside class="co-shell-sidebar">`. |
| `menuAriaLabel` | `string` | `'Open menu'` | Atributo `aria-label` del botón de menú móvil. |
| `expandLabel` | `string` | `'Expand sidebar'` | `aria-label` y `title` del botón de colapsar cuando está colapsado. |
| `collapseLabel` | `string` | `'Collapse sidebar'` | `aria-label` y `title` del botón de colapsar cuando está expandido. |
| `expandIcon` | `MaterialIcon` | `'chevron_right'` | Icono mostrado en el botón cuando el *sidebar* está colapsado. |
| `collapseIcon` | `MaterialIcon` | `'chevron_left'` | Icono mostrado en el botón cuando el *sidebar* está expandido. |
| `menuIcon` | `MaterialIcon` | `'menu'` | Icono del botón de apertura de menú en móvil. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado localmente como `--co-accent` y tokens derivados. Los valores inválidos se ignoran. |

### Outputs

| Output | Payload | Descripción |
| --- | --- | --- |
| `collapsedChange` | `boolean` | Se emite cuando el usuario pulsa el botón de colapsar en escritorio (`true` si colapsó, `false` si se expandió). |
| `activeRouteChange` | `string` | Se emite en cada `NavigationEnd` del `Router` con `ev.urlAfterRedirects \|\| ev.url \|\| '/'`. |

### Signals públicos

| Propiedad | Tipo | Valor inicial | Descripción |
| --- | --- | --- | --- |
| `activeUrl` | `WritableSignal<string>` | `'/'` | URL normalizada actual seguida por `CoAppShell` (inicializada desde `router.url` si hay `Router`). |
| `lastSavedRoute` | `WritableSignal<string \| null>` | `null` | Última ruta restaurada o guardada en `sessionStorage`. |

### Métodos públicos

`CoAppShell` no expone métodos públicos. Todos los manejadores (`toggleCollapse`, `toggleGroup`, `closeMobileDrawer`, `onNavSelect`, etc.) son `protected` o `private`.

### Slots de contenido proyectado (`ng-content`)

| Selector | Contenedor | Notas |
| --- | --- | --- |
| `[coShellBrand]` | `.co-shell-brand-slot` | Logotipo o `<co-brand-badge>`. Al colapsar, el shell establece `--co-brand-lockup-gap: 0px`, `--co-brand-divider-width: 0px`, `--co-brand-divider-opacity: 0`, `--co-brand-text-max-width: 0px` y `--co-brand-text-opacity: 0`. |
| `[coShellSidebarFooter]` | `.co-shell-footer-expanded` | Contenido del pie del *sidebar* expandido. El contenedor completo se oculta automáticamente vía `:has(...)` si ambos slots están vacíos. |
| `[coShellSidebarFooterCollapsed]` | `.co-shell-footer-collapsed` | Pie compacto opcional visible cuando el *sidebar* está colapsado. Si contiene elementos, reemplaza suavemente a `[coShellSidebarFooter]`. |
| `[coShellTopbarStart]` | `.co-shell-topbar-start` | Zona izquierda/inicial del *topbar* (se ubica después del botón de menú móvil o de colapso en *topbar*). |
| `[coShellTopbarEnd]` | `.co-shell-topbar-end` | Zona derecha/final del *topbar* (por ejemplo, `<co-theme-toggle>`, acciones o badges). |
| *(por defecto)* | `<main class="co-shell-content">` | Contenido principal de la vista o `<router-outlet />`. |

### Interfaz `AppShellNavItem`

```ts
export interface AppShellNavItem {
  readonly id?: string;
  readonly label: string;
  readonly isSection?: boolean;
  readonly route?: string;
  readonly fragment?: string;
  readonly queryParams?: Readonly<Record<string, string | number | boolean>>;
  readonly icon?: MaterialIcon;
  readonly exact?: boolean;
  readonly badge?: string | number | null;
  readonly children?: readonly AppShellNavItem[];
  readonly expanded?: boolean;
}
```

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | No | Clave estable para persistencia de submenús. Si se omite, usa `route#fragment`, `route` o `${parentKey}/${index}:${label}`. |
| `label` | `string` | Sí | Etiqueta visible del ítem o sección. |
| `isSection` | `boolean` | No | Renderiza un encabezado plano no clicable (`role="presentation"`). Se oculta al colapsar. |
| `route` | `string` | No | Ruta de navegación para `RouterLink`. Opcional en carpetas/grupos que solo despliegan `children`. |
| `fragment` | `string` | No | Fragmento hash de la URL para coincidencia activa y navegación a sección. |
| `queryParams` | `Readonly<Record<string, string \| number \| boolean>>` | No | Parámetros de consulta pasados a `RouterLink`. |
| `icon` | `MaterialIcon` | No | Nombre del icono Material (`1.2rem` en nivel superior, `1.05rem` anidado). Se ignora si `isSection` es `true`. |
| `exact` | `boolean` | No | Desactiva la coincidencia por prefijo para rutas hijas cuando es `true`. |
| `badge` | `string \| number \| null` | No | Insignia opcional en forma de píldora. Se oculta al colapsar. |
| `children` | `readonly AppShellNavItem[]` | No | Elementos hijos anidados en un contenedor animado con CSS Grid. |
| `expanded` | `boolean` | No | Inicia el grupo desplegado en la hidratación inicial. |

### Coincidencia de rutas, *hover* y persistencia

- **Puntuación de coincidencia activa:**
  1. Ruta + fragmento exactos: `1000 + path.length + fragment.length`
  2. Ruta exacta (sin fragmento objetivo): `500 + path.length`
  3. Coincidencia por prefijo (si `!item.exact && target.path !== '/' && current.path.startsWith(target.path + '/')`): `100 + target.path.length`
- **Ítems padre con `route` y `children`:** Se renderizan como fila dividida: el enlace navega y expande el grupo, mientras el botón chevron alterna la expansión de forma independiente.
- **Protección de expansión por *hover*:** Colapsar manualmente activa una bandera interna que suprime la expansión por *hover* hasta que el puntero sale del *sidebar*. Hacer clic en un enlace mientras está expandido por *hover* también lo colapsa hasta que salga el puntero.
- **Tolerancia en almacenamiento:** `readNavState` y `saveNavState` validan `isPlatformBrowser(this.platformId)` y envuelven `window.sessionStorage` en `try`/`catch`, evitando errores en modo restringido o por cuota excedida.
- **Errores lanzados:** Ninguno. `CoAppShell` no lanza excepciones si `Router` no está provisto (`{ optional: true }`) o si el almacenamiento no está disponible.

### Propiedades CSS personalizadas (`--co-shell-*`)

Los valores corresponden a `styles/tokens.css` (importado con `@import '@co-company/angular/styles/tokens.css'`). Los *fallbacks* inline aplican si no se carga `tokens.css`.

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Descripción |
| --- | --- | --- | --- |
| `--co-shell-bg` | `var(--co-bg)` | `var(--co-bg, #f8f9fa)` | Fondo exterior del shell. |
| `--co-shell-sidebar-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Fondo del *sidebar*. |
| `--co-shell-sidebar-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Borde derecho del *sidebar*. |
| `--co-shell-sidebar-width` | `256px` | `256px` | Ancho del *sidebar* expandido en escritorio. |
| `--co-shell-sidebar-collapsed-width` | `76px` | `76px` | Ancho del *sidebar* colapsado en escritorio. |
| `--co-shell-brand-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Borde inferior del bloque de marca. |
| `--co-shell-topbar-bg` | `var(--co-surface-layer-1)` | `var(--co-surface-layer-1, #ffffff)` | Fondo de la barra superior. |
| `--co-shell-topbar-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Borde inferior de la barra superior. |
| `--co-shell-topbar-height` | `60px` | `60px` | Alto del encabezado de marca y altura mínima del *topbar*. |
| `--co-shell-item-color` | `var(--co-text-secondary)` | `var(--co-text-secondary, #4a525a)` | Color base de texto e iconos de navegación. |
| `--co-shell-item-hover-bg` | `var(--co-surface-layer-2)` | `var(--co-surface-layer-2, #f1f3f5)` | Fondo en estado *hover*/*focus*. |
| `--co-shell-item-hover-color` | `var(--co-text-primary)` | `var(--co-text-primary, #1d1d1b)` | Color en estado *hover*/*focus*. |
| `--co-shell-item-active-bg` | `color-mix(in srgb, var(--co-accent) 13%, var(--co-surface-layer-2))` | Igual con fallbacks `#1652cc` / `#ecece9` | Fondo de la píldora activa. |
| `--co-shell-item-active-color` | `var(--co-accent)` | `var(--co-accent, #1652cc)` | Color de ítem activo y grupo ancestro activo. |
| `--co-shell-item-active-border` | `transparent` | `transparent` | Color de borde del ítem activo. |
| `--co-shell-item-active-shadow` | `none` | `none` | Sombra del ítem activo. |
| `--co-shell-item-radius` | `var(--co-radius-md)` | `var(--co-radius-md, 8px)` | Radio de esquina de los ítems (`6px` en `tokens.css`). |
| `--co-shell-item-height` | `40px` | `40px` | Altura de ítems de nivel superior (los anidados usan `34px`). |
| `--co-shell-section-color` | `var(--co-text-helper)` | `var(--co-text-helper, #61615c)` | Color de los encabezados de sección. |
| `--co-shell-badge-bg` | `var(--co-status-neutral-bg)` | `var(--co-status-neutral-bg, #f3f4f6)` | Fondo de la insignia numérica o de texto. |
| `--co-shell-badge-color` | `inherit` | `inherit` | Color del texto de la insignia. |
| `--co-shell-footer-border` | `var(--co-border-subtle)` | `var(--co-border-subtle, #e2e6ea)` | Borde superior del pie del *sidebar*. |

---

## Ejemplos

### 1. Inicio rápido — Layout básico de aplicación

```ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import {
  CoAppShell,
  CoBrandBadge,
  CoThemeToggle,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge, CoThemeToggle],
  template: `
    <co-app-shell
      [navItems]="navItems"
      [collapsed]="sidebarCollapsed()"
      (collapsedChange)="onCollapsedChange($event)"
      (activeRouteChange)="onRouteChange($event)"
    >
      <co-brand-badge coShellBrand brandName="Consola Studio" />

      <span coShellTopbarStart>
        Sincronizado {{ lastSynced() }}
      </span>

      <div coShellTopbarEnd>
        <co-theme-toggle />
      </div>

      <router-outlet />
    </co-app-shell>
  `,
})
export class AppLayoutComponent {
  readonly sidebarCollapsed = signal(false);

  // Marca temporal con TC39 Temporal (sin Date heredado)
  readonly lastSynced = signal(
    Temporal.Now.zonedDateTimeISO().toPlainTime().toString({ smallestUnit: 'minute' }),
  );

  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Resumen', route: '/dashboard', icon: 'home', exact: true },
    { label: 'Transmisiones', route: '/broadcasts', icon: 'live_tv', badge: 4 },
    { label: 'Configuración', route: '/settings', icon: 'settings' },
  ];

  onCollapsedChange(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }

  onRouteChange(_url: string): void {
    this.lastSynced.set(
      Temporal.Now.zonedDateTimeISO().toPlainTime().toString({ smallestUnit: 'minute' }),
    );
  }
}
```

### 2. Expansión por *hover*, secciones, grupos anidados y pie compacto

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import {
  CoAppShell,
  CoBrandBadge,
  CoIcon,
  type AppShellHoverMode,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge, CoIcon],
  template: `
    <co-app-shell
      [navItems]="navItems"
      [collapsed]="true"
      [expandOnHover]="true"
      [hoverExpandMode]="hoverMode"
      [hoverDelayMs]="80"
      [accordionNav]="true"
      [autoRestoreLastRoute]="true"
      navStorageKey="admin-console-nav"
      collapseButtonPosition="topbar"
      navAriaLabel="Navegación administrativa"
      menuAriaLabel="Abrir menú administrativo"
    >
      <co-brand-badge coShellBrand brandName="Plataforma Ops" />

      <div coShellSidebarFooter>
        <small>Compilación {{ buildDate }}</small>
      </div>

      <co-icon coShellSidebarFooterCollapsed icon="info" size="1.1rem" ariaLabel="Información" />

      <router-outlet />
    </co-app-shell>
  `,
})
export class AdminShellComponent {
  readonly hoverMode: AppShellHoverMode = 'overlay';

  // Uso de Temporal.PlainDate para metadatos de versión
  readonly buildDate = Temporal.PlainDate.from('2026-12-31').toString();

  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Operaciones', isSection: true },
    {
      id: 'grp-analytics',
      label: 'Analítica',
      icon: 'graphic_eq',
      route: '/analytics',
      expanded: true,
      children: [
        { label: 'Tráfico', route: '/analytics/traffic', fragment: 'overview' },
        { label: 'Errores', route: '/analytics/errors', badge: 2 },
      ],
    },
    { label: 'Administración', isSection: true },
    {
      id: 'grp-system',
      label: 'Sistema',
      icon: 'tune',
      children: [
        { label: 'Usuarios', route: '/admin/users', queryParams: { active: true } },
        { label: 'Auditoría', route: '/admin/audit' },
      ],
    },
  ];
}
```

### 3. Tema personalizado, claro/oscuro y sobrescritura con `[color]`

```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import type { AppShellNavItem } from '@co-company/angular';
import { CoAppShell, CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-branded-shell',
  standalone: true,
  imports: [RouterOutlet, CoAppShell, CoBrandBadge],
  styles: `
    .brand-shell {
      /* Se adapta automáticamente a tema claro/oscuro con light-dark() */
      --co-shell-sidebar-bg: light-dark(#fafaf9, #1c1917);
      --co-shell-topbar-bg: light-dark(#fafaf9, #1c1917);
      --co-shell-sidebar-width: 240px;
      --co-shell-sidebar-collapsed-width: 72px;
      --co-shell-item-radius: 10px;
      --co-shell-item-active-border: color-mix(in srgb, var(--co-accent) 30%, transparent);
    }
  `,
  template: `
    <co-app-shell
      class="brand-shell"
      color="#0f766e"
      [navItems]="navItems"
      [showTopbar]="false"
      [hideFooterWhenCollapsed]="true"
    >
      <co-brand-badge coShellBrand brandName="Media Hub" />
      <router-outlet />
    </co-app-shell>
  `,
})
export class BrandedShellComponent {
  readonly navItems: readonly AppShellNavItem[] = [
    { label: 'Biblioteca', route: '/library', icon: 'description' },
    { label: 'Cargas', route: '/uploads', icon: 'cloud_upload' },
  ];
}
```

### 4. Uso en SSR o sin `Router`

Al renderizar dentro de un prototipo o prueba sin `provideRouter(...)`, `CoAppShell` inyecta `Router` con `{ optional: true }` y omite de forma segura las suscripciones de rutas manteniendo operativo el *sidebar*, el cajón móvil y el contenido proyectado.

```ts
import { Component } from '@angular/core';
import { CoAppShell } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-minimal-shell',
  standalone: true,
  imports: [CoAppShell],
  template: `
    <!-- persistNavState="false" evita escribir en sessionStorage en vistas previas -->
    <co-app-shell [persistNavState]="false" [stickyTopbar]="false">
      <div coShellTopbarStart><strong>Reporte de estado</strong></div>
      <p>Generado en {{ generatedAt }}</p>
    </co-app-shell>
  `,
})
export class MinimalShellComponent {
  readonly generatedAt = Temporal.Now.instant().toString();
}
```
