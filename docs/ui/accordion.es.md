> **Idioma:** [English](./accordion.md) | **Español** · [README del paquete](../../README.es.md)

# Acordeón (`CoAccordion`)

```ts
import { CoAccordion, type CoAccordionItem } from '@co-company/angular/components/ui';
```

`CoAccordion` (`<co-accordion>`) es una lista desplegable accesible y con animación fluida para organizar secciones de texto relacionadas bajo encabezados clicables. Admite expansión única o múltiple, iconos Material opcionales, subtítulos, elementos deshabilitados, tematización por instancia mediante `[color]` y personalización con propiedades CSS personalizadas.

### Cuándo usarlo
- Preguntas frecuentes (FAQ), notas de lanzamiento, resúmenes de políticas o secciones de ayuda donde el usuario explora títulos antes de expandir detalles.
- Explicaciones de configuración compactas o listas de verificación dentro de barras laterales, cajones (`CoDrawer`) o pantallas de ajustes.
- Casos en los que conviene trabajar con datos estructurados de texto plano (`CoAccordionItem[]`) en lugar de plantillas proyectadas (para HTML arbitrario dentro de paneles plegables, envuélvelo en un componente propio o usa `CoDrawer` / `CoTabs`).

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoAccordion` | `class` (Componente) | `@co-company/angular/components/ui` | Componente acordeón independiente con selector `co-accordion`. |
| `CoAccordionItem` | `interface` | `@co-company/angular/components/ui` | Contrato de datos que describe una sección del acordeón. |

### Metadatos de `CoAccordion`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-accordion` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `CoIcon` |
| Proyección de contenido (`ng-content`) | Ninguna (el texto del cuerpo se renderiza desde `item.content`) |
| Tokens DI / Proveedores | Ninguno |

### Inputs, modelo y outputs de `CoAccordion`

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `items` | `input()` | `readonly CoAccordionItem[]` | `[]` | Arreglo de secciones renderizadas en orden (`@for ... track item.id`). |
| `multiple` | `input()` | `boolean` | `false` | Si es `true`, varios elementos pueden permanecer abiertos a la vez. Si es `false`, abrir uno cierra el anterior. |
| `expandedIds` | `model()` | `readonly string[]` | `[]` | Lista enlazable bidireccionalmente (`[(expandedIds)]`) de IDs de elementos expandidos. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS opcional por componente (`hex`, `rgb`, `hsl`, `oklch`) aplicado a `--co-accent` y tokens relacionados (afecta al icono inicial). Los valores inválidos se ignoran. |
| `expandedChange` | `output()` | `OutputEmitterRef<readonly string[]>` | — | Emite el nuevo arreglo de IDs expandidos cada vez que `toggle()` actualiza el estado. |

### Métodos públicos de `CoAccordion`

| Método | Firma | Descripción |
| --- | --- | --- |
| `toggle` | `toggle(item: CoAccordionItem): void` | Alterna el estado expandido de un elemento. Retorna inmediatamente sin emitir si `item.disabled` es verdadero. Actualiza `expandedIds` y emite `expandedChange`. |

### Interfaz `CoAccordionItem`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | Sí | Identificador único usado para `track` en `@for`, `expandedIds` y asociación ARIA (`co-acc-btn-<id>` / `co-acc-panel-<id>`). |
| `title` | `string` | Sí | Etiqueta principal mostrada en el botón disparador. |
| `subtitle` | `string` | No | Línea secundaria opcional mostrada bajo el título en un `<small>`. |
| `content` | `string` | Sí | Contenido de texto plano renderizado dentro del panel plegable `<p class="co-acc-body">`. |
| `icon` | `MaterialIcon` | No | Icono Material inicial opcional mostrado a `1.15rem`. |
| `disabled` | `boolean` | No | Deshabilita el botón disparador, aplica `co-acc-item--disabled` (`opacity: 0.45`) y bloquea `toggle()`. |

### Accesibilidad y animación
- Cada elemento renderiza un `<section>` semántico con un encabezado `<h3>` que contiene un `<button type="button">` nativo.
- Los botones enlazan `[attr.aria-expanded]` y `[attr.aria-controls]="'co-acc-panel-' + item.id"`.
- Los paneles plegables usan `role="region"` y `[attr.aria-labelledby]="'co-acc-btn-' + item.id"`.
- La animación fluida mediante CSS Grid (`grid-template-rows: 0fr -> 1fr`, `260ms cubic-bezier(0.22, 1, 0.36, 1)`) y la rotación del chevron (`180deg`) se desactivan automáticamente con `@media (prefers-reduced-motion: reduce)`.

### Propiedades CSS personalizadas

| Token | Respaldo | Propósito |
| --- | --- | --- |
| `--co-accordion-border` | `var(--co-border-subtle, #deded9)` | Borde exterior y divisores entre elementos. |
| `--co-accordion-radius` | `var(--co-radius-md, 6px)` | Radio de borde del contenedor exterior. |
| `--co-accordion-bg` | `var(--co-surface-layer-1, #ffffff)` | Color de fondo del contenedor. |
| `--co-accordion-text` | `var(--co-text-primary, #1d1d1b)` | Color del título y texto principal. |
| `--co-accordion-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica de disparadores y cuerpo. |
| `--co-accordion-hover-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo del disparador al pasar el cursor (si no está deshabilitado). |
| `--co-accordion-muted` | `var(--co-text-secondary, #4a4a46)` | Color de subtítulo, chevron y texto del cuerpo. |
| `--co-accent` | `#1652cc` | Color del icono inicial (sobrescrito por `[color]`). |
| `--co-space-3` | `0.75rem` | Espacio horizontal entre icono inicial, títulos y chevron. |

---

## Ejemplos

### 1. Preguntas frecuentes básicas (expansión única)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAccordion, type CoAccordionItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-faq-section',
  standalone: true,
  imports: [CoAccordion],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-accordion
      [items]="faqItems()"
      [(expandedIds)]="openIds"
      (expandedChange)="onExpandedChange($event)"
    />
  `,
})
export class FaqSectionComponent {
  readonly openIds = signal<readonly string[]>(['billing-cycle']);

  readonly faqItems = signal<readonly CoAccordionItem[]>([
    {
      id: 'billing-cycle',
      title: '¿Cuándo se reinicia mi ciclo de facturación?',
      subtitle: 'Facturas y renovaciones',
      content: 'Los contadores de uso se reinician el primer día de cada mes a las 00:00 UTC.',
      icon: 'calendar_today',
    },
    {
      id: 'data-retention',
      title: '¿Cuánto tiempo se conservan los registros de auditoría?',
      subtitle: 'Seguridad y cumplimiento',
      content: 'Los registros permanecen consultables durante 90 días por defecto y pueden exportarse en cualquier momento.',
      icon: 'description',
    },
    {
      id: 'legacy-export',
      title: 'Exportación CSV v1 heredada (Obsoleta)',
      content: 'Este formato fue reemplazado por exportaciones en streaming NDJSON.',
      disabled: true,
    },
  ]);

  onExpandedChange(ids: readonly string[]): void {
    // Reaccionar al cambio (p. ej. persistir preferencia o registrar analítica)
    void ids;
  }
}
```

### 2. Notas de lanzamiento con expansión múltiple, `Temporal` y `toggle()` programático

Como `expandedIds` es una señal `model()` y `toggle()` es público, el componente padre puede controlar las secciones programáticamente (por ejemplo, «Expandir todo», «Contraer todo» o alternar la más reciente).

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoAccordion, CoButton, type CoAccordionItem } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-release-notes',
  standalone: true,
  imports: [CoAccordion, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; gap: 0.5rem; margin-bottom: 0.75rem;">
      <co-button variant="outline" size="sm" (clicked)="expandAll()">Expandir todo</co-button>
      <co-button variant="ghost" size="sm" (clicked)="collapseAll()">Contraer todo</co-button>
      <co-button variant="soft" size="sm" (clicked)="toggleLatest()">Alternar última</co-button>
    </div>

    <co-accordion
      #accordion
      [items]="releases()"
      [multiple]="true"
      [(expandedIds)]="expandedIds"
    />
  `,
})
export class ReleaseNotesComponent {
  private readonly accordion = viewChild<CoAccordion>('accordion');

  readonly expandedIds = signal<readonly string[]>([]);

  readonly releases = computed<readonly CoAccordionItem[]>(() => {
    const today = Temporal.Now.plainDateISO('UTC');
    const previous = today.subtract({ days: 14 });
    return [
      {
        id: 'v2-4',
        title: 'Versión 2.4.0',
        subtitle: `Publicada el ${today.toString()}`,
        content: 'Se añadió respuesta mediante container queries en alertas y soporte de movimiento reducido.',
        icon: 'check_circle',
      },
      {
        id: 'v2-3',
        title: 'Versión 2.3.0',
        subtitle: `Publicada el ${previous.toString()}`,
        content: 'Todos los ejemplos de fechas y selectores migraron a la API TC39 Temporal.',
        icon: 'info',
      },
    ];
  });

  expandAll(): void {
    this.expandedIds.set(this.releases().filter((i) => !i.disabled).map((i) => i.id));
  }

  collapseAll(): void {
    this.expandedIds.set([]);
  }

  toggleLatest(): void {
    const first = this.releases()[0];
    if (first) {
      this.accordion()?.toggle(first);
    }
  }
}
```

### 3. Tematización clara, oscura y personalizada con `[color]` y tokens CSS

`CoAccordion` se adapta automáticamente a los temas claro y oscuro usando los tokens globales `--co-surface-*`, `--co-border-subtle` y `--co-text-*`, y permite sobrescribir `[color]` o los tokens `--co-accordion-*`:

```html
<!-- Color de acento por instancia para los iconos iniciales -->
<co-accordion [items]="securityItems" color="#0f766e" />

<!-- Sobrescritura de superficie y radio -->
<co-accordion
  class="compact-slate-accordion"
  [items]="securityItems"
  [multiple]="true"
/>
```

```css
.compact-slate-accordion {
  --co-accordion-bg: var(--co-surface-layer-2, #18181b);
  --co-accordion-border: var(--co-border-strong, #3f3f46);
  --co-accordion-text: var(--co-text-primary, #f4f4f5);
  --co-accordion-muted: var(--co-text-secondary, #a1a1aa);
  --co-accordion-hover-bg: color-mix(in srgb, #14b8a6 12%, transparent);
  --co-accordion-radius: 12px;
}
```

### Notas de SSR y Zoneless
- **Compatible con SSR:** No accede a `window`, `document` ni `ResizeObserver`. Renderiza HTML semántico y atributos ARIA completos en el servidor.
- **Listo para Zoneless:** Usa exclusivamente `ChangeDetectionStrategy.OnPush`, `input()`, `model()` y `output()`, sin depender de `Zone.js` ni llamadas manuales a `ChangeDetectorRef`.
- **Evitar IDs duplicados:** Mantén `CoAccordionItem.id` único en la página renderizada porque los IDs del DOM usan los prefijos `co-acc-btn-<id>` y `co-acc-panel-<id>`.
