> **Idioma:** [English](./tabs.md) | **Español** · [README del paquete](../../README.es.md)

# `CoTabs` (`co-tabs`)

```ts
import {
  CoTabs,
  type CoTabItem,
  type CoTabsVariant,
} from '@co-company/angular/components/ui';
```

## Descripción general

`CoTabs` es un componente de pestañas independiente (*standalone*), `OnPush` y navegable con teclado que admite los estilos `underline` y `pill` con indicador deslizante fluido (`co-tabs-glider`), transiciones direccionales de panel, iconos e insignias opcionales, *roving* `tabindex` y tematización mediante propiedades CSS personalizadas.

### Cuándo usarlo

- Organizar vistas hermanas (Resumen, Registros, Métricas, Ajustes) bajo un mismo encabezado sin cambiar de ruta.
- Selectores segmentados tipo píldora (`variant="pill"`) dentro de tarjetas o paneles de inspección.
- Usa `CoStepper` para flujos secuenciales de varios pasos con estados completados y botones Anterior/Siguiente/Finalizar.

---

## Referencia de la API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-tabs` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `CoIcon` |
| Slots `ng-content` proyectados | Un único slot predeterminado sin nombre `<ng-content />` dentro del `role="tabpanel"` activo, debajo del párrafo opcional `panel.content`. |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoTabsVariant` | `type` | `'underline' \| 'pill'` |
| `CoTabItem` | `interface` | Descriptor de pestaña para el arreglo `tabs`. |
| `CoTabs` | `class` | Componente independiente de pestañas accesibles con indicador deslizante. |

### Interfaz `CoTabItem`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | Sí | Identificador único usado para seguimiento, `activeTabId`, `id="co-tab-<id>"`, `aria-controls="co-tabpanel-<id>"` e `id="co-tabpanel-<id>"`. |
| `label` | `string` | Sí | Texto visible en el botón de la pestaña. |
| `icon` | `MaterialIcon` | No | Icono opcional inicial renderizado a `1.05rem`. |
| `badge` | `string \| number` | No | Insignia tipo píldora opcional después de la etiqueta (por ejemplo contadores). |
| `disabled` | `boolean` | No | Deshabilita clic, navegación con teclado y selección automática de respaldo. |
| `content` | `string` | No | Párrafo opcional de texto plano renderizado dentro del panel activo encima de `<ng-content />`. |

### Inputs y Models

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `tabs` | `input()` | `readonly CoTabItem[]` | `[]` | Arreglo de definiciones de pestañas. |
| `activeTabId` | `model()` | `string \| null` | `null` | ID de la pestaña activa. Admite enlace bidireccional (`[(activeTabId)]`). Si `tabs()` no está vacío y `activeTabId()` es `null` o no existe, un `effect` lo inicializa con la primera pestaña habilitada (o `tabs()[0]`). |
| `variant` | `input()` | `CoTabsVariant` | `'underline'` | Estilo visual: línea inferior deslizante (`'underline'`) o contenedor de píldoras (`'pill'`). |
| `ariaLabel` | `input()` | `string` | `'Tabs'` | Etiqueta accesible aplicada al contenedor `role="tablist"`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color de acento por instancia aplicado a las variables `--co-*` del host. |

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `tabChange` | `CoTabItem` | Emitido cuando se selecciona una pestaña habilitada mediante clic, teclado o `selectTab()`. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `selectTab` | `selectTab(tab: CoTabItem): void` | No hace nada si `tab.disabled`. Calcula dirección (`'right'` o `'left'`) respecto a la pestaña anterior, actualiza `activeTabId` y emite `tabChange`. |

### Navegación por teclado

Gestionada en el elemento `role="tablist"` (cuando existen al menos 2 pestañas habilitadas):

| Tecla | Acción |
| --- | --- |
| `ArrowRight` | Selecciona la siguiente pestaña habilitada (vuelve al inicio al llegar al final). |
| `ArrowLeft` | Selecciona la pestaña habilitada anterior (vuelve al final al llegar al inicio). |
| `Home` | Selecciona la primera pestaña habilitada. |
| `End` | Selecciona la última pestaña habilitada. |

### Tokens de DI y funciones proveedoras

No exporta ninguno. Internamente inyecta `PLATFORM_ID` y `DestroyRef` para proteger y desconectar `ResizeObserver` en el navegador.

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-tabs-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica de la lista de pestañas y paneles. |
| `--co-tabs-border` | `var(--co-border-subtle, #deded9)` | Color del borde inferior en variante `'underline'`. |
| `--co-tabs-bg` | `transparent` | Fondo de la lista de pestañas en variante `'underline'`. |
| `--co-tabs-radius` | `var(--co-radius-md, 6px)` | Radio exterior del contenedor de pestañas en variante `'pill'`. |
| `--co-tabs-indicator` | `var(--co-accent, #1652cc)` | Color del indicador deslizante inferior (y respaldo estático SSR). |
| `--co-tabs-text` | `var(--co-text-secondary, #4a4a46)` | Color de texto de las pestañas inactivas. |
| `--co-tabs-active-text` | `var(--co-accent, #1652cc)` | Color de etiqueta e insignia de la pestaña activa. |
| `--co-tabs-active-bg` | `var(--co-accent-subtle, #e8effc)` | Color de fondo de la insignia. |
| `--co-surface-layer-1` | `#ffffff` | Fondo de la píldora activa deslizante (y respaldo estático SSR). |
| `--co-surface-layer-2` | `#ecece9` | Fondo del contenedor de pestañas `'pill'`. |
| `--co-shadow-sm` | `0 1px 4px rgba(0, 0, 0, 0.1)` | Sombra de elevación de la píldora activa (`0.08` de opacidad en respaldo SSR). |
| `--co-text-primary` | `#1d1d1b` | Color de etiqueta al pasar el cursor sobre pestañas habilitadas. |
| `--co-text-secondary` | `#4a4a46` | Color del párrafo predeterminado `panel.content`. |
| `--co-radius-sm` | `4px` | Radio de los botones y de la píldora deslizante. |
| `--co-radius-pill` | `9999px` | Radio de la insignia. |
| `--co-space-3` / `--co-space-2` | `0.75rem` / `0.5rem` | Separación entre pestañas y panel, y relleno vertical del panel. |

---

## Ejemplos

### 1. Inicio rápido — Pestañas `underline` con iconos, insignias y contenido directo

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-project-tabs',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-tabs
      [tabs]="tabs"
      [(activeTabId)]="selectedTab"
      ariaLabel="Secciones del proyecto"
      (tabChange)="onTabChange($event)"
    />
  `,
})
export class ProjectTabsComponent {
  readonly selectedTab = signal<string | null>('overview');

  readonly tabs: readonly CoTabItem[] = [
    {
      id: 'overview',
      label: 'Resumen',
      icon: 'dashboard',
      content: 'Métricas generales y actividad reciente de despliegues.',
    },
    {
      id: 'alerts',
      label: 'Alertas',
      icon: 'notifications',
      badge: 4,
      content: 'Advertencias operativas activas pendientes de confirmación.',
    },
    {
      id: 'audit',
      label: 'Auditoría',
      icon: 'history',
      disabled: true,
      content: 'Requiere privilegios de administrador.',
    },
  ];

  onTabChange(tab: CoTabItem): void {
    console.info(`Cambio a ${tab.id} en ${Temporal.Now.instant().toString()}`);
  }
}
```

### 2. Variante `pill` con contenido proyectado dinámico

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-analytics-timeframe',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-tabs
      variant="pill"
      [tabs]="ranges"
      [(activeTabId)]="rangeId"
      ariaLabel="Rango de tiempo"
    >
      @switch (rangeId()) {
        @case ('today') {
          <p>Ventana iniciada el {{ today.toString() }}.</p>
        }
        @case ('week') {
          <p>Ventana del {{ weekStart.toString() }} al {{ today.toString() }}.</p>
        }
        @case ('month') {
          <p>Ventana del {{ monthStart.toString() }} al {{ today.toString() }}.</p>
        }
      }
    </co-tabs>
  `,
})
export class AnalyticsTimeframeComponent {
  readonly today = Temporal.Now.plainDateISO();
  readonly weekStart = this.today.subtract({ days: 6 });
  readonly monthStart = this.today.subtract({ days: 29 });

  readonly rangeId = signal<string | null>('week');
  readonly ranges: readonly CoTabItem[] = [
    { id: 'today', label: 'Hoy' },
    { id: 'week', label: '7 días' },
    { id: 'month', label: '30 días' },
  ];
}
```

### 3. `[color]` por instancia y tematización claro/oscuro

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTabs, type CoTabItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-tabs',
  standalone: true,
  imports: [CoTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .custom-tabs {
      --co-tabs-indicator: #0f766e;
      --co-tabs-active-text: #0f766e;
      --co-tabs-active-bg: #ccfbf1;
    }
    :host-context(.dark-theme) .custom-tabs {
      --co-tabs-border: #334155;
      --co-tabs-text: #94a3b8;
      --co-tabs-active-text: #5eead4;
      --co-tabs-active-bg: rgba(94, 234, 212, 0.16);
      --co-surface-layer-2: #1e293b;
      --co-surface-layer-1: #0f172a;
    }
  `,
  template: `
    <co-tabs
      class="custom-tabs"
      color="#0f766e"
      [tabs]="tabs"
      [(activeTabId)]="activeId"
    />
  `,
})
export class ThemedTabsComponent {
  readonly activeId = signal<string | null>('streams');
  readonly tabs: readonly CoTabItem[] = [
    { id: 'streams', label: 'Transmisiones', badge: 12 },
    { id: 'storage', label: 'Almacenamiento', badge: '2.4 TB' },
  ];
}
```

---

## Notas de SSR, modo *zoneless* y accesibilidad

- **Indicador de respaldo SSR:** La medición del indicador se ejecuta únicamente en el navegador (`isPlatformBrowser`) mediante `requestAnimationFrame` y `ResizeObserver`. Durante SSR o antes de la primera medición, CSS puro renderiza un subrayado o píldora estática en `.co-tab--active` para evitar saltos visuales.
- **Compatibilidad *zoneless*:** Utiliza `ChangeDetectionStrategy.OnPush`, *Signals* (`input`, `model`, `output`, `computed`, `signal`, `viewChild`, `viewChildren`) y limpieza con `DestroyRef` para `ResizeObserver`.
- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` desactiva las transiciones del indicador deslizante y las animaciones direccionales de panel.
- **ARIA y foco rotativo:** Implementa `role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `aria-controls`, `aria-labelledby` y `tabindex` rotativo (`0` en la pestaña activa, `-1` en las demás).
