> **Idioma:** [English](./theme-toggle.md) | **Español** · [README del paquete](../../README.es.md)

# `CoThemeToggle`

```ts
import { CoThemeToggle } from '@co-company/angular/components/ui';
```

`CoThemeToggle` (`<co-theme-toggle>`) es un botón de icono standalone que alterna la aplicación entre los temas claro y oscuro a través de `CoThemeService`. Combina un botón de icono accesible de Angular Material y tooltip con transiciones circulares animadas (View Transitions) originadas en el punto del clic (o en el centro del botón al activarse con teclado).

**Cuándo usarlo**

- Colócalo en la barra superior de tu aplicación, en el slot `[coShellTopbarEnd]` de `CoAppShell` o en barras de ajustes para alternar tema en un solo clic.
- Si necesitas un selector de 3 estados (`'system'`, `'light'`, `'dark'`), crea un control propio conectado directamente a `CoThemeService.setPreference(...)`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-theme-toggle` |
| Standalone | Sí (`standalone: true`) |
| Detección de cambios | Por defecto (no define explícitamente `ChangeDetectionStrategy.OnPush`) |
| Directivas de host | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `MatButtonModule`, `MatTooltipModule`, `CoIcon` |
| Servicio inyectado | `CoThemeService` (`@co-company/angular/services`, `providedIn: 'root'`) |
| Accesibilidad | `<button mat-icon-button type="button">` con `[attr.aria-label]` y `[matTooltip]` sincronizados |

### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `switchToLightLabel` | `string` | `'Switch to light theme'` | Tooltip y `aria-label` mostrados cuando el tema efectivo es `'dark'`. |
| `switchToDarkLabel` | `string` | `'Switch to dark theme'` | Tooltip y `aria-label` mostrados cuando el tema efectivo es `'light'`. |
| `color` | `string \| null` | `null` | Heredado de `CoColorDirective`. Valida valores `hex`, `rgb`, `rgba`, `hsl`, `hsla` u `oklch` y aplica propiedades CSS locales `--co-*` y `--mat-*` al elemento host. |

### Outputs

Ninguno. Los cambios de estado del tema se escriben directamente en `CoThemeService`, que expone signals reactivas (`preference`, `effectiveTheme`, `isDark`).

### Proyección de contenido (`ng-content`)

Ninguna. Renderiza `<co-icon [icon]="theme.isDark() ? 'light_mode' : 'dark_mode'" />` dentro del botón de icono.

### Métodos y propiedades públicas

Ninguno. `tooltipText` y `onToggle(event: MouseEvent)` son `protected`.

### Tokens DI y funciones proveedoras relacionadas (`CoThemeService`)

`CoThemeToggle` depende de `CoThemeService` (`@co-company/angular/services`), que lee opcionalmente `CO_THEME_CONFIG` desde `@co-company/angular`.

| Símbolo | Origen | Tipo / Firma | Descripción |
| --- | --- | --- | --- |
| `CO_THEME_CONFIG` | `@co-company/angular` | `InjectionToken<CoThemeConfig>` | Configura la clave de almacenamiento, las clases CSS de transición y la preferencia inicial. |
| `provideCoAngular` | `@co-company/angular` | `(options?: CoAngularProviderOptions) => EnvironmentProviders` | Helper de arranque que acepta `theme: CoThemeConfig`. |
| `CoThemeConfig` | `@co-company/angular` | `{ readonly storageKey?: string; readonly transitionClass?: string; readonly fallbackClass?: string; readonly defaultPreference?: ThemePreference }` | Valores por defecto: `storageKey: 'co-color-scheme'`, `transitionClass: 'co-theme-transitioning'`, `fallbackClass: 'co-theme-fallback-transition'`, `defaultPreference: 'system'`. |

### Comportamiento y accesibilidad

1. **Icono y etiqueta accesible dinámicos:** Cuando `theme.isDark()` es `true`, muestra el icono `light_mode` y asigna `switchToLightLabel()` a `aria-label` y `matTooltip`. En caso contrario muestra `dark_mode` con `switchToDarkLabel()`.
2. **Origen de la View Transition:**
   - En clics de puntero, `onToggle` envía `{ x: event.clientX, y: event.clientY }` a `theme.toggle(origin)`.
   - En activación por teclado (`event.clientX === 0 && event.clientY === 0`), mide `event.currentTarget.getBoundingClientRect()` y envía el centro del botón `{ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }`.
3. **Alineación con preferencia del sistema:** `CoThemeService.toggle()` cambia al tema efectivo opuesto; si coincide con `prefers-color-scheme` del SO, guarda `'system'` y elimina la entrada en `localStorage`.
4. **Movimiento reducido:** Si `prefers-reduced-motion: reduce` está activo, `CoThemeService` omite la transición circular y la clase de respaldo, aplicando el cambio de inmediato.
5. **Sincronización entre pestañas:** `CoThemeService` escucha el evento `storage` del navegador para `storageKey` y actualiza todas las pestañas abiertas.
6. **Actualización del DOM:** Establece o elimina `data-theme="light" | "dark"` en `document.documentElement` y actualiza `<meta name="color-scheme">` si existe.

### Propiedades CSS y clases de transición

`CoThemeToggle` no declara un bloque `styles` propio. Hereda estilos del botón de icono de Angular Material, `CoColorDirective` y `@co-company/angular/styles/tokens.css`:

| Clase / Propiedad | Definida en | Propósito |
| --- | --- | --- |
| `:root.co-theme-transitioning::view-transition-new(root)` | `tokens.css` | Eleva la nueva instantánea raíz (`z-index: 9999`) durante la View Transition circular. |
| `:root.co-theme-fallback-transition` | `tokens.css` | Transición suave de `280ms` en color/fondo/borde para navegadores sin `document.startViewTransition`. |
| `--co-bg`, `--co-surface-layer-1`, `--co-text-primary`, `--co-accent` | `tokens.css` | Tokens principales con `light-dark()` que se actualizan al cambiar `data-theme` o `color-scheme`. |

---

## Ejemplos

### 1. Inicio rápido en el topbar de `CoAppShell`

```ts
import { Component } from '@angular/core';
import { CoAppShell, CoThemeToggle } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CoAppShell, CoThemeToggle],
  template: `
    <co-app-shell [navItems]="navItems">
      <div coShellTopbarEnd>
        <co-theme-toggle />
      </div>
      <router-outlet />
    </co-app-shell>
  `,
})
export class LayoutComponent {
  readonly navItems = [{ label: 'Inicio', route: '/dashboard', icon: 'home' }];
}
```

### 2. Etiquetas localizadas y clave de almacenamiento con `provideCoAngular`

```ts
// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCoAngular({
      theme: {
        storageKey: 'acme-portal-theme',
        defaultPreference: 'system',
        transitionClass: 'co-theme-transitioning',
        fallbackClass: 'co-theme-fallback-transition',
      },
    }),
  ],
};
```

```html
<!-- header.component.html -->
<co-theme-toggle
  switchToLightLabel="Cambiar a tema claro"
  switchToDarkLabel="Cambiar a tema oscuro"
/>
```

### 3. Observar el tema activo y aplicar `[color]` personalizado

```ts
import { Component, effect, inject, signal } from '@angular/core';
import { CoThemeToggle } from '@co-company/angular/components/ui';
import { CoThemeService } from '@co-company/angular/services';

@Component({
  selector: 'app-appearance-bar',
  standalone: true,
  imports: [CoThemeToggle],
  template: `
    <div class="appearance-bar">
      <span>Tema activo: {{ theme.effectiveTheme() }}</span>
      <co-theme-toggle color="#0f766e" />
      @if (lastChangedAt(); as ts) {
        <small>Actualizado {{ ts.toString({ smallestUnit: 'second' }) }}</small>
      }
    </div>
  `,
})
export class AppearanceBarComponent {
  protected readonly theme = inject(CoThemeService);
  readonly lastChangedAt = signal<Temporal.Instant | null>(null);

  constructor() {
    effect(() => {
      // Registra cambios reactivos de tema sin usar la API heredada Date
      this.theme.effectiveTheme();
      this.lastChangedAt.set(Temporal.Now.instant());
    });
  }
}
```

### 4. Notas sobre SSR y zoneless

- **Seguro para SSR:** `CoThemeService` protege `localStorage`, `window.matchMedia`, el listener de `storage` y `startViewTransition` con `isPlatformBrowser(PLATFORM_ID)`. Durante SSR, `effectiveTheme()` resuelve de forma segura a partir de `defaultPreference` (por defecto `'system'`, resultando en `'light'`).
- **Compatible con zoneless:** El icono, tooltip y `aria-label` se derivan directamente de signals (`theme.isDark()` y `computed()`).
- **Importante:** Importa `@co-company/angular/styles/tokens.css` de forma global para activar las reglas `.co-theme-transitioning` y `.co-theme-fallback-transition`.
