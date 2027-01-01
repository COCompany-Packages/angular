> **Idioma:** [English](./textarea.md) | **Español** · [README del paquete](../../README.es.md)

# `CoTextarea` (`co-textarea`)

```ts
import { CoTextarea } from '@co-company/angular/forms';
```

## Descripción general

`CoTextarea` es un campo de texto multilínea standalone, `OnPush` y basado en Signals que envuelve `mat-form-field` (`appearance="outline"`) de Angular Material y `cdkTextareaAutosize` de Angular CDK. Extiende `CoFormControlBase<string | null>`, por lo que soporta los 5 modos de enlace de formularios de Angular (incluido Signal Forms `[formField]`), autoajuste de altura entre `rows` y `maxRows`, contador automático de caracteres al definir `maxLength`, reactividad zoneless y tematizado por instancia con `[color]` mediante `CoColorDirective`.

### Cuándo usarlo

- Descripciones, notas, resúmenes de versiones, tickets de soporte o textos extensos de varias líneas.
- Formularios que requieran expansión automática (`autoResize`) y contador `currentLength / maxLength`.
- Para texto de una sola línea, correos, contraseñas o números, usa `CoInput`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-textarea` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Clase base | `CoFormControlBase<string \| null>` (`ControlValueAccessor`, `FormValueControl<string \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `TextFieldModule`, `MatFormFieldModule`, `MatInputModule` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `CoTextarea` | `class` | Área de texto multilínea compatible con los 5 modos de enlace, autoajuste CDK, contador de caracteres y tematizado `[color]`. |

### Inputs del componente

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `placeHolder` | `input()` | `string` | `''` | Texto placeholder pasado al `<textarea matInput>` nativo. |
| `rows` | `input()` | `number` | `3` | Número inicial de filas y valor de `cdkAutosizeMinRows`. |
| `maxRows` | `input()` | `number` | `8` | Número máximo de filas al expandirse (`cdkAutosizeMaxRows`). |
| `autoResize` | `input()` | `boolean` | `true` | Activa o desactiva `cdkTextareaAutosize`. |
| `maxLength` | `input()` | `number \| null \| undefined` | `null` | Atributo nativo `maxlength`. Cuando no es nulo/indefinido, muestra `<mat-hint align="end">{{ currentLength() }} / {{ maxLength() }}</mat-hint>`. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda renderizado dentro de `<mat-hint>`. |

### Inputs y Models heredados (`CoFormControlBase<T>` y `CoColorDirective`)

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza `name`). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible hacia atrás o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<string \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `string \| null` | `null` | Enlace bidireccional standalone (`[(value)]`) y modelo `FormValueControl` de Signal Forms. Emite `valueChange` únicamente ante escritura del usuario. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el campo (sincronizado con `[control]`, `NgControl` y `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Establece `readonly` nativo y bloquea `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio (también inferido de `Validators.required` o estado de Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Bandera externa de invalidez combinada con el control/Signal Forms. |
| `touched` | `input()` | `boolean` | `false` | Bandera externa de campo tocado combinada con blur, control y Signal Forms. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo explícito de errores de Signal Forms (si está vacío, lee los errores de `FORM_FIELD`). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes de validación fusionadas sobre `CO_FORM_ERROR_MESSAGES` y `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS validado (`hex`, `rgb`, `hsl`, `oklch`) aplicado como propiedades `--co-*` y tokens M3 locales en el host. |

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `valueChange` | `string \| null` | Emitido por `value` `model()` estrictamente al escribir el usuario (deduplicado). |
| `touch` | `void` | Salida heredada `FormUiControl.touch` emitida en `blur`. |

### Propiedades y métodos públicos

Señales de solo lectura heredadas de `CoFormControlBase<string | null>`:
- `currentValue: Signal<string | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Métodos públicos de `ControlValueAccessor`:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: string | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Errores lanzados

En modo desarrollo (`ngDevMode`), combinar más de un modo de enlace en el mismo `<co-textarea>` lanza:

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
| `--mat-form-field-outlined-focus-outline-color` | Gestionado por `CoColorDirective` | Color del borde al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-focus-label-text-color` | Gestionado por `CoColorDirective` | Color de la etiqueta flotante al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-caret-color` | Gestionado por `CoColorDirective` | Color del cursor de texto cuando `[color]` está definido. |
| `--co-accent` | `#1652cc` | Token base de acento actualizado por `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Color de error (no se sobrescribe con `[color]`). |

---

## Modos de enlace soportados (los 5)

| # | Modo | Sintaxis en plantilla | Notas |
| --- | --- | --- | --- |
| 1 | Control directo | `<co-textarea [control]="notesCtrl" />` | Se suscribe a `ctrl.events` para actualizaciones zoneless. |
| 2 | Reactive Forms | `<co-textarea formControlName="notes" />` o `<co-textarea [formControl]="notesCtrl" />` | Usa `ControlValueAccessor` con registro automático de `NgControl`. |
| 3 | Template-driven | `<co-textarea [(ngModel)]="notesModel" name="notes" />` | Usa `ControlValueAccessor` con `FormsModule`. |
| 4 | Signal standalone | `<co-textarea [(value)]="notesText" />` | Enlace bidireccional con `model()`; emite `valueChange` solo por acción del usuario. |
| 5 | Signal Forms | `<co-textarea [formField]="ticketForm.summary" />` | Implementa `FormValueControl<string \| null>`; sincroniza `disabled`, `readonly`, `required`, `touched`, `invalid` y `errors`. |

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
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-textarea-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Enlace directo [control] -->
    <co-textarea
      label="Notas de versión"
      [control]="directNotes"
      placeHolder="Resume los cambios…"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="incidentForm">
      <co-textarea label="Causa raíz" formControlName="rootCause" />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-textarea
      label="Nota editorial"
      name="memo"
      [(ngModel)]="memoModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-textarea
      label="Biografía breve"
      [(value)]="bioText"
      [maxLength]="240"
      hint="Visible en tu perfil público"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-textarea label="Contexto de escalamiento" [formField]="ticketForm.context" />
  `,
})
export class TextareaBindingModesComponent {
  readonly directNotes = new FormControl<string | null>('', Validators.required);

  readonly incidentForm = new FormGroup({
    rootCause: new FormControl<string | null>('', Validators.required),
  });

  memoModel: string | null = 'Publicar tras aprobación de QA.';
  readonly bioText = signal<string | null>('Líder de ingeniería de plataforma.');

  private readonly ticketModel = signal({ context: '' });
  readonly ticketForm = form(this.ticketModel, (path) => {
    required(path.context, { message: 'Agrega el contexto del escalamiento.' });
  });
}
```

### 2. Altura fija vs. autoajuste con contador y validación

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-changelog-editor',
  standalone: true,
  imports: [CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- Se expande suavemente entre 3 y 10 filas con contador -->
    <co-textarea
      label="Entrada de cambios"
      [control]="changelogCtrl"
      [rows]="3"
      [maxRows]="10"
      [maxLength]="500"
      hint="Soporta Markdown"
      [errorMessages]="{
        required: 'Ingresa un resumen de la versión.',
        minlength: (e) => 'Escribe al menos ' + e['requiredLength'] + ' caracteres.'
      }"
    />

    <!-- Área de texto con altura fija (autoResize desactivado) -->
    <co-textarea
      label="Instantánea de archivo"
      [autoResize]="false"
      [rows]="6"
      [readonly]="true"
      [value]="snapshotText()"
    />
  `,
})
export class ChangelogEditorComponent {
  readonly changelogCtrl = new FormControl<string | null>('', [
    Validators.required,
    Validators.minLength(20),
    Validators.maxLength(500),
  ]);

  readonly snapshotText = signal<string | null>(
    `Instantánea capturada el ${Temporal.Now.plainDateTimeISO().toString()}`,
  );
}
```

### 3. Tematizado claro/oscuro y `[color]` personalizado

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoTextarea } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-textarea',
  standalone: true,
  imports: [CoTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-textarea
      label="Guion de emisión"
      color="#d97706"
      [(value)]="cueScript"
      [maxLength]="300"
      hint="Borde de foco ámbar en tema claro y oscuro"
    />

    <co-textarea
      label="Comentario de revisión"
      color="#0f766e"
      [(value)]="reviewerComment"
      placeHolder="Agrega notas de aprobación…"
    />
  `,
})
export class ThemedTextareaComponent {
  readonly cueScript = signal<string | null>('Preparar gráfico inferior en 00:15.');
  readonly reviewerComment = signal<string | null>('');
}
```

---

## Notas de SSR, Zoneless y accesibilidad

- **Compatibilidad zoneless:** Usa `ChangeDetectionStrategy.OnPush`, Signals y `effect()` para invocar `matInputRef()?.updateErrorState()`, manteniendo los estados de validación sincronizados sin Zone.js.
- **Seguridad SSR:** Renderiza un `<textarea>` limpio durante SSR; `cdkTextareaAutosize` calcula la altura al hidratarse en el cliente.
- **Precisión del contador:** `currentLength()` deriva directamente de `displayValue().length` (mapeando `null` a `''`), actualizándose en cada pulsación o reinicio programático.
- **Precedencia de errores:** Resuelve primero errores de Reactive/Template-driven Forms, luego errores de Signal Forms y finalmente obligatoriedad standalone cuando `isRequired() && isTouched()` y el valor está vacío.
