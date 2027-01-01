> **Idioma:** [English](./list.md) | **Español** · [README del paquete](../../README.es.md)

# `CoList`

```ts
import {
  CoList,
  type CoListDensity,
  type CoListItem,
  type CoListMarker,
  type CoListVariant,
} from '@co-company/angular/components/ui';
```

`CoList<T = unknown>` (`co-list`) es un componente de lista semántico y personalizable respaldado por `<ol>` para marcadores ordenados (`number`, `letter`, `letter-upper`, `roman`) y `<ul>` para marcadores no ordenados (`dot`, `icon`, `none`). Soporta descripciones, metadatos alineados a la derecha, insignias mediante `CoBadge`, iconos mediante `CoIcon`, filas interactivas accesibles por teclado, transiciones suaves con soporte para `prefers-reduced-motion`, `[color]` por componente y tokens CSS `--co-list-*`.

Utiliza `CoList` para listas de verificación de incorporación, notas de versión, registros de auditoría, procedimientos numerados o listas interactivas compactas.

---

## Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-list` |
| Clase | `CoList<T = unknown>` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Imports | `CoIcon`, `CoBadge` |
| Directivas host | `CoColorDirective` (expone la entrada `[color]`) |
| Contenido proyectado (`ng-content`) | Ninguno (impulsado por datos mediante `items`) |
| Métodos públicos | Ninguno |
| Tipos referenciados | `BadgeVariant`, `MaterialIcon` (desde `@co-company/angular`) |
| Archivo fuente | [`list.component.ts`](../../components/ui/list.component.ts) |

---

## Referencia de API

### Entradas de `CoList`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `items` | `readonly CoListItem<T>[]` | **Requerida** | Elementos de la lista renderizados con `track item.id ?? $index`. |
| `marker` | `CoListMarker` | `'dot'` | Estilo de marcador. `'number'`, `'letter'`, `'letter-upper'` y `'roman'` renderizan `<ol>`; `'dot'`, `'icon'` y `'none'` renderizan `<ul>`. |
| `icon` | `MaterialIcon` | `'check_circle'` | Icono por defecto cuando `marker="icon"` y el elemento no define su propio `item.icon`. |
| `markerColor` | `string \| null` | `null` | Color CSS personalizado que tiene prioridad sobre `--co-list-marker-color` y `--co-accent` en marcadores, contorno de foco y borde hover de tarjetas. |
| `start` | `number` | `1` | Ordinal inicial en listas ordenadas (`<ol [attr.start]="start()">`). Los valores menores que `1` se limitan a `1` al convertirse a letras o números romanos. |
| `variant` | `CoListVariant` | `'plain'` | Estilo visual del contenedor: `'plain'`, `'divided'`, `'bordered'` o `'card'`. |
| `density` | `CoListDensity` | `'comfortable'` | Nivel de espaciado vertical: `'compact'`, `'comfortable'` o `'relaxed'`. |
| `interactive` | `boolean` | `false` | Habilita elementos clicables/enfocables (`role="button"`, `tabindex="0"`, activación con Enter/Espacio y transiciones hover). |
| `ariaLabel` | `string` | `''` | Etiqueta accesible opcional aplicada a `[attr.aria-label]` en el `<ol>` o `<ul>`. |
| `color` | `string \| null` | `null` | Heredada de `CoColorDirective`. Aplica `--co-accent` y tokens relacionados en el elemento host para teñir marcadores, anillos de foco y bordes hover de tarjetas. |

### Salidas de `CoList`

| Salida | Tipo de carga | Descripción |
| --- | --- | --- |
| `itemClick` | `CoListItem<T>` | Se emite al hacer clic o presionar `Enter` / `Space` en un elemento no deshabilitado cuando `interactive` es `true`. (`Space` ejecuta `event.preventDefault()`.) |

### Interfaz `CoListItem<T = unknown>`

| Propiedad | Tipo | Opcional | Descripción |
| --- | --- | --- | --- |
| `id` | `string \| number` | Sí | Identificador estable para seguimiento (`track item.id ?? $index`). |
| `label` | `string` | No | Texto principal de la fila. |
| `description` | `string` | Sí | Párrafo secundario mostrado debajo de `label`. |
| `meta` | `string` | Sí | Metadato alineado a la derecha con `tabular-nums`. |
| `icon` | `MaterialIcon` | Sí | Icono personalizado por elemento. En listas no ordenadas, definir `item.icon` muestra un marcador de icono aunque `marker` sea `'dot'` (se ignora con `marker="none"` o listas ordenadas). |
| `iconColor` | `string` | Sí | Color CSS en línea opcional aplicado al contenedor del marcador de icono. |
| `badge` | `string` | Sí | Texto opcional de insignia renderizado junto a `label` mediante `<co-badge>`. |
| `badgeVariant` | `BadgeVariant` | Sí | Variante semántica de la insignia (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'error' \| 'live'`). Por defecto `'neutral'`. |
| `disabled` | `boolean` | Sí | Muestra la fila con opacidad `0.48`, `cursor: not-allowed`, `aria-disabled="true"`, omite `tabindex` y suprime `itemClick`. |
| `data` | `T` | Sí | Carga útil tipada arbitraria asociada al elemento y emitida en `itemClick`. |

### Tipos de unión exportados

```ts
export type CoListMarker =
  | 'dot'
  | 'number'
  | 'letter'
  | 'letter-upper'
  | 'roman'
  | 'icon'
  | 'none';

export type CoListVariant = 'plain' | 'divided' | 'bordered' | 'card';

export type CoListDensity = 'compact' | 'comfortable' | 'relaxed';
```

**Notas sobre el formato ordinal:**
- `letter` / `letter-upper`: base-26 biyectiva (`a`..`z`, `aa`.. / `A`..`Z`, `AA`..).
- `roman`: números romanos en minúsculas (`i`, `ii`, `iii`, `iv`, `v`, …).
- `number`: cadenas decimales (`1`, `2`, `3`, …).

**Errores lanzados:** Ninguno.

---

## Propiedades CSS personalizadas

| Token | Valor por defecto | Uso |
| --- | --- | --- |
| `--co-list-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del host. |
| `--co-list-gap` | `0.35rem` | Separación vertical entre elementos (sobrescrita por `compact`, `relaxed`, `divided`, `bordered`, `card`). |
| `--co-list-marker-color` | `var(--co-accent, #1652cc)` | Color por defecto de marcadores, contorno de foco y borde hover en tarjetas (sobrescrito por `[markerColor]`). |
| `--co-list-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo para la variante `bordered` y las tarjetas `card`. |
| `--co-list-border` | `var(--co-border-subtle, #deded9)` | Color de borde y divisores en `divided`, `bordered` y `card`. |
| `--co-list-radius` | `var(--co-radius-lg, 10px)` (`bordered`) / `var(--co-radius-md, 6px)` (`card`) | Radio de esquina para el contenedor `bordered` y los elementos `card`. |
| `--co-list-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto principal. |
| `--co-list-muted` | `var(--co-text-secondary, #4a4a46)` | Color de `description` y `meta`. |
| `--co-list-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo hover en filas interactivas. |
| `--co-accent` | `#1652cc` | Color de acento de respaldo (actualizado automáticamente por `[color]`). |

---

## Ejemplos de uso

### 1. Lista ordenada de incorporación

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-onboarding-steps',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <co-list
      [items]="steps"
      marker="number"
      variant="bordered"
      ariaLabel="Pasos de incorporación"
    />
  `,
})
export class OnboardingStepsComponent {
  readonly steps: readonly CoListItem[] = [
    {
      id: 'org',
      label: 'Crear espacio de organización',
      description: 'Configura tu dominio y el idioma por defecto.',
      badge: 'Listo',
      badgeVariant: 'success',
    },
    {
      id: 'sso',
      label: 'Conectar proveedor de identidad',
      description: 'Habilita inicio de sesión único con SAML 2.0 u OIDC.',
      badge: 'Siguiente',
      badgeVariant: 'info',
    },
    {
      id: 'invite',
      label: 'Invitar miembros del equipo',
      meta: '~2 min',
    },
  ];
}
```

### 2. Lista interactiva de tarjetas con carga útil tipada

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

interface ReleaseMeta {
  readonly version: string;
  readonly releasedOn: Temporal.PlainDate;
}

@Component({
  selector: 'app-release-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <co-list
      [items]="releases()"
      marker="icon"
      icon="description"
      variant="card"
      density="relaxed"
      [interactive]="true"
      ariaLabel="Versiones recientes"
      (itemClick)="openRelease($event)"
    />
    @if (selected(); as current) {
      <p>Seleccionada {{ current.version }} ({{ current.releasedOn.toString() }})</p>
    }
  `,
})
export class ReleaseListComponent {
  readonly selected = signal<ReleaseMeta | null>(null);

  readonly releases = signal<readonly CoListItem<ReleaseMeta>[]>([
    {
      id: 'r-24',
      label: 'v2.4.0 — Controles de streaming',
      description: 'Se agregó modo buffer de progreso y navegación por teclado en submenús.',
      badge: 'Última',
      badgeVariant: 'success',
      meta: '2026-12-18',
      data: { version: '2.4.0', releasedOn: Temporal.PlainDate.from('2026-12-18') },
    },
    {
      id: 'r-23',
      label: 'v2.3.1 — Mejora de accesibilidad',
      description: 'Los elementos deshabilitados omiten tabindex y exponen aria-disabled.',
      icon: 'verified',
      iconColor: '#15803d',
      meta: '2026-11-30',
      disabled: false,
      data: { version: '2.3.1', releasedOn: Temporal.PlainDate.from('2026-11-30') },
    },
    {
      id: 'r-22',
      label: 'v2.2.0 — Versión archivada',
      disabled: true,
      meta: '2026-10-05',
      data: { version: '2.2.0', releasedOn: Temporal.PlainDate.from('2026-10-05') },
    },
  ]);

  openRelease(item: CoListItem<ReleaseMeta>): void {
    this.selected.set(item.data ?? null);
  }
}
```

### 3. Personalización con `[color]` y `[markerColor]`

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoList, type CoListItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-lists',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoList],
  template: `
    <!-- Color de acento de marca aplicado mediante CoColorDirective -->
    <co-list
      color="#7c3aed"
      marker="letter-upper"
      variant="divided"
      density="compact"
      [start]="2"
      [items]="sections"
    />

    <!-- markerColor explícito sobrescribe --co-list-marker-color y --co-accent -->
    <co-list
      marker="roman"
      markerColor="#0f766e"
      [items]="sections"
    />
  `,
})
export class ThemedListsComponent {
  readonly sections: readonly CoListItem[] = [
    { label: 'Alcance y objetivos' },
    { label: 'Resumen de arquitectura' },
    { label: 'Plan de despliegue' },
  ];
}
```

### 4. Notas de movimiento, SSR y zoneless

- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` desactiva las transiciones de traslación/escala en `.co-list-item` y `.co-list-marker`.
- **SSR y Zoneless:** Usa `OnPush`, `input()`/`output()` basados en señales y cero APIs globales del navegador, por lo que es seguro para SSR y aplicaciones Angular sin zonas.
