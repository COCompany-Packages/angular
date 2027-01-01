> **Idioma:** [English](./page-header.md) | **Español** · [README del paquete](../../README.es.md)

# `CoPageHeader` (`co-page-header`)

```ts
import { CoPageHeader } from '@co-company/angular/components/ui';
import type { BreadcrumbItem } from '@co-company/angular';
```

## Descripción general

`CoPageHeader` renderiza un encabezado de página estandarizado y responsivo con una ruta opcional de migas de pan (*breadcrumbs*) accesible, un título principal `<h1>` obligatorio, un subtítulo opcional y un slot de acciones proyectado a la derecha que se ajusta automáticamente en pantallas estrechas.

Úsalo en la parte superior de las vistas dentro de `CoAppShell` (o en layouts independientes) para mantener tipografía, espaciados, jerarquía de navegación y alineación de acciones consistentes.

> **Nota sobre detección de cambios y modo zoneless:** `CoPageHeader` utiliza la estrategia de detección de cambios por defecto (no declara `OnPush` explícitamente en `@Component`) con una API `input()` basada en Signals. Es compatible con componentes padre `OnPush`, aplicaciones *zoneless* y SSR.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoPageHeader` | Clase (`@Component`) | `@co-company/angular/components/ui` | Componente standalone de encabezado de página (`co-page-header`). |
| `BreadcrumbItem` | Interfaz | `@co-company/angular` | Tipo de elemento de miga de pan aceptado por `[routes]`. |

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-page-header` |
| Standalone | `true` |
| Detección de cambios | Por defecto (API basada en Signals) |
| Directivas host | `CoColorDirective` (`inputs: ['color']`) |
| Imports de plantilla | `RouterLink`, `CoIcon` |

### Inputs

| Input | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `name` | `string` *(requerido)* | — | Título principal de la página renderizado dentro de `<h1 class="co-header-title">`. |
| `subtitle` | `string` | `''` | Línea descriptiva opcional dentro de `<p class="co-header-subtitle">` cuando no está vacía. |
| `routes` | `readonly BreadcrumbItem[]` | `[]` | Elementos de la ruta de migas de pan. `<nav class="co-breadcrumbs">` solo se renderiza cuando `routes().length > 0`. |
| `rootPath` | `string` | `'/'` | Destino `routerLink` del enlace raíz y prefijo base para resolver rutas `crumb.path` relativas. |
| `rootLabel` | `string` | `'Home'` | Texto visible del enlace raíz inicial. |
| `navAriaLabel` | `string` | `'Breadcrumb navigation'` | Atributo `aria-label` aplicado a `<nav class="co-breadcrumbs">`. |
| `color` *(vía `CoColorDirective`)* | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `hsl`, `oklch`) aplicado como `--co-accent` local y tokens derivados para las acciones proyectadas. Los valores inválidos se ignoran. |

### Outputs

`CoPageHeader` no define outputs.

### Métodos públicos

`CoPageHeader` no expone métodos públicos. (`protected resolvePath(path: string): string` es interno de la plantilla: las rutas que empiezan por `'/'` se devuelven sin cambios; las relativas se concatenan a `rootPath()` eliminando barras finales de `rootPath()`.)

### Slots de contenido proyectado (`ng-content`)

| Selector | Contenedor | Descripción |
| --- | --- | --- |
| *(por defecto)* | `<div class="co-header-actions">` | Botones de acción, filtros o insignias alineados al final del encabezado (`flex-wrap: wrap; gap: var(--co-space-2, 0.5rem)`). |

### Interfaz `BreadcrumbItem`

```ts
export interface BreadcrumbItem {
  readonly label: string;
  readonly path?: string;
}
```

| Campo | Tipo | Requerido | Descripción |
| --- | --- | --- | --- |
| `label` | `string` | Sí | Texto visible de la miga de pan. También se usa como clave `track` en `@for`, por lo que conviene que sean únicos en una misma ruta. |
| `path` | `string` | No | Ruta opcional. Si se proporciona, renderiza `<a class="co-crumb-link">`; si se omite, renderiza `<span class="co-crumb-current" aria-current="page">`. |

### Propiedades CSS personalizadas consumidas

`CoPageHeader` no define tokens específicos `--co-page-header-*`; consume los siguientes tokens globales de `styles/tokens.css`:

| Token | Por defecto (`tokens.css`) | Fallback (CSS del componente) | Uso |
| --- | --- | --- | --- |
| `--co-space-1` | `0.25rem` | `0.25rem` | Espacio vertical entre migas de pan, título y subtítulo. |
| `--co-space-2` | `0.5rem` | `0.5rem` | Separación entre elementos proyectados en `.co-header-actions`. |
| `--co-space-4` | `1rem` | `1rem` | Separación entre el bloque principal y el bloque de acciones. |
| `--co-space-5` | `1.5rem` | `1.5rem` | Margen inferior debajo del encabezado. |
| `--co-text-helper` | `light-dark(#61615c, #a3a39d)` | `#6b7280` | Color del contenedor de migas de pan y del icono separador `chevron_right`. |
| `--co-text-secondary` | `light-dark(#4a4a46, #ccccc7)` | `#4a525a` | Color de los enlaces de migas de pan y del subtítulo. |
| `--co-text-primary` | `light-dark(#1d1d1b, #f6f6f6)` | `#1d1d1b` | Color de la miga de pan actual y del título `<h1>`. |

### Errores lanzados

Ninguno.

---

## Ejemplos

### 1. Inicio rápido — Título, subtítulo, migas de pan y acciones

```ts
import { Component } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import { CoButton, CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-streams-page',
  standalone: true,
  imports: [CoPageHeader, CoButton],
  template: `
    <co-page-header
      name="Transmisiones en vivo"
      subtitle="Supervisa los puntos de ingesta y la salud de emisión."
      [routes]="breadcrumbs"
      rootPath="/dashboard"
      rootLabel="Panel"
    >
      <co-button variant="outline" icon="refresh">Actualizar</co-button>
      <co-button variant="solid" icon="add">Nueva transmisión</co-button>
    </co-page-header>
  `,
})
export class StreamsPageComponent {
  readonly breadcrumbs: readonly BreadcrumbItem[] = [
    // Ruta relativa: se resuelve a /dashboard/broadcasts
    { label: 'Emisiones', path: 'broadcasts' },
    // Ruta absoluta: se usa tal cual
    { label: 'Producción', path: '/dashboard/broadcasts/prod' },
    // Sin path -> renderiza aria-current="page"
    { label: 'Transmisiones en vivo' },
  ];
}
```

### 2. Encabezado mínimo sin migas de pan

Cuando `[routes]` está vacío (valor por defecto), el elemento `<nav>` de migas de pan no se renderiza.

```ts
import { Component } from '@angular/core';
import { CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [CoPageHeader],
  template: `
    <co-page-header
      name="Resumen del sistema"
      [subtitle]="'Instantánea tomada el ' + snapshotDate"
    />
  `,
})
export class OverviewPageComponent {
  readonly snapshotDate = Temporal.Now.plainDateISO().toString();
}
```

### 3. Accesibilidad localizada y acento personalizado con `[color]`

```ts
import { Component } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import { CoButton, CoPageHeader } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-billing-header',
  standalone: true,
  imports: [CoPageHeader, CoButton],
  template: `
    <!-- [color] tiñe los controles de acción proyectados mediante CoColorDirective -->
    <co-page-header
      color="#7c3aed"
      name="Facturas"
      subtitle="Consulta los estados de cuenta mensuales."
      [routes]="routes"
      rootPath="/"
      rootLabel="Inicio"
      navAriaLabel="Navegación de migas de pan de facturación"
    >
      <co-button variant="solid" icon="download">Exportar PDF</co-button>
    </co-page-header>
  `,
})
export class BillingHeaderComponent {
  readonly routes: readonly BreadcrumbItem[] = [
    { label: 'Cuenta', path: '/account' },
    { label: 'Facturas' },
  ];
}
```

### 4. Composición con `CoCard` y `CoStatePanel`

```ts
import { Component, signal } from '@angular/core';
import type { BreadcrumbItem } from '@co-company/angular';
import {
  CoButton,
  CoCard,
  CoPageHeader,
  CoStatePanel,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-schedules-page',
  standalone: true,
  imports: [CoPageHeader, CoCard, CoStatePanel, CoButton],
  template: `
    <co-page-header
      name="Programaciones"
      [routes]="routes"
      subtitle="Tareas automatizadas de emisión"
    >
      <co-button variant="solid" icon="add" (clicked)="createSchedule()">
        Crear programación
      </co-button>
    </co-page-header>

    @if (items().length === 0) {
      <co-state-panel
        mode="empty"
        title="Sin programaciones configuradas"
        description="Añade tu primera tarea automatizada para comenzar a grabar."
        actionLabel="Crear programación"
        (action)="createSchedule()"
      />
    } @else {
      <co-card>
        <p>{{ items().length }} programación(es) activa(s).</p>
      </co-card>
    }
  `,
})
export class SchedulesPageComponent {
  readonly routes: readonly BreadcrumbItem[] = [{ label: 'Programaciones' }];
  readonly items = signal<string[]>([]);

  createSchedule(): void {
    const start = Temporal.Now.zonedDateTimeISO().toString({ smallestUnit: 'minute' });
    this.items.update((list) => [...list, `Tarea creada el ${start}`]);
  }
}
```
