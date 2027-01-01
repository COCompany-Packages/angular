> **Idioma:** [English](./button.md) | **Español** · [README del paquete](../../README.es.md)

# Botones (`CoButton`, `CoButtonGroup`, `CoButtonToggle`)

```ts
import {
  CoButton,
  CoButtonGroup,
  CoButtonToggle,
  type CoButtonGroupOrientation,
  type CoButtonShape,
  type CoButtonSize,
  type CoButtonToggleOption,
  type CoButtonToggleSize,
  type CoButtonToggleVariant,
  type CoButtonVariant,
} from '@co-company/angular/components/ui';
```

Este módulo ofrece tres primitivas de botón combinables:

- **`CoButton` (`<co-button>`)** — Botón independiente con cinco variantes (`solid`, `outline`, `soft`, `ghost`, `danger`), tres tamaños (`sm`, `md`, `lg`), formas (`default`, `rounded`, `pill`, `circle`), icono inicial/final, modo solo icono, spinner de carga en línea, `CoBadge` posterior, atajo de teclado monoespaciado y sobrescritura de `[color]`.
- **`CoButtonGroup` (`<co-button-group>`)** — Contenedor accesible (`role="group"`) que alinea y fusiona visualmente bordes/esquinas interiores de `<co-button>`, `<co-menu>` o `<button>` nativos en horizontal o vertical.
- **`CoButtonToggle` (`<co-button-toggle>`)** — Alternador de doble modo que implementa `ControlValueAccessor`: pasa `[options]` para un grupo segmentado (con píldora deslizante) o `outline` (único o `multiple`), u omite `[options]` para un botón alternable independiente enlazado con `[(pressed)]`.

### Cuándo usar cada uno
- Usa **`CoButton`** para acciones primarias/secundarias, envíos de formulario, botones de icono en barras de herramientas o disparadores con contador/atajo.
- Usa **`CoButtonGroup`** para acciones relacionadas en una sola barra visual (p. ej., botón dividido + menú desplegable, o `Anterior` / `Hoy` / `Siguiente`).
- Usa **`CoButtonToggle`** para selectores de vista (`Lista` / `Cuadrícula`), rangos temporales (`7d` / `30d` / `90d`), barras de formato multiselección (`B` / `I` / `U`) o botones de silenciar/fijar.

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Archivo fuente | Descripción |
| --- | --- | --- | --- |
| `CoButton` | `class` (Componente) | `button.component.ts` | Botón independiente (`co-button`). |
| `CoButtonVariant` | `type` | `button.component.ts` | `'solid' \| 'outline' \| 'soft' \| 'ghost' \| 'danger'` |
| `CoButtonSize` | `type` | `button.component.ts` | `'sm' \| 'md' \| 'lg'` |
| `CoButtonShape` | `type` | `button.component.ts` | `'default' \| 'rounded' \| 'pill' \| 'circle'` |
| `CoButtonGroup` | `class` (Componente) | `button-group.component.ts` | Contenedor de agrupación (`co-button-group`). |
| `CoButtonGroupOrientation` | `type` | `button-group.component.ts` | `'horizontal' \| 'vertical'` |
| `CoButtonToggle<T = string>` | `class` (Componente) | `button-toggle.component.ts` | Grupo segmentado/outline o botón alternable único (`co-button-toggle`) con `ControlValueAccessor`. |
| `CoButtonToggleOption<T = string>` | `interface` | `button-toggle.component.ts` | Descriptor de opción para `CoButtonToggle.options`. |
| `CoButtonToggleSize` | `type` | `button-toggle.component.ts` | `'sm' \| 'md' \| 'lg'` |
| `CoButtonToggleVariant` | `type` | `button-toggle.component.ts` | `'segmented' \| 'outline'` |

---

### `CoButton`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-button` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Host Bindings | `'[class.co-btn-host--full]': 'fullWidth()'` |
| Importaciones internas | `CoBadge`, `CoIcon` |
| Ranura `ng-content` | Ranura por defecto dentro de `<span class="co-btn-label">` (oculta si `iconOnly` o `shape="circle"`). |
| Tokens DI / Proveedores | Ninguno |

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `variant` | `input()` | `CoButtonVariant` | `'solid'` | Preset de estilo visual. |
| `size` | `input()` | `CoButtonSize` | `'md'` | Altura y relleno (`sm`: `32px`, `md`: `38px`, `lg`: `44px`; iconos `1rem` / `1.1rem` / `1.25rem`). |
| `type` | `input()` | `'button' \| 'submit' \| 'reset'` | `'button'` | Atributo HTML `type` nativo. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Icono Material inicial o final opcional. |
| `iconPosition` | `input()` | `'start' \| 'end'` | `'start'` | Ubicación de `icon` respecto a la etiqueta (si no es solo icono). |
| `iconOnly` | `input()` | `boolean` | `false` | Renderiza un botón cuadrado de solo icono y oculta etiqueta proyectada, insignia y atajo. |
| `loading` | `input()` | `boolean` | `false` | Sustituye el icono inicial por un spinner CSS, deshabilita el botón, fija `aria-busy="true"` y bloquea `clicked`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el botón nativo y bloquea `clicked`. |
| `fullWidth` | `input()` | `boolean` | `false` | Expande host (`display: flex; width: 100%`) y botón interior al `100%`. |
| `shape` | `input()` | `CoButtonShape` | `'default'` | Preset de esquinas (`'circle'` fuerza modo solo icono 1:1). |
| `rounded` | `input()` | `boolean` | `false` | Atajo para `shape="pill"` (o `shape="circle"` si `iconOnly` es `true`) cuando `shape === 'default'`. |
| `ariaLabel` | `input()` | `string` | `''` | Establece `aria-label` (requerido para accesibilidad en botones solo icono). |
| `badge` | `input()` | `string \| null` | `null` | Texto opcional para un `CoBadge` posterior (p. ej. contador o etiqueta de estado). |
| `badgeVariant` | `input()` | `BadgeVariant` | `'neutral'` | Variante reenviada al `CoBadge` posterior. |
| `badgeColor` | `input()` | `string \| null` | `null` | Color personalizado reenviado al `CoBadge` posterior. |
| `badgeShape` | `input()` | `CoBadgeShape` | `'pill'` | Forma reenviada al `CoBadge` posterior. |
| `badgeBordered` | `input()` | `boolean` | `false` | Borde reenviado al `CoBadge` posterior. |
| `shortcut` | `input()` | `string \| null` | `null` | Atajo de teclado opcional mostrado como `CoBadge` redondeado, con borde y monoespaciado (p. ej. `'Ctrl+K'`). |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color de acento por instancia que sobrescribe `--co-btn-accent` (y sincroniza hover de insignia y atajo). |
| `clicked` | `output()` | `OutputEmitterRef<MouseEvent>` | — | Emite el evento de clic salvo si `disabled` o `loading` es `true` (en cuyo caso ejecuta `preventDefault()` y `stopPropagation()`). |

---

### `CoButtonGroup`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-button-group` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Host Bindings | `'[class.co-bg-host--full]': 'fullWidth()'` |
| Ranura `ng-content` | Ranura por defecto para `<co-button>`, `<co-menu>` o `<button>` nativos. |
| Tokens DI / Proveedores | Ninguno |

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `orientation` | `input()` | `CoButtonGroupOrientation` | `'horizontal'` | Eje de disposición (`'horizontal'` o `'vertical'`). |
| `attached` | `input()` | `boolean` | `true` | Si es `true`, colapsa bordes (`-1px` de margen) y aplana esquinas interiores. Si es `false`, separa los hijos con `--co-btn-group-gap`. |
| `fullWidth` | `input()` | `boolean` | `false` | Estira el contenedor al `100%` y aplica `flex: 1` a los hijos directos proyectados. |
| `ariaLabel` | `input()` | `string` | `'Button group'` | Etiqueta accesible aplicada a `role="group"`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS por instancia aplicado mediante `CoColorDirective`. |

---

### `CoButtonToggle<T = string>`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-button-toggle` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Host Bindings | `'[class.co-bt-host--full]': 'fullWidth()'` |
| Importaciones internas | `CoIcon` |
| Ranura `ng-content` | Ranura por defecto dentro del botón independiente (cuando `options` está vacío). |
| Tokens DI / Proveedores | `{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CoButtonToggle), multi: true }` |

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoButtonToggleOption<T>[]` | `[]` | Opciones del grupo. No vacío → modo grupo; vacío → modo botón alternable independiente. |
| `value` | `model()` | `T \| null` | `null` | Valor seleccionado en modo grupo único (`[(value)]`). |
| `values` | `model()` | `readonly T[]` | `[]` | Valores seleccionados en modo grupo multiselección (`[(values)]`). |
| `multiple` | `input()` | `boolean` | `false` | Habilita selección múltiple en modo grupo (`role="group"` + `aria-pressed`). Desactiva la píldora deslizante. |
| `allowDeselect` | `input()` | `boolean` | `false` | En modo grupo único, volver a pulsar la opción activa restablece `value` a `null`. |
| `pressed` | `model()` | `boolean` | `false` | Estado pulsado en modo botón independiente (`[(pressed)]`). |
| `label` | `input()` | `string` | `''` | Etiqueta por defecto en modo independiente. |
| `pressedLabel` | `input()` | `string` | `''` | Etiqueta opcional cuando `pressed()` es `true` en modo independiente. |
| `icon` | `input()` | `MaterialIcon \| null` | `null` | Icono por defecto en modo independiente. |
| `pressedIcon` | `input()` | `MaterialIcon \| null` | `null` | Icono opcional cuando `pressed()` es `true` en modo independiente. |
| `variant` | `input()` | `CoButtonToggleVariant` | `'segmented'` | `'segmented'` (pista + píldora deslizante en modo único) o `'outline'` (botones con borde y divisor). |
| `size` | `input()` | `CoButtonToggleSize` | `'md'` | Altura en grupo: `sm` `28px`, `md` `32px`, `lg` `38px`. Altura independiente: `sm` `32px`, `md` `38px`, `lg` `44px`. |
| `fullWidth` | `input()` | `boolean` | `false` | Expande el grupo/botón al `100%` y distribuye los ítems con `flex: 1`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita todo el control (combinado con `setDisabledState` de CVA). |
| `ariaLabel` | `input()` | `string` | `'Toggle options'` | Etiqueta accesible del contenedor o respaldo del botón independiente. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color de acento por instancia que sobrescribe `--co-accent` y `--co-bt-active-text`. |

#### Interfaz `CoButtonToggleOption<T>`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `value` | `T` | Sí | Valor único usado para `track` y comparación de selección. |
| `label` | `string` | No | Etiqueta visible. |
| `icon` | `MaterialIcon` | No | Icono Material inicial opcional. |
| `ariaLabel` | `string` | No | Etiqueta accesible (recomendada en opciones solo icono). |
| `disabled` | `boolean` | No | Deshabilita únicamente esta opción. |

#### Métodos de `ControlValueAccessor` (`CoButtonToggle`)

| Método | Firma | Comportamiento |
| --- | --- | --- |
| `writeValue` | `writeValue(val: unknown): void` | En modo independiente establece `pressed(Boolean(val))`; en múltiple establece `values(Array.isArray(val) ? val : [])`; en único establece `value(val ?? null)`. |
| `registerOnChange` | `registerOnChange(fn: (val: unknown) => void): void` | Registra el callback de cambio invocado al alternar. |
| `registerOnTouched` | `registerOnTouched(fn: () => void): void` | Registra el callback de `touched` invocado al alternar. |
| `setDisabledState` | `setDisabledState(disabled: boolean): void` | Actualiza la señal interna `formDisabled` combinada con `[disabled]`. |

#### Modos de enlace de formulario (`CoButtonToggle`)

| Modo de enlace | Estado | Notas de uso |
| --- | --- | --- |
| `[control]` | No provisto directamente | A diferencia de los campos en `@co-company/angular/forms`, `CoButtonToggle` no declara un input `[control]`. Usa `[formControl]` o `formControlName`. |
| `formControlName` / `[formControl]` | **Soportado** | Respaldado por `NG_VALUE_ACCESSOR` (`ControlValueAccessor`). Compatible con `FormControl` / `FormGroup`. |
| `[(ngModel)]` | **Soportado** | Respaldado por `NG_VALUE_ACCESSOR` junto con `FormsModule`. |
| Independiente `[(value)]` / `[(values)]` / `[(pressed)]` | **Soportado** | Usa `[(value)]` (grupo único), `[(values)]` (grupo múltiple) o `[(pressed)]` (botón independiente; ten en cuenta que no existe `[(checked)]`). |
| Signal Forms `[formField]` | **Soportado (interoperabilidad CVA)** | Angular Signal Forms puede enlazarse con hosts `ControlValueAccessor`; verifica la interoperabilidad de tu versión de Angular o enlaza directamente `[(value)]` / `[(values)]` / `[(pressed)]`. |
| `[color]` | **Soportado** | Provisto mediante `CoColorDirective`. |

#### Navegación por teclado (`CoButtonToggle`)
En modo grupo de selección única (`!multiple()`): `ArrowRight`/`ArrowDown` avanza a la siguiente opción habilitada (cíclico), `ArrowLeft`/`ArrowUp` retrocede a la anterior (cíclico), `Home` salta a la primera opción habilitada y `End` salta a la última—actualizando la selección y moviendo el foco del DOM.

---

### Propiedades CSS personalizadas

| Componente | Token | Respaldo | Propósito |
| --- | --- | --- | --- |
| `CoButton` | `--co-btn-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del botón. |
| `CoButton` | `--co-btn-radius` | `var(--co-radius-md, 6px)` | Radio de esquina de la forma por defecto. |
| `CoButton` | `--co-btn-accent` | `var(--co-accent, #1652cc)` | Color de acento para `solid`, hover de `outline`, `soft` y anillo de foco. |
| `CoButton` | `--co-btn-bg` | Predeterminado de variante | Sobrescritura de fondo. |
| `CoButton` | `--co-btn-border` | Predeterminado de variante | Sobrescritura de borde. |
| `CoButton` | `--co-btn-text` | Predeterminado de variante | Sobrescritura de color de texto/icono. |
| `CoButton` | `--co-btn-hover-bg` | Predeterminado hover de variante | Sobrescritura de fondo en hover. |
| `CoButtonGroup` | `--co-btn-group-gap` | `var(--co-space-2, 0.5rem)` | Separación entre hijos cuando `attached="false"`. |
| `CoButtonToggle` | `--co-bt-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica. |
| `CoButtonToggle` | `--co-bt-radius` | `var(--co-radius-md, 6px)` | Radio de esquina (el indicador usa `radius - 2px`). |
| `CoButtonToggle` | `--co-bt-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo de la pista segmentada. |
| `CoButtonToggle` | `--co-bt-border` | `var(--co-border-subtle, #deded9)` | Borde de pista, divisores `outline` y botón independiente. |
| `CoButtonToggle` | `--co-bt-text` | `var(--co-text-secondary, #4a4a46)` | Color de texto/icono inactivo. |
| `CoButtonToggle` | `--co-bt-active-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de la píldora deslizante (y chip activo en modo múltiple segmentado). |
| `CoButtonToggle` | `--co-bt-active-text` | `var(--co-accent, #1652cc)` | Color de texto/icono activo. |

---

## Ejemplos

### 1. Botones con variantes, iconos, estado de carga, insignia y atajo

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-toolbar-actions',
  standalone: true,
  imports: [CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;">
      <co-button
        variant="solid"
        icon="cloud_upload"
        [loading]="isSaving()"
        (clicked)="save()"
      >
        Guardar cambios
      </co-button>

      <co-button
        variant="outline"
        icon="search"
        shortcut="Ctrl+K"
        (clicked)="openSearch()"
      >
        Buscar
      </co-button>

      <co-button
        variant="soft"
        icon="inbox"
        badge="12"
        badgeVariant="info"
        [rounded]="true"
      >
        Bandeja
      </co-button>

      <co-button
        variant="ghost"
        shape="circle"
        icon="settings"
        ariaLabel="Abrir ajustes"
      />

      <co-button variant="danger" icon="delete" size="sm">Eliminar</co-button>
    </div>
  `,
})
export class ToolbarActionsComponent {
  readonly isSaving = signal(false);

  save(): void {
    this.isSaving.set(true);
    // Simular guardado y registrar marca Temporal
    const completedAt = Temporal.Now.instant().toString();
    void completedAt;
  }

  openSearch(): void {
    // Abrir paleta de comandos
  }
}
```

### 2. `CoButtonGroup` unido y vertical

```html
<!-- Grupo horizontal unido para navegación de fechas -->
<co-button-group ariaLabel="Navegación de fechas">
  <co-button variant="outline" size="sm" icon="chevron_left" ariaLabel="Día anterior" [iconOnly]="true" />
  <co-button variant="outline" size="sm">Hoy</co-button>
  <co-button variant="outline" size="sm" icon="chevron_right" ariaLabel="Día siguiente" [iconOnly]="true" />
</co-button-group>

<!-- Pila vertical espaciada de acciones -->
<co-button-group orientation="vertical" [attached]="false" [fullWidth]="true" ariaLabel="Acciones del documento">
  <co-button variant="solid" icon="download">Descargar PDF</co-button>
  <co-button variant="outline" icon="content_copy">Copiar enlace</co-button>
</co-button-group>
```

### 3. `CoButtonToggle` con Reactive Forms, multiselección y modo independiente

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  CoButtonToggle,
  type CoButtonToggleOption,
} from '@co-company/angular/components/ui';

type RangeKey = '7d' | '30d' | '90d';

@Component({
  selector: 'app-report-controls',
  standalone: true,
  imports: [CoButtonToggle, ReactiveFormsModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Reactive Forms: formControlName (píldora segmentada de selección única) -->
    <form [formGroup]="filtersForm">
      <co-button-toggle
        formControlName="range"
        [options]="rangeOptions"
        ariaLabel="Rango temporal del reporte"
        color="#0f766e"
      />
    </form>

    <!-- Grupo outline multiselección mediante [(values)] -->
    <co-button-toggle
      [options]="formatOptions"
      [multiple]="true"
      variant="outline"
      [(values)]="selectedFormats"
      ariaLabel="Formato de texto"
    />

    <!-- Botón alternable independiente mediante [(pressed)] -->
    <co-button-toggle
      label="Fijar reporte"
      pressedLabel="Fijado"
      icon="push_pin"
      pressedIcon="check"
      [(pressed)]="isPinned"
    />

    <!-- Formulario por plantilla con [(ngModel)] -->
    <co-button-toggle
      [options]="rangeOptions"
      [(ngModel)]="quickRange"
      [allowDeselect]="true"
      size="sm"
    />
  `,
})
export class ReportControlsComponent {
  readonly referenceDate = Temporal.Now.plainDateISO('UTC');

  readonly rangeOptions: readonly CoButtonToggleOption<RangeKey>[] = [
    { value: '7d', label: '7 días' },
    { value: '30d', label: '30 días' },
    { value: '90d', label: '90 días' },
  ];

  readonly formatOptions: readonly CoButtonToggleOption[] = [
    { value: 'bold', icon: 'format_bold', ariaLabel: 'Negrita' },
    { value: 'italic', icon: 'format_italic', ariaLabel: 'Cursiva' },
    { value: 'underline', icon: 'format_underlined', ariaLabel: 'Subrayado' },
  ];

  readonly filtersForm = new FormGroup({
    range: new FormControl<RangeKey>('30d', { nonNullable: true }),
  });

  readonly selectedFormats = signal<readonly string[]>(['bold']);
  readonly isPinned = signal(false);
  quickRange: RangeKey | null = '7d';
}
```

### Notas de SSR y Zoneless
- **Compatible con SSR:** `CoButton` y `CoButtonGroup` usan plantillas y CSS puramente declarativos. `CoButtonToggle` protege la medición del indicador deslizante y `ResizeObserver` con `isPlatformBrowser(this.platformId) && typeof ResizeObserver !== 'undefined'`, y limpia recursos mediante `DestroyRef.onDestroy`.
- **Listo para Zoneless:** Los tres componentes usan `ChangeDetectionStrategy.OnPush`, Angular Signals y `afterRenderEffect` (sin depender de `Zone.js`).
- **Movimiento reducido:** Las animaciones de escala al pulsar, transiciones de la píldora deslizante y velocidad del spinner respetan automáticamente `@media (prefers-reduced-motion: reduce)`.
