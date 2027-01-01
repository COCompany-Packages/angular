> **Idioma:** [English](./radio-group.md) | **Español** · [README del paquete](../../README.es.md)

# `CoRadioGroup<T>` (`co-radio-group`)

```ts
import {
  CoRadioGroup,
  type CoRadioOption,
  type CoRadioVariant,
} from '@co-company/angular/forms';
```

## Descripción general

`CoRadioGroup<T = string>` es un grupo de botones de radio de selección única, *standalone* y con estrategia `OnPush`, que extiende `CoFormControlBase<T | null>`. Ofrece dos variantes: `standard` (respaldada por `MatRadioGroup` / `MatRadioButton` de Angular Material) y `cards` (tarjetas accesibles `role="radio"` con iconos `CoIcon` opcionales, descripciones e indicador circular animado). Soporta orientación vertical y horizontal, los 5 modos de enlace de formularios de Angular 22+ y tematización por instancia con `[color]`.

### Cuándo usarlo

- Elegir exactamente una opción de un conjunto breve y visible (entorno, ciclo de facturación, estrategia de despliegue, relación de aspecto).
- Comparar opciones detalladas lado a lado usando `variant="cards"` con iconos y descripciones.
- Para listas largas o desplegables, usa `CoSelect` o `CoAutocomplete`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-radio-group` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<T \| null>` (implementa `ControlValueAccessor`, `FormValueControl<T \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatRadioModule`, `MatFormFieldModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoRadioOption<T = string>` | `interface` | Descriptor de opción: `{ readonly value: T; readonly label: string; readonly description?: string; readonly icon?: MaterialIcon; readonly disabled?: boolean; }` |
| `CoRadioVariant` | `type` | `'standard' \| 'cards'` |
| `CoRadioGroup<T = string>` | `class` | Grupo de botones de radio *standalone* que extiende `CoFormControlBase<T \| null>`. |

### Inputs propios del componente

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly CoRadioOption<T>[]` | — | Lista obligatoria de opciones mutuamente excluyentes. Rastreada por `opt.value`. |
| `variant` | `input()` | `CoRadioVariant` | `'standard'` | `'standard'` renderiza `<mat-radio-group>`; `'cards'` renderiza tarjetas seleccionables con indicador circular animado. |
| `orientation` | `input()` | `'vertical' \| 'horizontal'` | `'vertical'` | Disposición vertical u horizontal (`grid-template-columns: repeat(auto-fit, minmax(180px, 1fr))` en modo `'cards'`). |
| `hint` | `input()` | `string` | `''` | Texto de ayuda debajo del grupo cuando `!showError()`. |

> **Nota de renderizado por variante:** `opt.icon` y `opt.description` solo se renderizan en la variante `'cards'`. La variante `'standard'` muestra `<mat-radio-button>{{ opt.label }}</mat-radio-button>`.
> `getEmptyValue()` devuelve `null`. Seleccionar una opción en cualquiera de las variantes confirma el valor y ejecuta `markTouched()`.

### Inputs, modelo y outputs heredados (`CoFormControlBase<T | null>` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta `<legend>` preferida (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<T \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="miControl"`). |
| `value` | `model()` | `T \| null` | `null` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormValueControl<T \| null>`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el `<fieldset>` y cada opción de radio/tarjeta. |
| `readonly` | `input()` | `boolean` | `false` | Impide que `selectCard()` y `commitUserValue()` modifiquen el valor. |
| `required` | `input()` | `boolean` | `false` | Muestra `*` en la leyenda y marca el control como obligatorio. |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores de validación. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido aplicado a `--co-form-accent`, `--co-accent`, `--co-accent-subtle` y tokens `--mat-radio-*`. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco o seleccionar. |

### Señales públicas y métodos (heredados de `CoFormControlBase<T | null>`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<T \| null>` | Opción canónica seleccionada sincronizada entre los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado efectivo deshabilitado. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado efectivo de solo lectura. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado efectivo obligatorio. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado efectivo tocado. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `valueChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: T \| null) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios soportados (los 5)

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-radio-group [options]="opts" [control]="envControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-radio-group [options]="opts" formControlName="env" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-radio-group [options]="opts" [(ngModel)]="env" name="env" />` |
| 4 | Independiente `[(value)]` | `<co-radio-group [options]="opts" [(value)]="env" />` |
| 5 | Signal Forms (`[formField]`) | `<co-radio-group [options]="opts" [formField]="deployForm.env" />` |

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento lanza:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de inyección y funciones proveedoras

`CoFormControlBase` inyecta opcionalmente `CO_FORM_ERROR_MESSAGES` (tipo `ErrorMessages`, configurado mediante `provideCoAngular({ formErrorMessages })`). Orden de resolución:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` global → `[errorMessages]` de la instancia.

### Propiedades personalizadas CSS

| Token | Valor de respaldo / origen | Propósito |
| --- | --- | --- |
| `--co-space-2` | `0.5rem` | Separación entre leyenda, tarjetas y ayuda/error. |
| `--co-form-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica del conjunto de campos. |
| `--co-form-text` | `var(--co-text-primary, #1d1d1b)` | Color de texto de la leyenda y etiquetas de tarjetas. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | Color de descripciones y texto de ayuda. |
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Borde seleccionado, icono, anillo/punto y foco (sobrescrito por `[color]`). |
| `--co-accent-subtle` | `#e8effc` | Fondo de tarjeta seleccionada (sobrescrito por `[color]`). |
| `--co-form-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo de tarjeta sin seleccionar. |
| `--co-form-border` | `var(--co-border-subtle, #deded9)` | Borde de tarjeta sin seleccionar. |
| `--co-surface-layer-2` | `#ecece9` | Fondo hover para tarjetas sin seleccionar. |
| `--co-border-strong` | `#8a8a84` | Color del borde del indicador circular sin seleccionar. |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Radio de borde de tarjetas. |
| `--mat-radio-selected-icon-color` / `-hover-` / `-focus-` / `-pressed-` | aplicado por `[color]` | Estados del anillo y punto de `MatRadioButton` en modo estándar. |
| `--mat-radio-checked-ripple-color` | aplicado por `[color]` | Color del ripple de `MatRadioButton`. |

---

## Ejemplos

### 1. Inicio rápido — Variante de tarjetas seleccionables

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoRadioGroup, type CoRadioOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-environment-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoRadioGroup],
  template: `
    <co-radio-group
      label="Entorno de destino"
      variant="cards"
      orientation="horizontal"
      hint="Los despliegues se ejecutan en el clúster seleccionado."
      [options]="environments"
      [(value)]="selectedEnv"
      (valueChange)="onEnvChanged($event)"
    />
  `,
})
export class EnvironmentPickerComponent {
  readonly environments: readonly CoRadioOption<'dev' | 'staging' | 'prod'>[] = [
    { value: 'dev', label: 'Desarrollo', description: 'Clúster de iteración rápida', icon: 'tune' },
    { value: 'staging', label: 'Staging', description: 'Espejo previo de QA', icon: 'live_tv' },
    { value: 'prod', label: 'Producción', description: 'Tráfico real de usuarios', icon: 'check_circle' },
  ];

  readonly selectedEnv = signal<'dev' | 'staging' | 'prod' | null>('staging');
  readonly switchedAt = signal<string>('');

  onEnvChanged(_env: 'dev' | 'staging' | 'prod' | null): void {
    this.switchedAt.set(Temporal.Now.instant().toString());
  }
}
```

### 2. Los 5 modos de enlace en una sola plantilla

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoRadioGroup, type CoRadioOption } from '@co-company/angular/forms';

const ENV_OPTIONS: readonly CoRadioOption<string>[] = [
  { value: 'dev', label: 'Dev' },
  { value: 'prod', label: 'Prod' },
];

@Component({
  selector: 'app-radio-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoRadioGroup],
  template: `
    <!-- 1. [control] directo -->
    <co-radio-group label="Entorno ([control])" [options]="opts" [control]="envControl" />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="deployForm">
      <co-radio-group label="Destino (formControlName)" [options]="opts" formControlName="env" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-radio-group label="Clúster ([(ngModel)])" [options]="opts" name="cluster" [(ngModel)]="cluster" />

    <!-- 4. Independiente [(value)] -->
    <co-radio-group label="Independiente ([(value)])" variant="cards" [options]="opts" [(value)]="selected" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-radio-group label="Signal Forms ([formField])" variant="cards" [options]="opts" [formField]="sf.env" />
  `,
})
export class RadioModesComponent {
  readonly opts = ENV_OPTIONS;

  readonly envControl = new FormControl<string | null>(null, [Validators.required]);
  readonly deployForm = new FormGroup({
    env: new FormControl<string | null>('dev'),
  });

  cluster: string | null = 'prod';
  readonly selected = signal<string | null>('dev');

  readonly sfModel = signal({ env: 'prod' as string | null });
  readonly sf = form(this.sfModel);
}
```

### 3. Manejo de errores de validación y tematización `[color]`

```html
<co-radio-group
  label="Política de retención"
  variant="standard"
  orientation="vertical"
  color="#7C3AED"
  [options]="retentionOptions"
  [required]="true"
  [errorMessages]="{ required: 'Selecciona una ventana de retención.' }"
  [(value)]="retention"
/>
```

### 4. Notas sobre SSR y zoneless

- Ambas variantes usan etiquetas semánticas `<fieldset>`, `<legend>`, `role="radiogroup"` y `aria-label` (`displayLabel() || 'Options'`).
- Emplea `ChangeDetectionStrategy.OnPush` y señales de `CoFormControlBase` para que las actualizaciones programáticas se reflejen de inmediato en aplicaciones zoneless.
- `CoColorDirective` omite de forma segura las mutaciones de estilo en el servidor durante SSR.
