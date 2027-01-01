> **Idioma:** [English](./input.md) | **Español** · [README del paquete](../../README.es.md)

# `CoInput` (`co-input`)

```ts
import { CoInput } from '@co-company/angular/forms';
```

## Descripción general

`CoInput` es un campo de texto y número standalone, `OnPush` y basado en Signals que envuelve `mat-form-field` (`appearance="outline"`) de Angular Material. Extiende `CoFormControlBase<string | number | null>`, por lo que soporta los 5 modos de enlace de formularios de Angular (incluido Signal Forms `[formField]`), reactividad zoneless, botón para mostrar/ocultar contraseñas, desactivación automática de corrector ortográfico para `email`/`url`/`password`, conversión numérica y tematizado por instancia con `[color]` mediante `CoColorDirective`.

### Cuándo usarlo

- Cualquier campo de una línea (`text`, `email`, `password`, `number`, `tel`, `url`) en Reactive Forms, formularios basados en plantillas, estado standalone con Signals o Signal Forms.
- Cuando necesites resolución integrada de errores (`CO_DEFAULT_FORM_ERROR_MESSAGES` → `CO_FORM_ERROR_MESSAGES` → `[errorMessages]`) y estilo consistente de Angular Material.
- Para barras de búsqueda con debounce y atajos de teclado, usa `CoSearchInput` de `@co-company/angular/components/ui`. Para texto multilínea, usa `CoTextarea`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-input` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<string \| number \| null>` (`ControlValueAccessor`, `FormValueControl<string \| number \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatFormFieldModule`, `MatInputModule`, `MatButtonModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `CoInput` | `class` | Control de entrada de una línea compatible con los 5 modos de enlace de Angular, alternancia de contraseña, conversión numérica y tematizado `[color]`. |

*(Tipos raíz referenciados de `@co-company/angular`: `HTMLInputTypeAttributeText = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url'`, `ErrorMessages = Record<string, string | ErrorMessagesFunction>`.)*

### Inputs del componente

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `fieldName` | `input()` | `string` | `''` | Enlazado al atributo `name` nativo (`null` cuando está vacío). |
| `placeHolder` | `input()` | `string` | `''` | Texto placeholder pasado al `<input matInput>` nativo. |
| `type` | `input()` | `HTMLInputTypeAttributeText` | `'text'` | Tipo del input (`'text'`, `'email'`, `'password'`, `'number'`, `'tel'`, `'url'`). Si es `'password'`, muestra botón de visibilidad (`visibility` / `visibility_off`). Si es `'number'`, convierte con `Number(...)` y emite `null` para `''` o `NaN`. Para `'email'`, `'url'` y `'password'`, establece `spellcheck="false"`. |
| `autocomplete` | `input()` | `string` | `'off'` | Valor del atributo nativo `autocomplete`. |
| `enterkeyhint` | `input()` | `string` | `''` | Atributo nativo opcional `enterkeyhint` (`null` cuando está vacío). |
| `hint` | `input()` | `string` | `''` | Texto de ayuda renderizado dentro de `<mat-hint>`. |
| `submitOnEnter` | `input()` | `boolean` | `true` | Si es `false`, ejecuta `event.preventDefault()` en `keydown.enter`. |
| `min` | `input()` | `string \| number \| null \| undefined` | `null` | Atributo nativo `[min]`. Cuando es `number` y se enlaza `[control]`, agrega automáticamente `Validators.min(min)` mediante `addValidators()` y lo limpia al destruir/cambiar. |
| `max` | `input()` | `string \| number \| null \| undefined` | `null` | Atributo nativo `[max]`. Cuando es `number` y se enlaza `[control]`, agrega automáticamente `Validators.max(max)` mediante `addValidators()` y lo limpia al destruir/cambiar. |
| `maxLength` | `input()` | `number \| null \| undefined` | `null` | Enlazado al atributo nativo `maxlength`. |

### Inputs y Models heredados (`CoFormControlBase<T>` y `CoColorDirective`)

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza `name`). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible hacia atrás o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<string \| number \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `string \| number \| null` | `null` | Enlace bidireccional standalone (`[(value)]`) y modelo `FormValueControl` de Signal Forms. Emite `valueChange` únicamente ante interacción del usuario. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el campo (también sincronizado desde `NgControl`, `[control]` o `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Aplica `readonly` nativo y bloquea `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio (también inferido de `Validators.required` o estado de Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Bandera externa de invalidez (combinada con el control o Signal Forms). |
| `touched` | `input()` | `boolean` | `false` | Bandera externa de campo tocado (combinada con blur, control o Signal Forms). |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo explícito de errores de Signal Forms (si está vacío, lee los errores de `FORM_FIELD`). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes de error fusionadas sobre `CO_FORM_ERROR_MESSAGES` y `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS validado (`hex`, `rgb`, `hsl`, `oklch`) aplicado como propiedades `--co-*` y tokens M3 locales en el host. |

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `valueChange` | `string \| number \| null` | Emitido por `value` `model()` estrictamente en ediciones del usuario (deduplicado). |
| `touch` | `void` | Salida heredada `FormUiControl.touch` emitida al perder el foco (`blur`). |

### Propiedades y métodos públicos

Señales de solo lectura heredadas de `CoFormControlBase<string | number | null>`:
- `currentValue: Signal<string | number | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Métodos públicos de `ControlValueAccessor`:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: string | number | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Errores lanzados

En modo desarrollo (`ngDevMode`), combinar más de un modo de enlace en el mismo `<co-input>` lanza:

```text
Error: CoFormControl conflict: Cannot combine <modeA> and <modeB> on the same component. Use a single form binding mode.
```

donde los modos son `'[control]'`, `'formControlName/[formControl]/[(ngModel)]'` y `'[formField]'`.

### Tokens DI y funciones proveedoras

| Token | Origen | Propósito |
| --- | --- | --- |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Mapa global opcional de `ErrorMessages` fusionado entre los mensajes por defecto y `[errorMessages]`. |
| `NgControl` | `@angular/forms` | Control autoinyectado opcional (`FormControlName`, `FormControlDirective` o `NgModel`). |
| `FORM_FIELD` | `@angular/forms/signals` | Token opcional de enlace de Signal Forms. |

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-text-secondary` | `#4a4a46` | Color en reposo del botón de visibilidad de contraseña (`.co-password-toggle`). |
| `--co-accent` | `#1652cc` | Color enfocado del botón de contraseña y acento base gestionado por `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Color en estado inválido (se preserva aunque se defina `[color]`). |
| `--mat-sys-on-error-container` | `var(--co-status-error, #c91d26)` | Color hover del botón de contraseña cuando el campo es inválido. |
| `--mat-form-field-outlined-focus-outline-color` | Gestionado por `CoColorDirective` | Color del borde al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-focus-label-text-color` | Gestionado por `CoColorDirective` | Color de la etiqueta flotante al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-caret-color` | Gestionado por `CoColorDirective` | Color del cursor de texto cuando `[color]` está definido. |

---

## Modos de enlace soportados (los 5)

| # | Modo | Sintaxis en plantilla | Notas |
| --- | --- | --- | --- |
| 1 | Control directo | `<co-input [control]="emailCtrl" />` | Se suscribe a `ctrl.events`; agrega `Validators.min` / `Validators.max` automáticamente si `min`/`max` son números. |
| 2 | Reactive Forms | `<co-input formControlName="email" />` o `<co-input [formControl]="emailCtrl" />` | Usa `ControlValueAccessor` con registro automático de `NgControl`. |
| 3 | Template-driven | `<co-input [(ngModel)]="userEmail" name="email" />` | Usa `ControlValueAccessor` con `FormsModule`. |
| 4 | Signal standalone | `<co-input [(value)]="userEmail" />` | Enlace bidireccional con `model()`; emite `valueChange` solo por acción del usuario. |
| 5 | Signal Forms | `<co-input [formField]="loginForm.email" />` | Implementa `FormValueControl<string \| number \| null>`; sincroniza `disabled`, `readonly`, `required`, `touched`, `invalid` y `errors`. |

---

## Ejemplos

### 1. Inicio rápido — Los 5 modos de enlace

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-input-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Enlace directo [control] -->
    <co-input
      label="Control directo"
      type="email"
      [control]="directEmail"
      placeHolder="ops@co-company.example"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="profileForm">
      <co-input label="Nombre completo" formControlName="fullName" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-input
      label="Departamento"
      name="department"
      [(ngModel)]="departmentModel"
      [required]="true"
    />

    <!-- 4. Standalone [(value)] -->
    <co-input
      label="Slug del espacio"
      [(value)]="workspaceSlug"
      hint="Minúsculas y guiones"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-input label="Endpoint API" type="url" [formField]="endpointForm.url" />
  `,
})
export class InputBindingModesComponent {
  readonly directEmail = new FormControl<string | null>('', [Validators.required, Validators.email]);

  readonly profileForm = new FormGroup({
    fullName: new FormControl<string | null>('', Validators.required),
  });

  departmentModel: string | null = 'Plataforma';
  readonly workspaceSlug = signal<string | null>('co-media');

  private readonly endpointModel = signal({ url: 'https://api.co-company.example' });
  readonly endpointForm = form(this.endpointModel, (path) => {
    required(path.url, { message: 'La URL del endpoint es obligatoria.' });
  });
}
```

### 2. Alternancia de contraseña, límites numéricos y mensajes personalizados

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-stream-credentials',
  standalone: true,
  imports: [CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-input
      label="Clave de transmisión"
      type="password"
      autocomplete="new-password"
      [control]="streamKeyControl"
      [submitOnEnter]="false"
      [errorMessages]="{
        required: 'Se requiere una clave antes de emitir en vivo.',
        minlength: 'La clave debe tener al menos 12 caracteres.'
      }"
    />

    <co-input
      label="Bitrate (kbps)"
      type="number"
      [control]="bitrateControl"
      [min]="500"
      [max]="12000"
      hint="Rango permitido: 500–12,000 kbps"
    />

    <small>Configurado en {{ updatedAt().toString() }}</small>
  `,
})
export class StreamCredentialsComponent {
  readonly streamKeyControl = new FormControl<string | null>('', [
    Validators.required,
    Validators.minLength(12),
  ]);

  // CoInput adjunta Validators.min(500) y Validators.max(12000) automáticamente mediante [control].
  readonly bitrateControl = new FormControl<number | null>(4500);

  readonly updatedAt = signal<Temporal.Instant>(Temporal.Now.instant());
}
```

### 3. Tematizado claro/oscuro y `[color]` personalizado

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoInput } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-inputs',
  standalone: true,
  imports: [CoInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Acento de marca personalizado (borde de foco, etiqueta, cursor y botón de contraseña) -->
    <co-input
      label="ID de organización"
      color="#0f766e"
      [(value)]="tenantId"
      hint="Acento verde azulado en tema claro y oscuro"
    />

    <!-- El estado inválido conserva siempre --co-status-error aunque se defina [color] -->
    <co-input
      label="Frase de recuperación"
      type="password"
      color="#7c3aed"
      [required]="true"
      [touched]="true"
      [(value)]="passphrase"
    />
  `,
})
export class ThemedInputsComponent {
  readonly tenantId = signal<string | null>('co-latam-01');
  readonly passphrase = signal<string | null>('');
}
```

---

## Notas de SSR, Zoneless y accesibilidad

- **Reactividad zoneless:** Se suscribe a `ctrl.events` en `[control]` y `NgControl`, sincroniza el estado visual de error mediante `matInputRef()?.updateErrorState()` dentro de un `effect()` y emplea `ChangeDetectionStrategy.OnPush`.
- **Sin bucles de `valueChange`:** `CoFormControlBase` omite `valueChange` durante llamadas programáticas (`setValue()`, `reset()`, `writeValue()`) y deduplica valores idénticos con `Object.is`.
- **Accesibilidad:** El botón de visibilidad de contraseña expone `aria-label` dinámico (`'Show password'` / `'Hide password'`). El corrector ortográfico se desactiva automáticamente en `email`, `url` y `password`.
- **Seguridad SSR:** `CoColorDirective` actualiza variables CSS de forma segura sin acceder directamente a `window`.
