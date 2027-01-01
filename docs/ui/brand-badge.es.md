> **Idioma:** [English](./brand-badge.md) | **Español** · [README del paquete](../../README.es.md)

# `CoBrandBadge`

```ts
import { CoBrandBadge } from '@co-company/angular/components/ui';
import type { CoBrandLogoVariant } from '@co-company/angular';
```

`CoBrandBadge` (`<co-brand-badge>`) renderiza una identidad de marca flexible que combina un prefijo superior opcional, un logotipo en imagen o SVG proyectado (con respaldo automático de monograma con iniciales), divisor y logotipo tipográfico (wordmark) opcionales, y una descripción inferior opcional.

**Cuándo usarlo**

- En barras laterales (`CoAppShell`: slots `[coShellBrand]`, `[coShellSidebarFooter]` y `[coShellSidebarFooterCollapsed]`).
- En pantallas de autenticación, pies de página o encabezados que requieran un renderizado consistente en modo claro y oscuro.
- Al leer `--co-brand-lockup-gap`, `--co-brand-divider-*` y `--co-brand-text-*`, se colapsa suavemente dentro de `CoAppShell` sin JavaScript adicional.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-brand-badge` |
| Standalone | Sí (`standalone: true`) |
| Detección de cambios | Por defecto (no define explícitamente `ChangeDetectionStrategy.OnPush`) |
| Directivas de host | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | Ninguna |
| Accesibilidad | `.co-lockup` incluye `[attr.aria-label]="brandName()"`; contiene un `<span class="co-sr-only">{{ brandName() }}</span>`; el SVG de respaldo usa `aria-hidden="true" focusable="false"`. |

### Tipos relacionados

| Tipo | Origen | Definición |
| --- | --- | --- |
| `CoBrandLogoVariant` | `@co-company/angular` | `'horizontal' \| 'lockup' \| 'isotype'` |

### Inputs

| Input | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `brandName` | `string` | `'Brand'` | Nombre de marca usado en el wordmark, `aria-label`, `alt` por defecto de imágenes y cálculo de iniciales. |
| `logoUrl` | `string` | `''` | URL principal del logotipo. Se usa como imagen lockup completa cuando `variant="lockup"` y `isotypeUrl` está vacío; en otros casos sirve de respaldo para el símbolo. |
| `isotypeUrl` | `string` | `''` | URL compacta cuadrada del símbolo/isotipo. Tiene prioridad sobre `logoUrl` en los modos `'isotype'` y `'horizontal'`. |
| `logoAlt` | `string` | `''` | Atributo `alt` personalizado para los elementos `<img>`. Si está vacío o solo contiene espacios, usa `brandName()`. |
| `useCustomSlot` | `boolean` | `false` | Oculta el monograma `<svg>` de iniciales por defecto cuando proyectas contenido propio mediante `[coBrandLogo]`. |
| `prefix` | `string` | `''` | Etiqueta pequeña opcional sobre el lockup (por ejemplo, `"Un producto de"`). |
| `variant` | `CoBrandLogoVariant` | `'horizontal'` | Controla la disposición: `'horizontal'` (símbolo + divisor vertical + wordmark), `'lockup'` (imagen `logoUrl` ancha si no hay `isotypeUrl`; si no, símbolo + wordmark sin divisor) o `'isotype'` (solo símbolo). |
| `showDescription` | `boolean` | `false` | Muestra el texto `description` debajo del lockup cuando es `true` y `description` no está vacío. |
| `description` | `string` | `''` | Texto descriptivo opcional renderizado bajo el lockup cuando `showDescription` es `true`. |
| `compact` | `boolean` | `false` | Reduce separaciones, altura del símbolo (`22px` frente a `28px`) y tamaño del wordmark (`0.82rem` frente a `0.95rem`). |
| `color` | `string \| null` | `null` | Heredado de `CoColorDirective`. Aplica variables `--co-*` locales en el elemento host. |

### Outputs

Ninguno.

### Proyección de contenido (`ng-content`)

| Selector de slot | Cuándo se renderiza | Notas |
| --- | --- | --- |
| `[coBrandLogo]` | Cuando `effectiveIsotypeUrl()` (`isotypeUrl().trim() \|\| logoUrl().trim()`) está vacío y no se cumple la rama de imagen exclusiva `'lockup'`. | Pasa `[useCustomSlot]="true"` para ocultar el monograma SVG de respaldo. |

### Métodos y propiedades públicas

Ninguno.

### Reglas de renderizado y respaldo

- **Cálculo de `brandInitials`:** Elimina caracteres no alfanuméricos (conservando espacios) y separa por espacios:
  - 0 palabras → `'BR'`
  - 1 palabra → primeros 2 caracteres en mayúsculas (p. ej., `'Acme'` → `'AC'`)
  - 2+ palabras → primera letra de las dos primeras palabras en mayúsculas (p. ej., `'Cloud Ops Studio'` → `'CO'`)
- **`variant === 'isotype'`:** Muestra `<img>` si `effectiveIsotypeUrl()` no está vacío; de lo contrario proyecta `[coBrandLogo]` (y el SVG de respaldo salvo que `useCustomSlot` sea `true`).
- **`variant === 'lockup'` con `logoUrl` y sin `isotypeUrl`:** Muestra `<img class="co-logo-img co-logo-img--lockup">` (ancho máximo `192px`, altura `28px`, o `22px` con `compact`).
- **Resto de casos (`'horizontal'`, o `'lockup'` con `isotypeUrl` o sin `logoUrl`):** Muestra el símbolo (`<img>`, `[coBrandLogo]` o SVG de respaldo), añade `.co-brand-divider` solo cuando `variant === 'horizontal'` y renderiza el texto `{{ brandName() }}`.

### Tokens DI y funciones proveedoras

Ninguno.

### Propiedades CSS personalizadas (`--co-*`)

| Propiedad | Respaldo | Propósito |
| --- | --- | --- |
| `--co-brand-lockup-gap` | `0.55rem` | Separación entre símbolo, divisor y wordmark. `CoAppShell` la anima a `0px` al colapsar. |
| `--co-brand-divider-width` | `1px` | Ancho del divisor vertical en modo `'horizontal'`. `CoAppShell` la anima a `0px` al colapsar. |
| `--co-brand-divider-opacity` | `0.45` | Opacidad del divisor. `CoAppShell` la anima a `0` al colapsar. |
| `--co-brand-text-max-width` | `280px` | Ancho máximo de `.co-brand-wordmark`. `CoAppShell` la anima a `0px` al colapsar. |
| `--co-brand-text-opacity` | `1` | Opacidad de `.co-brand-wordmark`. `CoAppShell` la anima a `0` al colapsar. |
| `--co-text-primary` | `currentColor` | Color del lockup, wordmark, trazo e iniciales del monograma SVG. |
| `--co-text-secondary` | `currentColor` | Color base en `.co-brand-badge`. |
| `--co-text-helper` | `#6b7280` | Color de `prefix` y `description`. |
| `--co-border-strong` | `currentColor` | Color de fondo del divisor vertical. |
| `--co-font-sans` | `system-ui, sans-serif` | Familia tipográfica del wordmark y del SVG de respaldo. |

---

## Ejemplos

### 1. Inicio rápido (Monograma automático de iniciales)

```ts
import { Component } from '@angular/core';
import { CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-header-brand',
  standalone: true,
  imports: [CoBrandBadge],
  template: `<co-brand-badge brandName="Cloud Ops" />`,
})
export class HeaderBrandComponent {}
```

Renderiza un monograma con borde redondeado mostrando `CO`, un divisor vertical sutil y el texto `Cloud Ops`.

### 2. Variantes (`horizontal`, `lockup`, `isotype`), prefijo y descripción

```html
<!-- Identidad horizontal completa con prefijo y descripción -->
<co-brand-badge
  brandName="Northwind Media"
  prefix="Impulsado por"
  isotypeUrl="/assets/northwind-symbol.svg"
  logoAlt="Símbolo de Northwind Media"
  variant="horizontal"
  [showDescription]="true"
  description="Suite de monitoreo y analítica de transmisiones en tiempo real."
/>

<!-- Lockup ancho en imagen (omitiendo isotypeUrl para usar logoUrl completo) -->
<co-brand-badge
  brandName="Northwind Media"
  logoUrl="/assets/northwind-lockup.svg"
  variant="lockup"
/>

<!-- Insignia isotipo compacta para encabezados estrechos o pies colapsados -->
<co-brand-badge
  brandName="Northwind Media"
  isotypeUrl="/assets/northwind-symbol.svg"
  variant="isotype"
  [compact]="true"
/>
```

### 3. SVG personalizado proyectado dentro de `CoAppShell`

```ts
import { Component } from '@angular/core';
import { CoAppShell, CoBrandBadge } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-shell-demo',
  standalone: true,
  imports: [CoAppShell, CoBrandBadge],
  template: `
    <co-app-shell [navItems]="navItems" [collapsible]="true">
      <co-brand-badge
        coShellBrand
        brandName="Beacon Analytics"
        [useCustomSlot]="true"
      >
        <svg coBrandLogo width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <rect width="28" height="28" rx="6" fill="var(--co-accent)" />
          <circle cx="14" cy="14" r="6" fill="var(--co-accent-contrast)" />
        </svg>
      </co-brand-badge>

      <div coShellSidebarFooter>
        <co-brand-badge
          brandName="Beacon"
          [prefix]="'Edición ' + year"
          [compact]="true"
        />
      </div>

      <co-brand-badge
        coShellSidebarFooterCollapsed
        brandName="Beacon"
        variant="isotype"
        [compact]="true"
      />
    </co-app-shell>
  `,
})
export class ShellDemoComponent {
  readonly year = Temporal.Now.plainDateISO().year;
  readonly navItems = [{ label: 'Resumen', route: '/overview', icon: 'home' }];
}
```

### 4. Tokens `--co-brand-*` personalizados y tema claro/oscuro

```css
/* Ajuste para barra lateral estrecha sin recompilar la librería */
.sidebar-brand {
  --co-brand-lockup-gap: 0.4rem;
  --co-brand-divider-opacity: 0.25;
  --co-brand-text-max-width: 180px;
}
```

```html
<co-brand-badge
  class="sidebar-brand"
  brandName="Apex Studio"
  color="#7c3aed"
/>
```

- **SSR y zoneless:** `CoBrandBadge` utiliza únicamente signal inputs y `computed()` puros sin APIs del navegador, por lo que es totalmente seguro para SSR y zoneless.
- **Tamaño de `[coBrandLogo]` personalizado:** Al proyectar un `<svg>` en línea, define `width` y `height` explícitos (por ejemplo `28px`, o `22px` con `[compact]="true"`) para alinearlo correctamente con el divisor y el wordmark.
