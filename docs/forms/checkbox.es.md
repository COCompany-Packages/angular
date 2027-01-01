> **Idioma:** [English](./checkbox.md) | **Español** · [README del paquete](../../README.es.md)

# `CoCheckbox` (`co-checkbox`)

```ts
import { CoCheckbox } from '@co-company/angular/forms';
```

## Descripción general

`CoCheckbox` es una casilla de verificación booleana individual, *standalone* y con estrategia `OnPush`, construida sobre `MatCheckbox` de Angular Material y que extiende `CoBooleanControlBase`. Implementa tanto `ControlValueAccessor` como `FormCheckboxControl` de Angular Signal Forms (`[(checked)]` / `(checkedChange)`), soporta los 5 modos de enlace de formularios de Angular 22+, se integra con `Validators.required` y `Validators.requiredTrue` y admite tematización por instancia con `[color]`.

### Cuándo usarlo

- Aceptación de términos de servicio, consentimiento de privacidad o banderas binarias de activación.
- Controles booleanos individuales que necesiten mensajes de error en línea y soporte unificado de `ControlValueAccessor` y Signal Forms.
- Para seleccionar múltiples opciones de una lista o cuadrícula de tarjetas, usa `CoCheckboxGroup`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-checkbox` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoBooleanControlBase` (implementa `ControlValueAccessor`, `FormCheckboxControl`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatCheckboxModule`, `MatFormFieldModule` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoCheckbox` | `class` | Casilla booleana *standalone* que extiende `CoBooleanControlBase`. |

### Inputs y outputs propios del componente

`CoCheckbox` no declara `input()`, `model()` ni `output()` propios adicionales a los heredados de `CoBooleanControlBase` y `CoColorDirective`.

### Inputs, modelo y outputs heredados (`CoBooleanControlBase` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida de la casilla (tiene prioridad sobre `name` cuando `[formField]` enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<boolean \| null> \| FormControl<boolean> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="miControl"`). |
| `checked` | `model()` | `boolean` | `false` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormCheckboxControl` (`[(checked)]`, `[checked]` y `(checkedChange)`). |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita la casilla (combinado con CVA `setDisabledState`, `AbstractControl.disabled` y Signal Forms). |
| `readonly` | `input()` | `boolean` | `false` | Impide que `commitUserChecked()` cambie el valor (combinado con `readonly` de Signal Forms). Nota: `<mat-checkbox>` solo enlaza `[disabled]="isDisabled()"`. |
| `required` | `input()` | `boolean` | `false` | Marca la casilla como obligatoria (combinado con `Validators.required`, `Validators.requiredTrue` y Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca la casilla como tocada para mostrar errores de validación. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) aplicado como tokens locales `--co-*` y `--mat-checkbox-*`. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco o interactuar. |

### Señales públicas y métodos (heredados de `CoBooleanControlBase`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentChecked` | `Signal` | `Signal<boolean>` | Estado booleano canónico sincronizado en los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado efectivo deshabilitado. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado efectivo de solo lectura. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado efectivo obligatorio (detecta `Validators.required` y `Validators.requiredTrue`). |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado efectivo tocado. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `checkedChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: boolean) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios soportados (los 5)

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-checkbox [control]="agreeControl" (checkedChange)="onAgree($event)" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-checkbox formControlName="agree" />` o `<co-checkbox [formControl]="agreeControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-checkbox [(ngModel)]="agree" name="agree" />` |
| 4 | Independiente `[(checked)]` / `(checkedChange)` | `<co-checkbox [(checked)]="agree" />` o `<co-checkbox [checked]="agree()" (checkedChange)="agree.set($event)" />` |
| 5 | Signal Forms (`[formField]`) | `<co-checkbox [formField]="signupForm.accepted" />` (`FormCheckboxControl`) |

`checkedChange` se emite únicamente ante interacciones del usuario (nunca en `setValue`, `reset` ni `writeValue` programáticos).

**Error lanzado en modo desarrollo:** Combinar modos incompatibles en el mismo elemento lanza:

```text
CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

### Tokens de inyección y funciones proveedoras

`CoBooleanControlBase` inyecta opcionalmente `CO_FORM_ERROR_MESSAGES` (tipo `ErrorMessages`, configurado mediante `provideCoAngular({ formErrorMessages })`). Orden de resolución:
`CO_DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` global → `[errorMessages]` de la instancia.

### Propiedades personalizadas CSS

| Token | Valor de respaldo / origen | Propósito |
| --- | --- | --- |
| `--co-space-1` | `0.25rem` | Separación vertical entre `<mat-checkbox>` y `<mat-error>`. |
| `--mat-checkbox-selected-icon-color` | aplicado por `[color]` | Color de relleno cuando está marcada. |
| `--mat-checkbox-selected-hover-icon-color` / `-focus-` | aplicado por `[color]` | Estados interactivos de la casilla marcada. |
| `--mat-checkbox-selected-checkmark-color` | aplicado por `[color]` | Color del check con contraste automático (`#1d1d1b` o `#f6f6f6`). |
| `--mat-checkbox-selected-focus-state-layer-color` / `-hover-` / `-pressed-` | aplicado por `[color]` | Colores de la capa de estado / ripple. |

---

## Ejemplos

### 1. Inicio rápido — `[(checked)]` independiente y consentimiento obligatorio

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoCheckbox } from '@co-company/angular/forms';

@Component({
  selector: 'app-terms-consent',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoCheckbox],
  template: `
    <co-checkbox
      label="Acepto los Términos de Servicio y la Política de Privacidad"
      [required]="true"
      [errorMessages]="{ required: 'Debes aceptar los términos para continuar.' }"
      [(checked)]="accepted"
      (checkedChange)="onConsentChange($event)"
    />
  `,
})
export class TermsConsentComponent {
  readonly accepted = signal<boolean>(false);

  onConsentChange(isAccepted: boolean): void {
    if (isAccepted) {
      const acceptedAt = Temporal.Now.instant().toString();
      console.info('Consentimiento registrado en', acceptedAt);
    }
  }
}
```

### 2. Los 5 modos de enlace en una sola plantilla

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoCheckbox } from '@co-company/angular/forms';

@Component({
  selector: 'app-checkbox-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoCheckbox],
  template: `
    <!-- 1. [control] directo -->
    <co-checkbox
      label="Aceptar SLA ([control])"
      [control]="slaControl"
      (checkedChange)="events.push($event)"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="onboardingForm">
      <co-checkbox label="Suscribirse al changelog (formControlName)" formControlName="changelog" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-checkbox label="Recordar dispositivo ([(ngModel)])" name="remember" [(ngModel)]="remember" />

    <!-- 4. Independiente [(checked)] -->
    <co-checkbox label="Enviar webhook de prueba ([(checked)])" [(checked)]="sendTest" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-checkbox label="Confirmar eliminación ([formField])" [formField]="sf.confirmed" />
  `,
})
export class CheckboxModesComponent {
  readonly events: boolean[] = [];

  readonly slaControl = new FormControl<boolean>(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });

  readonly onboardingForm = new FormGroup({
    changelog: new FormControl<boolean>(true, { nonNullable: true }),
  });

  remember = true;
  readonly sendTest = signal<boolean>(false);

  readonly sfModel = signal({ confirmed: false });
  readonly sf = form(this.sfModel);
}
```

### 3. Tematización `[color]` en temas claro y oscuro

```html
<!-- Acento global del tema -->
<co-checkbox label="Incluir source maps" [(checked)]="sourceMaps" />

<!-- Color de marca por instancia -->
<co-checkbox label="Habilitar indexación IA" color="#7C3AED" [(checked)]="aiIndex" />

<!-- Un color claro selecciona automáticamente check oscuro (#1d1d1b) -->
<co-checkbox label="Resaltar advertencias" color="#FACC15" [(checked)]="highlightWarnings" />
```

### 4. Notas sobre SSR y zoneless

- `CoCheckbox` utiliza `ChangeDetectionStrategy.OnPush` y señales reactivas de `CoBooleanControlBase`, asegurando sincronización inmediata ante `setValue`, `reset` y `disable` en aplicaciones zoneless.
- `CoColorDirective` realiza un no-op seguro durante SSR.
