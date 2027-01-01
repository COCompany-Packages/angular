> **Idioma:** [English](./toggle.md) | **Español** · [README del paquete](../../README.es.md)

# `CoToggle` (`co-toggle`)

```ts
import { CoToggle } from '@co-company/angular/forms';
```

## Descripción general

`CoToggle` es un interruptor booleano (*slide toggle*), *standalone* y con estrategia `OnPush`, construido sobre `MatSlideToggle` de Angular Material y que extiende `CoBooleanControlBase`. Implementa tanto `ControlValueAccessor` como `FormCheckboxControl` de Angular Signal Forms (`[(checked)]` / `(checkedChange)`), soporta los 5 modos de enlace de formularios de Angular 22+, muestra errores de validación en línea y aplica tematización por instancia mediante `[color]` en pista, tirador, icono y capas de estado.

### Cuándo usarlo

- Configuraciones de encendido/apagado como notificaciones, preferencias de tema, *feature flags* o controles de transmisión.
- Formularios que requieran validación con `Validators.required` / `Validators.requiredTrue`, enlace bidireccional `[(checked)]` o Signal Forms `[formField]`.
- Barras de herramientas y tarjetas de preferencias que necesiten un `[color]` de marca sin alterar los interruptores vecinos.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-toggle` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoBooleanControlBase` (implementa `ControlValueAccessor`, `FormCheckboxControl`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatSlideToggleModule`, `MatFormFieldModule` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoToggle` | `class` | Interruptor booleano *standalone* que extiende `CoBooleanControlBase`. |

### Inputs y outputs propios del componente

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `labelPosition` | `input()` | `'before' \| 'after'` | `'after'` | Ubica la etiqueta antes o después de la pista del interruptor. |
| `toggleChange` | `output()` | `MatSlideToggleChange` | — | Se emite ante interacción del usuario después de `commitUserChecked(ev.checked)` y `markTouched()`. Expone `{ source, checked }`. |

### Inputs, modelo y outputs heredados (`CoBooleanControlBase` y `CoColorDirective`)

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida (tiene prioridad sobre `name` cuando Signal Forms enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<boolean \| null> \| FormControl<boolean> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="miControl"`). |
| `checked` | `model()` | `boolean` | `false` | Señal de modelo bidireccional para modo independiente y Signal Forms `FormCheckboxControl` (`[(checked)]`, `[checked]` y `(checkedChange)`). |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el interruptor (combinado con CVA `setDisabledState`, `AbstractControl.disabled` y Signal Forms). |
| `readonly` | `input()` | `boolean` | `false` | Impide que `commitUserChecked()` cambie el valor (combinado con `readonly` de Signal Forms). Nota: `<mat-slide-toggle>` solo enlaza `[disabled]="isDisabled()"`. |
| `required` | `input()` | `boolean` | `false` | Marca el control como obligatorio (combinado con `Validators.required`, `Validators.requiredTrue` y Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Fuerza el estado inválido (`isInvalid()`). |
| `touched` | `input()` | `boolean` | `false` | Marca el control como tocado para mostrar errores. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes combinadas sobre `CO_DEFAULT_FORM_ERROR_MESSAGES` y `CO_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS válido (`hex`, `rgb`, `rgba`, `hsl`, `hsla`, `oklch`) aplicado como tokens locales `--co-*` y `--mat-slide-toggle-*`. |
| `touch` | `output()` | `void` | — | Evento `FormUiControl.touch` de Signal Forms emitido al perder el foco o alternar. |

### Señales públicas y métodos (heredados de `CoBooleanControlBase`)

| Miembro | Tipo | Firma / Tipo de retorno | Descripción |
| --- | --- | --- | --- |
| `currentChecked` | `Signal` | `Signal<boolean>` | Estado booleano canónico sincronizado entre los 5 modos de enlace. |
| `isDisabled` | `Signal` | `Signal<boolean>` | Estado efectivo deshabilitado entre input, CVA, control reactivo y Signal Form. |
| `isReadonly` | `Signal` | `Signal<boolean>` | Estado efectivo de solo lectura entre input y Signal Form. |
| `isRequired` | `Signal` | `Signal<boolean>` | Estado efectivo obligatorio entre input, `Validators.required` / `Validators.requiredTrue` y Signal Form. |
| `isTouched` | `Signal` | `Signal<boolean>` | Estado efectivo tocado entre input, interacción/blur, control reactivo y Signal Form. |
| `errorMessage` | `Signal` | `Signal<string>` | Primer mensaje de error resuelto (`''` si no hay errores). |
| `isInvalid` | `Signal` | `Signal<boolean>` | Estado inválido efectivo. |
| `showError` | `Signal` | `Signal<boolean>` | `true` cuando `isTouched()` es verdadero y `errorMessage()` no está vacío. |
| `writeValue` | método | `writeValue(obj: unknown): void` | Escritura programática de `ControlValueAccessor` (no emite `checkedChange`). |
| `registerOnChange` | método | `registerOnChange(fn: (val: boolean) => void): void` | Registra el callback de cambio de `ControlValueAccessor`. |
| `registerOnTouched` | método | `registerOnTouched(fn: () => void): void` | Registra el callback *touched* de `ControlValueAccessor`. |
| `setDisabledState` | método | `setDisabledState(isDisabled: boolean): void` | Actualiza el estado deshabilitado de `ControlValueAccessor`. |

### Modos de enlace de formularios soportados (los 5)

`CoToggle` extiende `CoBooleanControlBase` (`FormCheckboxControl`) y soporta los 5 modos de enlace de Angular 22+:

| # | Modo | Sintaxis en plantilla |
| --- | --- | --- |
| 1 | Directo `[control]` | `<co-toggle [control]="notifyControl" (checkedChange)="onToggle($event)" />` |
| 2 | Reactive Forms (`formControlName` / `[formControl]`) | `<co-toggle formControlName="notify" />` o `<co-toggle [formControl]="notifyControl" />` |
| 3 | Template-driven Forms (`[(ngModel)]`) | `<co-toggle [(ngModel)]="notify" name="notify" />` |
| 4 | Independiente `[(checked)]` / `(checkedChange)` | `<co-toggle [(checked)]="notify" />` o `<co-toggle [checked]="notify()" (checkedChange)="notify.set($event)" />` |
| 5 | Signal Forms (`[formField]`) | `<co-toggle [formField]="settingsForm.notify" />` (`FormCheckboxControl`) |

`checkedChange` se emite únicamente ante interacciones del usuario (nunca en `setValue`, `reset` ni `writeValue` programáticos) y omite valores duplicados.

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
| `--co-space-1` | `0.25rem` | Separación vertical entre el interruptor y `<mat-error>`. |
| `--co-space-2` | `0.5rem` | Separación horizontal interna dentro de `.co-toggle`. |
| `--co-text-primary` | `#1d1d1b` | Color por defecto de la etiqueta. |
| `--mat-slide-toggle-selected-track-color` | aplicado por `[color]` | Fondo de la pista seleccionada. |
| `--mat-slide-toggle-selected-hover-track-color` / `-focus-` / `-pressed-` | aplicado por `[color]` | Estados interactivos de la pista seleccionada. |
| `--mat-slide-toggle-selected-handle-color` (y hover/focus/pressed) | aplicado por `[color]` | Color del tirador con contraste automático (`#1d1d1b` o `#f6f6f6`). |
| `--mat-slide-toggle-selected-icon-color` | aplicado por `[color]` | Color del icono dentro del tirador. |
| `--mat-slide-toggle-selected-hover-state-layer-color` / `-focus-` / `-pressed-` | aplicado por `[color]` | Colores de la capa de estado / ripple. |

---

## Ejemplos

### 1. Inicio rápido — `[(checked)]` independiente y `(checkedChange)`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoToggle } from '@co-company/angular/forms';

@Component({
  selector: 'app-notification-prefs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoToggle],
  template: `
    <co-toggle
      label="Activar alertas en vivo"
      labelPosition="before"
      [(checked)]="alertsEnabled"
      (checkedChange)="onAlertStateChanged($event)"
    />
    <p>Estado: {{ alertsEnabled() ? 'Activo' : 'Silenciado' }} ({{ updatedAt() }})</p>
  `,
})
export class NotificationPrefsComponent {
  readonly alertsEnabled = signal<boolean>(true);
  readonly updatedAt = signal<string>('inicial');

  onAlertStateChanged(_enabled: boolean): void {
    this.updatedAt.set(Temporal.Now.plainTimeISO().toString({ smallestUnit: 'second' }));
  }
}
```

### 2. Los 5 modos de enlace en una sola plantilla

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { CoToggle } from '@co-company/angular/forms';

@Component({
  selector: 'app-toggle-modes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoToggle],
  template: `
    <!-- 1. [control] directo -->
    <co-toggle
      label="Autoguardado ([control])"
      [control]="autoSaveControl"
      (checkedChange)="events.push($event)"
    />

    <!-- 2. Reactive Forms (formControlName) -->
    <form [formGroup]="prefsForm">
      <co-toggle label="Resumen por correo (formControlName)" formControlName="emailDigest" />
    </form>

    <!-- 3. Template-driven Forms ([(ngModel)]) -->
    <co-toggle label="Modo compacto ([(ngModel)])" name="compact" [(ngModel)]="compact" />

    <!-- 4. Independiente [(checked)] -->
    <co-toggle label="Efectos de sonido ([(checked)])" [(checked)]="soundEffects" />

    <!-- 5. Signal Forms ([formField]) -->
    <co-toggle label="Perfil público ([formField])" [formField]="sf.publicProfile" />
  `,
})
export class ToggleModesComponent {
  readonly events: boolean[] = [];

  readonly autoSaveControl = new FormControl<boolean>(false, {
    nonNullable: true,
    validators: [Validators.requiredTrue],
  });

  readonly prefsForm = new FormGroup({
    emailDigest: new FormControl<boolean>(true, { nonNullable: true }),
  });

  compact = false;
  readonly soundEffects = signal<boolean>(true);

  readonly sfModel = signal({ publicProfile: true });
  readonly sf = form(this.sfModel);
}
```

### 3. Usando `(toggleChange)` y tematización `[color]`

```html
<co-toggle
  label="Compuerta de despliegue a producción"
  color="#0F766E"
  [(checked)]="gateEnabled"
  (toggleChange)="onMaterialToggle($event)"
/>

<co-toggle
  label="Modo de mantenimiento"
  color="#C91D26"
  [required]="true"
  [errorMessages]="{ required: 'Confirma el modo de mantenimiento antes de continuar.' }"
  [(checked)]="maintenance"
/>
```

### 4. Notas sobre SSR y zoneless

- `CoToggle` usa `ChangeDetectionStrategy.OnPush` y señales reactivas de `CoBooleanControlBase` (`controlEventTick`) para que `setValue`, `reset` y `disable` se reflejen al instante sin Zone.js.
- `CoColorDirective` omite de forma segura la mutación de estilos cuando se ejecuta en el servidor.
