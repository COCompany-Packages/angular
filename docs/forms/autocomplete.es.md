> **Idioma:** [English](./autocomplete.md) | **Español** · [README del paquete](../../README.es.md)

# `CoAutocomplete<T>` (`co-autocomplete`)

```ts
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';
```

## Descripción general

`CoAutocomplete<T = string>` es un campo de autocompletado genérico, standalone, `OnPush` y basado en Signals construido sobre `mat-autocomplete` y `mat-form-field` (`appearance="outline"`) de Angular Material. Extiende `CoFormControlBase<T | null>`, por lo que soporta los 5 modos de enlace de formularios de Angular (incluido Signal Forms `[formField]`), filtrado local o personalizado, búsqueda asíncrona/remota (`searchChange` + indicador `loading`), opciones enriquecidas con iconos y descripciones, modo de texto libre opcional, botón de limpiar, propagación de `[color]` al overlay CDK e inicialización segura para SSR.

### Cuándo usarlo

- Listas extensas donde escribir filtra resultados localmente (por etiqueta, descripción o `String(value)`) o mediante un `filterFn` personalizado.
- Campos de búsqueda remota/asíncrona (usuarios, ciudades, canales, activos) impulsados por `(searchChange)` y `[loading]`.
- Formularios donde las opciones se benefician de iconos Material y descripciones secundarias.
- Para listas estáticas compactas sin filtrado por texto, usa `CoSelect<T>`.

---

## Referencia de API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-autocomplete` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Parámetro genérico | `T = string` |
| Clase base | `CoFormControlBase<T \| null>` (`ControlValueAccessor`, `FormValueControl<T \| null>`, `OnInit`) |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `MatFormFieldModule`, `MatInputModule`, `MatAutocompleteModule`, `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Símbolos exportados

| Símbolo | Tipo | Resumen |
| --- | --- | --- |
| `CoAutocomplete<T = string>` | `class` | Campo de autocompletado genérico compatible con los 5 modos de enlace, filtrado local/asíncrono, botón de limpiar y propagación de `[color]` al overlay CDK. |
| `CoAutocompleteOption<T = string>` | `interface` | Contrato de opción con `value`, `label` y campos opcionales `description`, `icon` y `disabled`. |

### `CoAutocompleteOption<T = string>`

```ts
export interface CoAutocompleteOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly icon?: MaterialIcon;
  readonly disabled?: boolean;
}
```

| Propiedad | Tipo | Requerida | Descripción |
| --- | --- | --- | --- |
| `value` | `T` | Sí | Valor subyacente emitido y almacenado en el control/modelo (también usado en `@for ... track opt.value`). |
| `label` | `string` | Sí | Texto principal mostrado en el desplegable y reflejado en el input al seleccionar. |
| `description` | `string` | No | Línea secundaria opcional renderizada en `<small class="co-ac-opt-desc">` debajo de la etiqueta. |
| `icon` | `MaterialIcon` | No | `<co-icon>` inicial opcional renderizado a `1.1rem`. |
| `disabled` | `boolean` | No | Si es `true`, deshabilita la opción en el desplegable y evita su autoselección exacta en `blur` (por defecto `false`). |

### Inputs del componente

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `options` | `input()` | `readonly CoAutocompleteOption<T>[]` | `[]` | Lista de opciones renderizada dentro de `<mat-autocomplete>`. |
| `placeHolder` | `input()` | `string` | `''` | Texto placeholder pasado al `<input matInput>` nativo. |
| `prefixIcon` | `input()` | `MaterialIcon \| null` | `'search'` | Icono inicial dentro del campo (`null` oculta el espacio de prefijo). |
| `clearable` | `input()` | `boolean` | `true` | Muestra el botón para limpiar cuando `queryText()` no está vacío y el control no está deshabilitado. |
| `allowFreeText` | `input()` | `boolean` | `false` | Si es `true`, escribir confirma inmediatamente el texto ingresado (convertido a `T`) y `blur` conserva texto sin coincidencia. Si es `false`, `blur` resuelve una coincidencia exacta insensible a mayúsculas (si no está deshabilitada) o limpia el texto y confirma `null`. |
| `loading` | `input()` | `boolean` | `false` | Muestra un indicador giratorio (`.co-ac-spinner`) al final del campo para búsquedas asíncronas. |
| `hint` | `input()` | `string` | `''` | Texto de ayuda renderizado en `<mat-hint>` (oculto mientras `showError()` sea `true`). |
| `noResultsLabel` | `input()` | `string` | `'No matching options'` | Opción deshabilitada que se muestra cuando `filteredOptions()` está vacío. |
| `clearAriaLabel` | `input()` | `string` | `'Clear selection'` | Atributo `aria-label` accesible del botón de limpiar. |
| `filterFn` | `input()` | `((option: CoAutocompleteOption<T>, query: string) => boolean) \| null` | `null` | Predicado personalizado que recibe cada opción y la consulta recortada en minúsculas. Si es `null`, busca en `label`, `description` o `String(opt.value)` sin distinguir mayúsculas. |

### Inputs y Models heredados (`CoFormControlBase<T>` y `CoColorDirective`)

| Nombre | Tipo | Tipo TS | Por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza `name`). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible hacia atrás o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<T \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `T \| null` | `null` | Enlace bidireccional standalone (`[(value)]`) y modelo `FormValueControl` de Signal Forms. Emite `valueChange` únicamente ante acciones del usuario. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita el campo y oculta el botón de limpiar (sincronizado con `[control]`, `NgControl` y `[formField]`). |
| `readonly` | `input()` | `boolean` | `false` | Establece `readonly` nativo y bloquea `clear()` y `commitUserValue()`. |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio (también inferido de `Validators.required` o Signal Forms). |
| `invalid` | `input()` | `boolean` | `false` | Bandera externa de invalidez combinada con el control/Signal Forms. |
| `touched` | `input()` | `boolean` | `false` | Bandera externa de campo tocado combinada con blur/selección/limpieza, control y Signal Forms. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo explícito de errores de Signal Forms (si está vacío, lee los errores de `FORM_FIELD`). |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Sobrescrituras locales de mensajes de validación fusionadas sobre `CO_FORM_ERROR_MESSAGES` y `CO_DEFAULT_FORM_ERROR_MESSAGES`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color CSS validado (`hex`, `rgb`, `hsl`, `oklch`) aplicado al host y propagado al panel overlay CDK de `<mat-autocomplete>` al abrirse. |

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `searchChange` | `string` | Emitido al enfocar (con `queryText()` actual), en cada evento de escritura y con `''` al ejecutar `clear()`. |
| `optionSelect` | `CoAutocompleteOption<T> \| null` | Emite la opción seleccionada en el desplegable o coincidencia exacta en `blur`, o `null` al limpiar. |
| `valueChange` | `T \| null` | Emitido por `value` `model()` estrictamente en ediciones/selecciones/limpieza del usuario (deduplicado). |
| `touch` | `void` | Salida heredada `FormUiControl.touch` emitida en `blur`, selección de opción y `clear()`. |

### Propiedades y métodos públicos

| Miembro | Firma | Descripción |
| --- | --- | --- |
| `clear` | `clear(): void` | Sin efecto cuando `isDisabled()` o `isReadonly()`. Limpia el texto mostrado, emite `searchChange('')` y `optionSelect(null)`, confirma `null` y marca el control como tocado. |

Señales de solo lectura heredadas de `CoFormControlBase<T | null>`:
- `currentValue: Signal<T | null>`
- `isDisabled: Signal<boolean>`
- `isReadonly: Signal<boolean>`
- `isRequired: Signal<boolean>`
- `isTouched: Signal<boolean>`
- `errorMessage: Signal<string>`
- `isInvalid: Signal<boolean>`
- `showError: Signal<boolean>`

Métodos públicos de `ControlValueAccessor`:
- `writeValue(obj: unknown): void`
- `registerOnChange(fn: (val: T | null) => void): void`
- `registerOnTouched(fn: () => void): void`
- `setDisabledState(isDisabled: boolean): void`

### Errores lanzados

En modo desarrollo (`ngDevMode`), combinar más de un modo de enlace en el mismo `<co-autocomplete>` lanza:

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
| `--co-form-accent` | `var(--co-accent, #1652cc)` | Acento para hover del botón limpiar (`14%`), borde superior del spinner e iconos de opción. |
| `--co-accent` | `#1652cc` | Respaldo de acento actualizado en el host y el overlay por `CoColorDirective`. |
| `--co-border-strong` | `#8a8a84` | Color base del borde circular de `.co-ac-spinner`. |
| `--co-form-muted` | `var(--co-text-secondary, #4a4a46)` | Color de las descripciones secundarias (`.co-ac-opt-desc`). |
| `--co-text-secondary` | `#4a4a46` | Color de respaldo para descripciones secundarias. |
| `--mat-form-field-outlined-focus-outline-color` | Gestionado por `CoColorDirective` | Color del borde al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-focus-label-text-color` | Gestionado por `CoColorDirective` | Color de la etiqueta flotante al enfocar cuando `[color]` está definido. |
| `--mat-form-field-outlined-caret-color` | Gestionado por `CoColorDirective` | Color del cursor de texto cuando `[color]` está definido. |
| `--mat-option-selected-state-label-text-color` | Gestionado por `CoColorDirective` | Color de la opción seleccionada dentro del overlay CDK. |

---

## Modos de enlace soportados (los 5)

| # | Modo | Sintaxis en plantilla | Notas |
| --- | --- | --- | --- |
| 1 | Control directo | `<co-autocomplete [control]="ownerCtrl" [options]="owners" />` | Se suscribe a `ctrl.events` para reactividad zoneless. |
| 2 | Reactive Forms | `<co-autocomplete formControlName="owner" [options]="owners" />` o `<co-autocomplete [formControl]="ownerCtrl" [options]="owners" />` | Usa `ControlValueAccessor` con registro automático de `NgControl`. |
| 3 | Template-driven | `<co-autocomplete [(ngModel)]="ownerModel" name="owner" [options]="owners" />` | Usa `ControlValueAccessor` con `FormsModule`. |
| 4 | Signal standalone | `<co-autocomplete [(value)]="selectedOwner" [options]="owners" />` | Enlace bidireccional con `model()`; emite `valueChange` solo por acción del usuario. |
| 5 | Signal Forms | `<co-autocomplete [formField]="taskForm.owner" [options]="owners" />` | Implementa `FormValueControl<T \| null>`; sincroniza estado y errores. |

---

## Ejemplos

### 1. Inicio rápido — Los 5 modos de enlace con opciones enriquecidas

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
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

type ChannelId = 'ch-news' | 'ch-sports' | 'ch-music';

@Component({
  selector: 'app-autocomplete-binding-modes',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, FormField, CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Enlace directo [control] -->
    <co-autocomplete
      label="Canal principal"
      [options]="channels"
      [control]="directChannel"
      placeHolder="Buscar canales…"
    />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="scheduleForm">
      <co-autocomplete
        label="Canal de respaldo"
        [options]="channels"
        formControlName="backupChannel"
      />
    </form>

    <!-- 3. Template-driven [(ngModel)] -->
    <co-autocomplete
      label="Canal de monitoreo"
      name="monitoringChannel"
      [options]="channels"
      [(ngModel)]="monitoringChannelModel"
    />

    <!-- 4. Standalone [(value)] -->
    <co-autocomplete
      label="Canal de vista previa"
      [options]="channels"
      [(value)]="previewChannel"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-autocomplete
      label="Canal de alertas"
      [options]="channels"
      [formField]="alertForm.channel"
    />
  `,
})
export class AutocompleteBindingModesComponent {
  readonly channels: readonly CoAutocompleteOption<ChannelId>[] = [
    {
      value: 'ch-news',
      label: 'CO Noticias HD',
      description: 'Señal informativa en vivo 24/7',
      icon: 'live_tv',
    },
    {
      value: 'ch-sports',
      label: 'CO Deportes',
      description: 'Transmisiones regionales de torneos',
      icon: 'radio',
    },
    {
      value: 'ch-music',
      label: 'CO Música Lounge',
      description: 'Listas audiovisuales (mantenimiento)',
      icon: 'graphic_eq',
      disabled: true,
    },
  ];

  readonly directChannel = new FormControl<ChannelId | null>('ch-news', Validators.required);

  readonly scheduleForm = new FormGroup({
    backupChannel: new FormControl<ChannelId | null>(null, Validators.required),
  });

  monitoringChannelModel: ChannelId | null = 'ch-sports';
  readonly previewChannel = signal<ChannelId | null>('ch-news');

  private readonly alertModel = signal<{ channel: ChannelId | null }>({ channel: null });
  readonly alertForm = form(this.alertModel, (path) => {
    required(path.channel, { message: 'Selecciona un canal de alertas.' });
  });
}
```

### 2. Búsqueda remota asíncrona con spinner y manejo de errores

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-remote-asset-autocomplete',
  standalone: true,
  imports: [CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-autocomplete
      label="Activo multimedia"
      placeHolder="Escribe título o ID…"
      [options]="options()"
      [loading]="isLoading()"
      [(value)]="selectedAssetId"
      noResultsLabel="No se encontraron activos"
      clearAriaLabel="Limpiar activo seleccionado"
      [hint]="statusMessage()"
      (searchChange)="fetchAssets($event)"
      (optionSelect)="onOptionPicked($event)"
    />
  `,
})
export class RemoteAssetAutocompleteComponent {
  readonly options = signal<readonly CoAutocompleteOption<number>[]>([]);
  readonly isLoading = signal(false);
  readonly selectedAssetId = signal<number | null>(null);
  readonly statusMessage = signal('Escribe para consultar el catálogo');

  private activeRequest = 0;

  async fetchAssets(query: string): Promise<void> {
    const requestId = ++this.activeRequest;
    this.isLoading.set(true);

    try {
      const response = await fetch(`/api/assets?q=${encodeURIComponent(query.trim())}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rows = (await response.json()) as Array<{
        id: number;
        title: string;
        category: string;
      }>;
      if (requestId !== this.activeRequest) return;

      this.options.set(
        rows.map((row) => ({
          value: row.id,
          label: row.title,
          description: `${row.category} · #${row.id}`,
          icon: 'description',
        })),
      );
      this.statusMessage.set(`Actualizado a las ${Temporal.Now.plainTimeISO().toString()}`);
    } catch (error) {
      if (requestId !== this.activeRequest) return;
      this.options.set([]);
      this.statusMessage.set(
        error instanceof Error ? `Error de búsqueda: ${error.message}` : 'No se pudieron cargar opciones',
      );
    } finally {
      if (requestId === this.activeRequest) {
        this.isLoading.set(false);
      }
    }
  }

  onOptionPicked(opt: CoAutocompleteOption<number> | null): void {
    if (!opt) {
      this.statusMessage.set('Selección eliminada');
    }
  }
}
```

### 3. `filterFn` personalizado, texto libre y `clear()` programático

```ts
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { CoButton } from '@co-company/angular/components/ui';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-tag-autocomplete',
  standalone: true,
  imports: [CoAutocomplete, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-autocomplete
      #tagField
      label="Etiqueta de emisión"
      [options]="tagOptions"
      [allowFreeText]="true"
      [prefixIcon]="null"
      [filterFn]="startsWithFilter"
      [(value)]="tagValue"
      hint="Elige un valor sugerido o escribe uno personalizado"
    />
    <co-button variant="outline" size="sm" (clicked)="resetTag()">Limpiar etiqueta</co-button>
  `,
})
export class TagAutocompleteComponent {
  private readonly tagField = viewChild.required<CoAutocomplete<string>>('tagField');

  readonly tagValue = signal<string | null>(null);
  readonly tagOptions: readonly CoAutocompleteOption<string>[] = [
    { value: 'breaking', label: 'Última hora' },
    { value: 'live-event', label: 'Evento en vivo' },
    { value: 'archive', label: 'Repetición de archivo' },
  ];

  readonly startsWithFilter = (opt: CoAutocompleteOption<string>, query: string): boolean =>
    opt.label.toLowerCase().startsWith(query) || opt.value.toLowerCase().startsWith(query);

  resetTag(): void {
    this.tagField().clear();
  }
}
```

### 4. Tematizado claro/oscuro y propagación de `[color]` al overlay

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoAutocomplete, type CoAutocompleteOption } from '@co-company/angular/forms';

@Component({
  selector: 'app-themed-autocomplete',
  standalone: true,
  imports: [CoAutocomplete],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- [color] estiliza borde, hover del botón limpiar, spinner, iconos y overlay CDK -->
    <co-autocomplete
      label="Responsable"
      color="#0f766e"
      [options]="assignees"
      [(value)]="assignee"
      hint="El acento verde azulado se propaga al desplegable"
    />
  `,
})
export class ThemedAutocompleteComponent {
  readonly assignees: readonly CoAutocompleteOption<string>[] = [
    { value: 'ana', label: 'Ana Gómez', description: 'Operaciones', icon: 'info' },
    { value: 'david', label: 'David Ruiz', description: 'SRE', icon: 'settings' },
  ];

  readonly assignee = signal<string | null>('ana');
}
```

---

## Notas de SSR, Zoneless y accesibilidad

- **Inicialización segura para SSR:** Un `effect()` observa `currentValue()` y `options()` (usando `untracked`) para sincronizar la etiqueta visible en el render inicial sin emitir `valueChange`. Si la opción correspondiente a `val` aún no se ha cargado, recurre a `String(val)`.
- **Propagación de color en SSR:** `syncOverlayColor()` se omite en servidor (`!this.isBrowser`) y se ejecuta al abrir y en `requestAnimationFrame` en el navegador.
- **Compatibilidad zoneless:** Usa `ChangeDetectionStrategy.OnPush`, Signals y llamadas a `matInputRef()?.updateErrorState()` dentro de `effect()`.
- **Accesibilidad:** El botón de limpiar expone `clearAriaLabel` configurable (y usa `(mousedown)="$event.preventDefault()"` para evitar `blur` prematuro antes del clic); el icono prefijo y el spinner tienen `aria-hidden="true"`; `autoActiveFirstOption` está activo en `<mat-autocomplete>` para seleccionar rápidamente con `Enter`.
