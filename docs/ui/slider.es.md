> **Idioma:** [English](./slider.md) | **Español** · [README del paquete](../../README.es.md)

# `CoSlider` (`co-slider`)

```ts
import {
  CoSlider,
  type CoSliderLayout,
  type CoSliderSize,
} from '@co-company/angular/components/ui';
```

## Descripción general

`CoSlider` es un control deslizante de rango independiente (*standalone*) y `OnPush` que extiende `CoFormControlBase<number>`. Renderiza una pista personalizada de C.O. Company, barra de relleno activa, perilla circular animada y un `CoBadge` monoespaciado opcional para el valor sobre un `<input type="range">` nativo accesible. Admite diseño apilado para formularios (`layout="stacked"`), diseño compacto para barras de herramientas (`layout="inline"`), los 5 modos de enlace de formularios de Angular y tematización por instancia con `[color]`.

### Cuándo usarlo

- Seleccionar valores numéricos dentro de un rango acotado como volumen, zoom, opacidad, límites de bitrate o umbrales.
- Barras de herramientas compactas (`layout="inline"`) alineadas con las alturas de `CoButton` y `CoColorPicker` (`32px`, `38px`, `44px`).
- Campos de formulario (`layout="stacked"`) que requieren textos de ayuda, errores de validación e integración con Reactive Forms, Template-driven Forms, *Signals* o Signal Forms.

---

## Referencia de la API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-slider` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<number>` (implementa `ControlValueAccessor`, `FormValueControl<number>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Clases en host | `.co-slider-host--inline` (`layout() === 'inline'`), `.co-slider-host--stacked` (`layout() === 'stacked'`) |
| Dependencias de plantilla | `CoBadge` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoSliderSize` | `type` | `'sm' \| 'md' \| 'lg'` |
| `CoSliderLayout` | `type` | `'stacked' \| 'inline'` |
| `CoSlider` | `class` | Control de formulario deslizante que extiende `CoFormControlBase<number>`. |

### Inputs propios del componente

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `min` | `input()` | `number` (acepta `number \| undefined`) | `0` | Límite inferior. `undefined` se transforma a `0`. |
| `max` | `input()` | `number` (acepta `number \| undefined`) | `100` | Límite superior. `undefined` se transforma a `100`. Cuando `max <= min`, el porcentaje activo es `0`. |
| `step` | `input()` | `number` | `1` | Incremento de paso pasado al `<input type="range">` nativo. |
| `unit` | `input()` | `string` | `''` | Sufijo opcional añadido al valor mostrado en `CoBadge` y `aria-valuetext` (por ejemplo `'px'`, `'%'`, `'dB'`). |
| `showValue` | `input()` | `boolean` | `true` | Muestra u oculta el `CoBadge` con el valor. |
| `size` | `input()` | `CoSliderSize` | `'md'` | Preajuste de tamaño. Ajusta grosor de pista (`4px` / `5px` / `6px`), diámetro de perilla (`13px` / `15px` / `18px`) y altura en modo `inline` (`32px` / `38px` / `44px`). |
| `layout` | `input()` | `CoSliderLayout` | `'stacked'` | `'stacked'` renderiza un campo completo con encabezado, ayuda y errores; `'inline'` renderiza un control compacto para barras de herramientas. |
| `trackWidth` | `input()` | `string` | `'96px'` | Ancho CSS explícito de la pista cuando `layout === 'inline'`. Se ignora en `'stacked'`. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda debajo del control cuando `layout === 'stacked'` y `!showError()`. |
| `ariaLabel` | `input()` | `string` | `''` | `aria-label` explícito. Usa `label() \|\| 'Range slider'` como respaldo. |

### Inputs, Model y Outputs heredados (`CoFormControlBase<number>` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<number> \| FormControl<number \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `number` | `0` | Valor bidireccional independiente y `FormValueControl<number>` de Signal Forms. Valores no numéricos o `NaN` se normalizan a `0`. El valor mostrado se acota a `[min, max]`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el control (combinado con CVA `setDisabledState`, `AbstractControl.disabled` y estado de Signal Forms). |
| `readonly` | `input()` | `boolean` | `false` | Impide que `commitUserValue()` modifique el valor. Nota: el `<input type="range">` nativo solo enlaza `[disabled]="isDisabled()"`, no `readonly`. |
| `required` | `input()` | `boolean` | `false` | Marca el control como obligatorio en validación independiente. |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores de validación. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo de errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras por instancia combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Sobrescribe el color de acento del control (aplicado a `--co-slider-custom-accent` y variables `--co-*` del host). |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco (*blur*). |

> **Nota sobre diseño `inline`:** Los bloques `hint` y `errorMessage` solo se renderizan cuando `layout === 'stacked'`.

### Signals y métodos públicos (heredados de `CoFormControlBase<number>`)

| Miembro | Tipo | Firma / Tipo TS | Descripción |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<number>` | Valor numérico canónico sincronizado en los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado deshabilitado efectivo entre input, CVA, control reactivo y campo Signal Form. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado de solo lectura efectivo entre input y Signal Form. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado obligatorio efectivo entre input, `Validators.required` y Signal Form. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado tocado efectivo entre input, interacción *blur*, control reactivo y Signal Form. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `valueChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: number) => void): void` | Registro del callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registro del callback de toque de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Manejador de estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios admitidos (los 5)

`CoSlider` hereda `CoFormControlBase<number>` y admite los 5 modos de enlace de Angular 22+:

1. **`[control]` directo:** `<co-slider [control]="volumeControl" />`
2. **Reactive Forms (`formControlName` / `[formControl]`):** `<co-slider formControlName="volume" />` o `<co-slider [formControl]="volumeControl" />`
3. **Template-driven Forms (`[(ngModel)]`):** `<co-slider [(ngModel)]="volume" name="volume" />`
4. **Independiente `[(value)]`:** `<co-slider [(value)]="volume" />` (o `[value]` + `(valueChange)`)
5. **Signal Forms (`[formField]`):** `<co-slider [formField]="settingsForm.volume" />` (`FormValueControl<number>`)

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento (por ejemplo `[control]` + `formControlName`, o `[formField]` + `[(ngModel)]`) lanza en modo desarrollo:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de DI y mensajes de validación

`CoFormControlBase` inyecta opcionalmente `CO_FORM_ERROR_MESSAGES` (tipo `ErrorMessages`) y combina los mensajes en este orden:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → global `CO_FORM_ERROR_MESSAGES` → `[errorMessages]` de instancia.

Claves predeterminadas integradas: `required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern` (respaldo: `'Invalid value.'`).

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-slider-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del host. |
| `--co-slider-custom-accent` | *(definido desde `[color]`)* | Sobrescritura de acento de mayor prioridad controlada por `CoColorDirective.resolvedColor()`. |
| `--co-slider-accent` | `var(--co-accent, #1652cc)` | Relleno activo, borde de la perilla, halo de enfoque/arrastre y borde *hover/focus* en modo `inline`. |
| `--co-slider-height` | `5px` | Altura predeterminada de la pista (sobrescrita a `4px` en `size="sm"` y `6px` en `size="lg"`). |
| `--co-slider-track` | `var(--co-surface-layer-3, #e2e2dd)` | Fondo de la pista no rellena. |
| `--co-slider-thumb` | `var(--co-surface-layer-1, #ffffff)` | Relleno de la perilla circular. |
| `--co-radius-md` | `6px` | Radio del contenedor `inline`. |
| `--co-radius-pill` | `9999px` | Radio de la pista y barra activa. |
| `--co-border-subtle` | `#deded9` | Borde del contenedor `inline`. |
| `--co-surface-layer-1` | `#ffffff` | Fondo del contenedor `inline`. |
| `--co-surface-layer-2` | `#ecece9` | Fondo *hover/focus* del contenedor `inline`. |
| `--co-text-primary` | `#1d1d1b` | Color de etiqueta en modo `stacked`. |
| `--co-text-secondary` | `#4a4a46` | Color de etiqueta en modo `inline`. |
| `--co-text-helper` | `#61615c` | Color del texto de ayuda (`hint`). |
| `--co-status-error` | `#c91d26` | Color del mensaje de error de validación (`role="alert"`). |

---

## Ejemplos

### 1. Inicio rápido — Sliders independientes `[(value)]` en modos `stacked` e `inline`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-player-controls',
  standalone: true,
  imports: [CoSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Diseño apilado de formulario -->
    <co-slider
      label="Ganancia de salida"
      [(value)]="gain"
      [min]="-12"
      [max]="12"
      [step]="1"
      unit=" dB"
      hint="Mantener en 6 dB o menos para evitar saturación."
    />

    <!-- Diseño compacto inline alineado con CoButton -->
    <co-slider
      layout="inline"
      size="sm"
      label="Zoom"
      trackWidth="112px"
      [(value)]="zoom"
      [min]="50"
      [max]="200"
      [step]="10"
      unit="%"
    />
  `,
})
export class PlayerControlsComponent {
  readonly gain = signal(0);
  readonly zoom = signal(100);
}
```

### 2. Los 5 modos de enlace de formularios lado a lado

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, max, min } from '@angular/forms/signals';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-slider-binding-modes',
  standalone: true,
  imports: [CoSlider, ReactiveFormsModule, FormsModule, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. [control] directo -->
    <co-slider
      label="[control] directo"
      [control]="directControl"
      [min]="0"
      [max]="100"
      unit="%"
      [errorMessages]="{ min: 'La retención debe ser al menos 10%.' }"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="profileForm">
      <co-slider
        label="formControlName"
        formControlName="bitrateMbps"
        [min]="1"
        [max]="50"
        unit=" Mbps"
      />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-slider
      label="[(ngModel)]"
      [(ngModel)]="modelOpacity"
      name="modelOpacity"
      unit="%"
    />

    <!-- 4. Independiente [(value)] -->
    <co-slider
      label="Independiente [(value)]"
      [(value)]="standaloneThreshold"
      unit="%"
    />

    <!-- 5. Signal Forms ([formField]) -->
    <co-slider
      label="Signal Forms [formField]"
      [formField]="signalForm.quality"
      unit="%"
    />
  `,
})
export class SliderBindingModesComponent {
  readonly directControl = new FormControl<number>(40, {
    nonNullable: true,
    validators: [Validators.min(10)],
  });

  readonly profileForm = new FormGroup({
    bitrateMbps: new FormControl<number>(12, { nonNullable: true }),
  });

  modelOpacity = 85;
  readonly standaloneThreshold = signal(70);

  private readonly signalModel = signal({ quality: 80 });
  readonly signalForm = form(this.signalModel, (schema) => {
    min(schema.quality, 20);
    max(schema.quality, 100);
  });
}
```

### 3. `[color]` por instancia, tamaños y tokens claro/oscuro

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoSlider } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-sliders',
  standalone: true,
  imports: [CoSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .studio-slider {
      --co-slider-track: #cbd5e1;
      --co-slider-thumb: #ffffff;
    }
    :host-context(.dark-theme) .studio-slider {
      --co-slider-track: #334155;
      --co-slider-thumb: #0f172a;
      --co-text-primary: #f8fafc;
    }
  `,
  template: `
    <co-slider
      class="studio-slider"
      label="Calidez"
      size="lg"
      color="#ea580c"
      [(value)]="warmth"
      unit="%"
    />
    <co-slider
      class="studio-slider"
      label="Claridad"
      size="sm"
      color="#0284c7"
      [(value)]="clarity"
      unit="%"
    />
    <small>Último ajuste: {{ lastChangedAt().toString() }}</small>
  `,
})
export class ThemedSlidersComponent {
  readonly warmth = signal(55);
  readonly clarity = signal(72);
  readonly lastChangedAt = signal(Temporal.Now.instant());
}
```

---

## Notas de SSR, modo *zoneless* y accesibilidad

- **SSR y *zoneless*:** `CoFormControlBase` se suscribe a `AbstractControl.events` dentro de `effect` / `ngOnInit` y actualiza un *signal* de conteo interno, manteniendo sincronizados los estados de validación, toque y deshabilitado en apps *zoneless*.
- **Emisión de valores:** `valueChange` se dispara únicamente en interacciones del usuario (`commitUserValue`), nunca en `writeValue`, `setValue` o `reset` programáticos, y deduplica valores idénticos.
- **Movimiento reducido:** Las transiciones de barra, perilla y contenedor `inline` se desactivan bajo `@media (prefers-reduced-motion: reduce)`.
- **ARIA:** El `<input type="range">` nativo ofrece soporte completo de teclado (flechas, `Home`, `End`, `PageUp`, `PageDown`) junto con `aria-label`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow` y `aria-valuetext`. Los errores de validación usan `role="alert"`.
