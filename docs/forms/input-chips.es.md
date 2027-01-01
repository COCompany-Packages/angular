> **Idioma:** [English](./input-chips.md) | **Español** · [README del paquete](../../README.es.md)

# `CoInputChips` (`co-input-chips`)

```ts
import { CoInputChips } from '@co-company/angular/forms';
```

## Descripción general

`CoInputChips` es un campo de entrada de etiquetas (chips) multivalor, *standalone* y con estrategia `OnPush`, construido sobre `MatChipGrid` y `MatFormField` (apariencia `outline`) de Angular Material, que extiende `CoFormControlBase<readonly string[]>`. Los usuarios pueden agregar cadenas pulsando una tecla separadora configurada (por defecto `ENTER` o `COMMA`) o al perder el foco (`matChipInputAddOnBlur` es siempre `true`), y eliminarlas mediante el botón de cierre. Soporta los 5 modos de enlace de formularios de Angular 22+, control de duplicados, límite máximo de elementos y tematización por instancia con `[color]`.

### Cuándo usarlo

- Listas de etiquetas libres, palabras clave, destinatarios de correo, *slugs* de categorías o filtros de eventos.
- Formularios que requieran `readonly`, `disabled`, `maxItems` o `allowDuplicates` con mensajes de error unificados.
- Proyectos que utilicen Reactive Forms, Template-driven Forms, señales independientes o Signal Forms en aplicaciones zoneless o con SSR.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-input-chips` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<readonly string[]>` (implementa `ControlValueAccessor`, `FormValueControl<readonly string[]>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatFormFieldModule`, `MatInputModule`, `MatChipsModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoInputChips` | `class` | Control de formulario de lista de chips *standalone* que extiende `CoFormControlBase<readonly string[]>`. |

### Inputs propios del componente

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `placeHolder` | `input()` | `string` | `''` | Texto de marcador de posición del `<input>` interno. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda mostrado en `<mat-hint>`. |
| `allowDuplicates` | `input()` | `boolean` | `false` | Cuando es `false`, ignora valores ya presentes en `items()` (tras `trim()`). |
| `maxItems` | `input()` | `number \| null` | `null` | Número máximo de chips permitidos. Al alcanzarlo, el input interno pasa a `[readonly]` y los tokens adicionales se limpian sin añadirse. |
| `separatorKeys` | `input()` | `readonly number[]` | `[ENTER, COMMA]` | Códigos de tecla de `@angular/cdk/keycodes` que confirman el texto actual como chip (`matChipInputSeparatorKeyCodes`). |

> **Notas de comportamiento:**
> - `matChipInputAddOnBlur` está fijado a `true`, por lo que cualquier texto no vacío pendiente se agrega al perder el foco (salvo que esté deshabilitado, en solo lectura o en el límite `maxItems`).
> - El texto se recorta con `trim()` antes de insertarse; tokens vacíos o de solo espacios se ignoran.
> - Valores entrantes que no sean arreglos se normalizan a `[]` en `normalizeIncomingValue()`. `getEmptyValue()` devuelve `[]`.
> - Eliminar un chip ejecuta `items().filter((v) => v !== item)`, lo que elimina todas las ocurrencias iguales a `item` (tenerlo en cuenta si `allowDuplicates` es `true`).
> - Los chips se rastrean con `track item + $index` y los botones de eliminación incluyen `aria-label="Remove <item>"`.

### Inputs, modelo y outputs heredados (`CoFormControlBase<readonly string[]>` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible con versiones anteriores o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<readonly string[]> \| FormControl<readonly string[] \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="miControl"`). |
| `value` | `model()` | `readonly string[]` | `[]` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormValueControl<readonly string[]>`. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita la rejilla de chips y el input, y oculta los botones de eliminación (combinado con CVA, `AbstractControl.disabled` y Signal Forms). |
| `readonly` | `input()` | `boolean` | `false` | Impide añadir o eliminar chips y oculta los botones de eliminación (combinado con `readonly` de Signal Forms). |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio (combinado con `Validators.required` y Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores de validación. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo de errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes de error combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) aplicado como propiedades `--co-*` y `--mat-*` locales. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco. |

### Señales públicas y métodos (heredados de `CoFormControlBase<readonly string[]>`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentValue` | `Signal` | `Signal<readonly string[]>` | Arreglo canónico de chips sincronizado entre los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado efectivo deshabilitado entre input, CVA, control reactivo y Signal Form. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado efectivo de solo lectura entre input y Signal Form. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado efectivo obligatorio entre input, `Validators.required` y Signal Form. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado efectivo tocado entre input, interacción blur, control reactivo y Signal Form. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `valueChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: readonly string[]) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios soportados (los 5)

`CoInputChips` hereda `CoFormControlBase<readonly string[]>` y soporta los 5 modos de enlace de Angular 22+:

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-input-chips [control]="tagsControl" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-input-chips formControlName="tags" />` o `<co-input-chips [formControl]="tagsControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-input-chips [(ngModel)]="tags" name="tags" />` |
| 4 | Independiente `[(value)]` | `<co-input-chips [(value)]="tags" />` (o `[value]` + `(valueChange)`) |
| 5 | Signal Forms (`[formField]`) | `<co-input-chips [formField]="articleForm.tags" />` (`FormValueControl<readonly string[]>`) |

`valueChange` se emite únicamente ante interacciones del usuario (nunca en `setValue`, `reset` ni `writeValue` programáticos) y deduplica valores idénticos.

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento (por ejemplo `[control]` + `formControlName`, o `[formField]` + `[(ngModel)]`) lanza:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de inyección y proveedores

`CoFormControlBase` inyecta opcionalmente `CO_FORM_ERROR_MESSAGES` (de `@co-company/angular`, tipo `ErrorMessages`), configurable globalmente mediante `provideCoAngular({ formErrorMessages: ... })`. Orden de resolución de mensajes:

1. `CO_DEFAULT_FORM_ERROR_MESSAGES`
2. `CO_FORM_ERROR_MESSAGES` global
3. `[errorMessages]` de la instancia

### Propiedades personalizadas CSS

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-accent` | `#1652cc` | Color de acento en foco (sobrescrito por `[color]`). |
| `--co-text-secondary` | `#4a4a46` | Token de color secundario referenciado en la hoja de estilos del campo. |
| `--co-status-error` | `#c91d26` | Color semántico de error (excluido intencionalmente de `[color]`). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Color de primer plano de error al pasar el cursor en Material 3. |
| `--mat-icon-button-icon-color` | `currentColor` | Variable de color para botones de icono en la hoja compartida. |
| `--mat-form-field-outlined-focus-outline-color` | aplicado por `[color]` | Color del borde cuando está enfocado. |
| `--mat-form-field-outlined-focus-label-text-color` | aplicado por `[color]` | Color de la etiqueta flotante cuando está enfocado. |
| `--mat-form-field-outlined-caret-color` | aplicado por `[color]` | Color del cursor de texto. |
| `--mat-sys-primary` / `--mat-sys-on-primary` / `--mat-sys-primary-container` / `--mat-sys-on-primary-container` | aplicados por `[color]` | Tokens primarios Material 3 aplicados por `CoColorDirective`. |

---

## Ejemplos

### 1. Inicio rápido — `[(value)]` independiente

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoInputChips } from '@co-company/angular/forms';

@Component({
  selector: 'app-release-tags',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoInputChips],
  template: `
    <co-input-chips
      label="Etiquetas de lanzamiento"
      placeHolder="Escribe una etiqueta y pulsa Enter"
      hint="Pulsa Enter o coma para añadir etiquetas."
      [(value)]="tags"
    />
  `,
})
export class ReleaseTagsComponent {
  readonly tags = signal<readonly string[]>(['angular-22', 'temporal']);
}
```

### 2. Los 5 modos de enlace en una sola plantilla

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoInputChips } from '@co-company/angular/forms';

@Component({
  selector: 'app-chips-binding-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoInputChips],
  template: `
    <!-- 1. [control] directo -->
    <co-input-chips label="Palabras clave ([control])" [control]="keywordsControl" />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="metadataForm">
      <co-input-chips label="Categorías (formControlName)" formControlName="categories" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-input-chips label="Propietarios ([(ngModel)])" name="owners" [(ngModel)]="owners" />

    <!-- 4. Independiente [(value)] -->
    <co-input-chips label="Regiones ([(value)])" [(value)]="regions" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-input-chips label="Permisos ([formField])" [formField]="signalForm.scopes" />
  `,
})
export class ChipsBindingModesComponent {
  readonly keywordsControl = new FormControl<readonly string[]>(['design-system'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly metadataForm = new FormGroup({
    categories: new FormControl<readonly string[]>(['docs'], { nonNullable: true }),
  });

  owners: readonly string[] = ['platform-team'];
  readonly regions = signal<readonly string[]>(['us-east', 'sa-east']);

  readonly signalModel = signal({ scopes: ['read:assets'] as readonly string[] });
  readonly signalForm = form(this.signalModel);
}
```

### 3. Separadores personalizados, límite, mensajes de error y marca temporal `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { COMMA, ENTER, SEMICOLON, SPACE } from '@angular/cdk/keycodes';
import { FormControl, Validators } from '@angular/forms';
import { CoInputChips } from '@co-company/angular/forms';
import type { ErrorMessages } from '@co-company/angular';

@Component({
  selector: 'app-alert-recipients',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoInputChips],
  template: `
    <co-input-chips
      label="Alias de guardia"
      placeHolder="Escribe un alias y pulsa Enter, coma, punto y coma o espacio"
      hint="Máximo 4 alias únicos."
      [control]="aliasesControl"
      [maxItems]="4"
      [allowDuplicates]="false"
      [separatorKeys]="separatorKeys"
      [errorMessages]="customErrors"
      (valueChange)="onAliasesChanged($event)"
    />
    <p>Última actualización: {{ lastUpdated() }}</p>
  `,
})
export class AlertRecipientsComponent {
  readonly separatorKeys = [ENTER, COMMA, SEMICOLON, SPACE] as const;

  readonly aliasesControl = new FormControl<readonly string[]>(['sre-primary'], {
    nonNullable: true,
    validators: [Validators.required],
  });

  readonly customErrors: ErrorMessages = {
    required: 'Agrega al menos un alias de guardia.',
  };

  readonly lastUpdated = signal<string>('Nunca');

  onAliasesChanged(_next: readonly string[]): void {
    // Usa TC39 Temporal en lugar de Date heredado
    this.lastUpdated.set(Temporal.Now.instant().toString());
  }
}
```

### 4. Tematización `[color]` en modo claro y oscuro

```html
<!-- Hereda el acento global del tema -->
<co-input-chips label="Acento por defecto" [(value)]="defaultTags" />

<!-- Color de marca por instancia (calcula automáticamente hover/subtle/contrast M3) -->
<co-input-chips label="Morado de marca" color="#7C3AED" [(value)]="brandTags" />

<!-- OKLCH funciona de forma consistente en temas claros y oscuros -->
<co-input-chips label="Esmeralda OKLCH" color="oklch(0.62 0.16 155)" [(value)]="envTags" />
```

### 5. Notas sobre SSR y zoneless

- `CoInputChips` emplea `ChangeDetectionStrategy.OnPush` y se suscribe a `AbstractControl.events` mediante señales (`controlEventTick`), garantizando actualizaciones inmediatas ante `setValue`, `reset`, `disable` y cambios de validación en aplicaciones zoneless.
- `CoColorDirective` utiliza `applyColorVarsToElement()`, que realiza un no-op seguro durante SSR cuando no hay acceso a estilos DOM y valida el color mediante `isValidCssColor()` para evitar inyecciones CSS inseguras.
- Ten en cuenta que si `allowDuplicates="true"`, al eliminar un chip se eliminan **todas** las ocurrencias con exactamente ese mismo texto.
