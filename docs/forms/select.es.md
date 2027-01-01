> **Idioma:** [English](./select.md) | **Español** · [README del paquete](../../README.es.md)

# `CoSelect<T>` (`co-select`)

```ts
import { CoSelect } from '@co-company/angular/forms';
import type { SelectOptionsData } from '@co-company/angular';
```

## Descripción general

`CoSelect<T = string | number>` es un selector desplegable genérico, standalone, `OnPush` y basado en Signals que envuelve `mat-form-field` (`appearance="outline"`) y `mat-select` de Angular Material. Extiende `CoFormControlBase<T | readonly T[] | null>`, por lo que soporta los 5 modos de enlace de formularios de Angular (incluido Signal Forms `[formField]`), selección simple y múltiple (`isMultiple`), comparación tolerante a string/número, propagación de `[color]` al overlay de CDK mediante `CoColorDirective` y sincronización zoneless de errores.

### Cuándo usarlo

- Listas de opciones cortas o medianas donde el usuario elige un valor (`T | null`) o varios (`readonly T[]`).
- Formularios que necesitan tipado fuerte (`string`, `number`, uniones literales o enums) mediante `CoSelect<T>`.
- Para listas extensas o búsquedas remotas/asíncronas con filtrado en vivo, descripciones o iconos, usa `CoAutocomplete<T>`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-select` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Parámetro genérico | `T = string \| number` |
| Clase base | `CoFormControlBase<T \| readonly T[] \| null>` (`ControlValueAccessor`, `FormValueControl<T \| readonly T[] \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatFormFieldModule`, `MatSelectModule` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `CoSelect<T = string \| number>` | `class` | Control select genérico simple/múltiple compatible con los 5 modos de enlace y propagación de `[color]` al overlay CDK. |

*(Interfaz raíz referenciada de `@co-company/angular`: `SelectOptionsData<T = string | number> = { readonly value: T; readonly label: string }`.)*

### Inputs del componente

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input.required()` | `readonly SelectOptionsData<T>[]` | *(requerido)* | Arreglo de `{ value: T; label: string }` renderizado como elementos `<mat-option>` (con `track opt.value`). |
| `isMultiple` | `input()` | `boolean` | `false` | Habilita selección múltiple (valor `readonly T[]`). |
| `hint` | `input()` | `string` | `''` | Texto de ayuda renderizado dentro de `<mat-hint>`. |

### Inputs y Models heredados (`CoFormControlBase<T>` y `CoColorDirective`)

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza `name`). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible hacia atrás o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<T \| readonly T[] \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `T \| readonly T[] \| null` | `null` | Enlace bidireccional standalone (`[(value)]`) y modelo `FormValueControl` de Signal Forms. Emite `valueChange` únicamente ante selecciones del usuario. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el selector (sincronizado con `[control]`, `NgControl` y `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Bloquea `commitUserValue()` cuando es `true`. |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio (también inferido de `Validators.required` o Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Bandera externa de invalidez combinada con el control/Signal Forms. |
| `touched` | `input()` | `boolean` | `false` | Bandera externa de campo tocado combinada con blur, control y Signal Forms. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo explícito de errores de Signal Forms (si está vacío, lee los errores de `FORM_FIELD`). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes de validación fusionadas sobre `CO_FORM_ERROR_MESSAGES` y `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS validado (`hex`, `rgb`, `hsl`, `oklch`) aplicado al host y propagado al panel overlay CDK de `MatSelect` al abrirse. |

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `selectionChange` | `MatSelectChange` | Emite el evento `MatSelectChange` de Angular Material justo después de ejecutar `commitUserValue()`. |
| `valueChange` | `T \| readonly T[] \| null` | Emitido por `value` `model()` estrictamente en selecciones del usuario (deduplicado). |
| `touch` | `void` | Salida heredada `FormUiControl.touch` emitida en `blur`. |

### Comportamiento de comparación de valores

`CoSelect` entrega una función `compareWith` a `mat-select`:

```ts
Object.is(a, b) ||
  (a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b))
```

Esto cubre identidad estricta así como equivalencias numéricas/string (por ejemplo, `42` coincide con `'42'`). Si usas objetos cuyo `String(obj)` devuelve `'[object Object]'`, prefiere claves primitivas o referencias estables.

### Propiedades y métodos públicos

Señales de solo lectura heredadas de `CoFormControlBase<T | readonly T[] | null>`:
- `currentValue: Signal<T | readonly T[] | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Métodos públicos de `ControlValueAccessor`:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: T | readonly T[] | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Errores lanzados

En modo desarrollo (`ngDevMode`), combinar más de un modo de enlace en el mismo `<co-select>` lanza:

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
| `--mat-form-field-focus-select-arrow-color` | Gestionado por `CoColorDirective` | Color de la flecha del select al enfocar cuando `[color]` está definido. |
| `--mat-select-focused-arrow-color` | Gestionado por `CoColorDirective` | Color de la flecha de `mat-select` enfocada cuando `[color]` está definido. |
| `--mat-option-selected-state-label-text-color` | Gestionado por `CoColorDirective` | Color de la opción seleccionada dentro del overlay CDK. |
| `--co-accent` | `#1652cc` | Token base de acento aplicado al host y al overlay por `CoColorDirective`. |
| `--co-status-error` | `#c91d26` | Color de error (se preserva aunque se defina `[color]`). |

---

## Modos de enlace soportados (los 5)

| # | Modo | Sintaxis en plantilla | Notas |
| --- | --- | --- | --- |
| 1 | Control directo | `<co-select [control]="roleCtrl" [options]="roles" />` | Se suscribe a `ctrl.events` para reactividad zoneless. |
| 2 | Reactive Forms | `<co-select formControlName="role" [options]="roles" />` o `<co-select [formControl]="roleCtrl" [options]="roles" />` | Usa `ControlValueAccessor` con registro automático de `NgControl`. |
| 3 | Template-driven | `<co-select [(ngModel)]="roleModel" name="role" [options]="roles" />` | Usa `ControlValueAccessor` con `FormsModule`. |
| 4 | Signal standalone | `<co-select [(value)]="selectedRole" [options]="roles" />` | Enlace bidireccional con `model()`; emite `valueChange` solo ante selección del usuario. |
| 5 | Signal Forms | `<co-select [formField]="memberForm.role" [options]="roles" />` | Implementa `FormValueControl<T \| readonly T[] \| null>`; sincroniza estado y errores. |

---

## Ejemplos

### 1. Inicio rápido — Los 5 modos de enlace con tipado genérico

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
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

type RegionCode = 'us-east' | 'eu-west' | 'sa-east';

@Component({
  selector: 'app-select-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Enlace directo [control] -->
    <co-select
      label="Región principal"
      [options]="regions"
      [control]="directRegion"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="deploymentForm">
      <co-select
        label="Región de respaldo"
        [options]="regions"
        formControlName="failoverRegion"
      />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-select
      label="Región de analítica"
      name="analyticsRegion"
      [options]="regions"
      [(ngModel)]="analyticsRegionModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-select
      label="Región de ingesta"
      [options]="regions"
      [(value)]="ingestRegion"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-select
      label="Región de archivo"
      [options]="regions"
      [formField]="storageForm.archiveRegion"
    />
  `,
})
export class SelectBindingModesComponent {
  readonly regions: readonly SelectOptionsData<RegionCode>[] = [
    { value: 'us-east', label: 'EE. UU. Este (Virginia)' },
    { value: 'eu-west', label: 'Europa Oeste (Irlanda)' },
    { value: 'sa-east', label: 'Sudamérica Este (São Paulo)' },
  ];

  readonly directRegion = new FormControl<RegionCode | null>('us-east', Validators.required);

  readonly deploymentForm = new FormGroup({
    failoverRegion: new FormControl<RegionCode | null>('eu-west', Validators.required),
  });

  analyticsRegionModel: RegionCode | null = 'sa-east';
  readonly ingestRegion = signal<RegionCode | readonly RegionCode[] | null>('us-east');

  private readonly storageModel = signal<{ archiveRegion: RegionCode | null }>({
    archiveRegion: null,
  });
  readonly storageForm = form(this.storageModel, (path) => {
    required(path.archiveRegion, { message: 'Selecciona una región de archivo.' });
  });
}
```

### 2. Selección múltiple con genérico numérico y `selectionChange`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type MatSelectChange } from '@angular/material/select';
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

@Component({
  selector: 'app-bitrate-selector',
  standalone: true,
  imports: [CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-select
      label="Escalera de bitrate adaptativo"
      [options]="ladderOptions"
      [isMultiple]="true"
      [(value)]="selectedBitrates"
      [required]="true"
      hint="Selecciona uno o más perfiles de salida"
      (selectionChange)="onLadderChange($event)"
    />
    <p>Último cambio: {{ lastChangedAt().toString() }}</p>
  `,
})
export class BitrateSelectorComponent {
  readonly ladderOptions: readonly SelectOptionsData<number>[] = [
    { value: 720, label: '720p (2.5 Mbps)' },
    { value: 1080, label: '1080p (5.0 Mbps)' },
    { value: 2160, label: '4K (14.0 Mbps)' },
  ];

  readonly selectedBitrates = signal<number | readonly number[] | null>([720, 1080]);
  readonly lastChangedAt = signal<Temporal.Instant>(Temporal.Now.instant());

  onLadderChange(event: MatSelectChange): void {
    console.info('Perfiles seleccionados:', event.value);
    this.lastChangedAt.set(Temporal.Now.instant());
  }
}
```

### 3. Tematizado claro/oscuro y propagación de `[color]` al overlay

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { SelectOptionsData } from '@co-company/angular';
import { CoSelect } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-select',
  standalone: true,
  imports: [CoSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- [color] estiliza tanto el borde/flecha como las opciones del desplegable CDK -->
    <co-select
      label="Nivel de prioridad"
      color="#7c3aed"
      [options]="tiers"
      [(value)]="tier"
      hint="El acento púrpura se propaga al overlay desplegable"
    />
  `,
})
export class ThemedSelectComponent {
  readonly tiers: readonly SelectOptionsData<string>[] = [
    { value: 'standard', label: 'Estándar' },
    { value: 'priority', label: 'Prioritario' },
    { value: 'critical', label: 'Crítico (SLA 15 min)' },
  ];

  readonly tier = signal<string | readonly string[] | null>('priority');
}
```

---

## Notas de SSR, Zoneless y accesibilidad

- **Propagación de color en SSR:** `syncOverlayColor()` retorna inmediatamente cuando `isPlatformBrowser` es `false`, evitando consultas al DOM en el servidor. En el navegador aplica las variables de `CoColorDirective` de inmediato y nuevamente en `requestAnimationFrame`.
- **Compatibilidad zoneless:** Emplea `ChangeDetectionStrategy.OnPush`, Signals y llamadas a `matSelectRef()?.updateErrorState()` dentro de `effect()`.
- **Clase de overlay única:** Cada instancia genera una clase `co-color-overlay-<n>` única para que múltiples selectores con distintos `[color]` en la misma vista no interfieran entre sí.
- **Teclado y lectores de pantalla:** Delega navegación por teclado, búsqueda por escritura, gestión de foco y atributos ARIA directamente a `mat-select`.
