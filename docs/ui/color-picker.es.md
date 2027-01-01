> **Idioma:** [English](./color-picker.md) | **Español** · [README del paquete](../../README.es.md)

# CoColorPicker (`co-color-picker`)

```ts
import {
  CoColorPicker,
  type CoColorPickerShape,
  type CoColorPickerSize,
  type CoColorPickerVariant,
} from '@co-company/angular/components/ui';
```

## Descripción general

`CoColorPicker` es un selector de color HEX personalizado construido sobre `CoFormControlBase<string>`. Incluye dos variantes visuales (`pill`, un disparador compacto alineado con las alturas de `CoButton`, y `field`, un campo de ancho completo con edición HEX en línea, texto de ayuda y mensaje de validación), un lienzo 2D de saturación/brillo HSV, deslizador interactivo de matiz (hue), paleta de muestras predefinidas, soporte opcional para la API `EyeDropper`, posicionamiento fijo inteligente que contempla ancestros con `transform`/`filter`, animaciones fluidas compatibles con `prefers-reduced-motion` y tematización `[color]` mediante `CoColorDirective`.

### Cuándo usarlo

- Constructores de tema, formularios de marca o editores de paletas donde el usuario necesita elegir colores `#RRGGBB` exactos.
- Disparadores compactos en barras de herramientas (`variant="pill"`) junto a botones o filtros.
- Campos de formulario de ancho completo (`variant="field"`) integrados con Reactive Forms, Template-driven Forms o Signal Forms.

---

## Referencia de API

### Tipos exportados

| Tipo | Definición | Descripción |
| --- | --- | --- |
| `CoColorPickerVariant` | `'pill' \| 'field'` | Modo visual del disparador: botón compacto tipo píldora o campo de formulario de ancho completo. |
| `CoColorPickerSize` | `'sm' \| 'md' \| 'lg'` | Altura del disparador en modo `pill` (`sm`: `32px`, `md`: `38px`, `lg`: `44px`, igual que `CoButton`). |
| `CoColorPickerShape` | `'default' \| 'rounded' \| 'pill'` | Forma de las esquinas en modo `pill` (`default` sigue `--co-radius-md`). |

### Metadatos del componente (`CoColorPicker`)

| Propiedad | Valor |
| --- | --- |
| Selector | `co-color-picker` |
| Hereda de | `CoFormControlBase<string>` (implementa `ControlValueAccessor`, `FormValueControl<string>`, `OnInit`) |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host directives | `CoColorDirective` (input expuesto: `color`) |
| Enlaces de host | `[attr.title]="null"`, `[class.co-color-host--field]="variant() === 'field'"` |
| Imports | `CoIcon` |
| Slots `ng-content` proyectados | Ninguno |

### Inputs propios

| Nombre | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `variant` | `CoColorPickerVariant` | `'pill'` | Renderiza el disparador compacto (`'pill'`) o el campo HEX en línea de ancho completo (`'field'`). |
| `size` | `CoColorPickerSize` | `'md'` | Altura del botón compacto (`'sm'`: 32px, `'md'`: 38px, `'lg'`: 44px). |
| `shape` | `CoColorPickerShape` | `'default'` | Forma de esquinas en modo `'pill'` (`'default'`, `'rounded'`, `'pill'`). Además hace circular la muestra cuando es `'pill'`. |
| `presets` | `readonly string[]` | 12 muestras por defecto | Muestras HEX rápidas en cuadrícula de 6 columnas. Por defecto: `#1652CC`, `#5B93FF`, `#0891B2`, `#15803D`, `#22C55E`, `#D97706`, `#F59E0B`, `#E11D48`, `#FB7185`, `#7C3AED`, `#1D1D1B`, `#F6F6F6`. |
| `showHex` | `boolean` | `true` | Muestra el código `#RRGGBB` en mayúsculas dentro del disparador `pill`. |
| `showPresets` | `boolean` | `true` | Muestra la cuadrícula de muestras cuando `presets().length > 0`. |
| `showEyedropper` | `boolean` | `true` | Muestra el botón cuentagotas cuando el navegador expone `globalThis.EyeDropper`. |
| `hint` | `string` | `''` | Texto de ayuda debajo del campo en `variant="field"` cuando no hay error visible. |
| `ariaLabel` | `string` | `'Select color'` | Etiqueta accesible usada en los botones disparadores y como fallback del diálogo. |
| `color` | `string \| null` | `null` | Sobrescritura de color por componente mediante `CoColorDirective`. |

### Inputs, Model, Outputs y Señales heredados (`CoFormControlBase<string>`)

| Nombre | Tipo de señal | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `label` | `input()` | `string` | `''` | Etiqueta preferida del campo (tiene prioridad sobre `name` cuando Signal Forms enlaza el nombre del campo). |
| `name` | `input()` | `string` | `''` | Etiqueta compatible o enlace `FormUiControl.name` de Signal Forms. |
| `control` | `input()` | `FormControl<string> \| FormControl<string \| null> \| null` | `null` | Enlace directo de Reactive Forms (`[control]="myControl"`). |
| `value` | `model()` | `string` | `'#1652CC'` | Señal modelo bidireccional independiente y `FormValueControl<string>` de Signal Forms. |
| `disabled` | `input()` | `boolean` | `false` | Deshabilita la interacción. Se sincroniza con `AbstractControl.disabled` y el estado de Signal Forms. |
| `readonly` | `input()` | `boolean` | `false` | Impide abrir el popover y emitir cambios de usuario. |
| `required` | `input()` | `boolean` | `false` | Marca el campo como obligatorio y muestra `*` en `variant="field"`. |
| `invalid` | `input()` | `boolean` | `false` | Marca explícitamente el control como inválido. |
| `touched` | `input()` | `boolean` | `false` | Marca explícitamente el control como tocado. |
| `errors` | `input()` | `readonly ValidationError.WithOptionalFieldTree[]` | `[]` | Arreglo de errores de validación de Signal Forms. |
| `errorMessages` | `input()` | `ErrorMessages` | `{}` | Mensajes de error personalizados para este campo. |
| `touch` | `output()` | `void` | — | Output `FormUiControl.touch` de Signal Forms emitido al perder foco o cerrar. |
| `currentValue` | `computed` (solo lectura) | `string` | `'#1652CC'` | Valor canónico sincronizado en los 5 modos de enlace. |
| `isDisabled` | `computed` (solo lectura) | `boolean` | `false` | Estado efectivo deshabilitado entre inputs, CVA, `AbstractControl` y Signal Forms. |
| `isReadonly` | `computed` (solo lectura) | `boolean` | `false` | Estado efectivo de solo lectura. |
| `isRequired` | `computed` (solo lectura) | `boolean` | `false` | Estado efectivo requerido. |
| `isTouched` | `computed` (solo lectura) | `boolean` | `false` | Estado efectivo tocado. |
| `errorMessage` | `computed` (solo lectura) | `string` | `''` | Mensaje de error resuelto desde Reactive/Template-driven Forms, Signal Forms o `required` independiente. |
| `isInvalid` | `computed` (solo lectura) | `boolean` | `false` | Estado efectivo inválido. |
| `showError` | `computed` (solo lectura) | `boolean` | `false` | `true` cuando `isTouched() && Boolean(errorMessage())`. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `togglePopover` | `togglePopover(): void` | Abre o cierra el popover (sin efecto si está deshabilitado o en solo lectura). Llama a `markTouched()` al cerrar. |
| `close` | `close(): void` | Cierra el popover si está abierto y llama a `markTouched()`. |
| `selectHex` | `selectHex(hex: string): void` | Normaliza un código hex de 3 o 6 dígitos (con o sin `#`) a `#RRGGBB` en mayúsculas, actualiza HSV/borrador, emite el valor y marca como tocado. Ignora cadenas inválidas. |
| `writeValue` | `writeValue(obj: unknown): void` | Método CVA heredado para escritura programática (no emite `valueChange`). |
| `registerOnChange` | `registerOnChange(fn: (val: string) => void): void` | Registro heredado del callback de cambio CVA. |
| `registerOnTouched` | `registerOnTouched(fn: () => void): void` | Registro heredado del callback de foco tocado CVA. |
| `setDisabledState` | `setDisabledState(isDisabled: boolean): void` | Método CVA heredado para establecer el estado deshabilitado. |
| `ngOnInit` | `ngOnInit(): void` | Valida los modos de enlace y se suscribe a `NgControl.control.events` para reactividad zoneless. |

### Los 5 modos de enlace de formulario + `[color]`

`CoColorPicker` hereda de `CoFormControlBase<string>`, por lo que soporta los 5 modos de Angular 22+. **Usa un solo modo de enlace por instancia.**

1. **Control directo (`[control]`)**: `<co-color-picker [control]="accentControl" />`
2. **Reactive Forms (`formControlName` / `[formControl]`)**: `<co-color-picker formControlName="accent" />` o `<co-color-picker [formControl]="accentControl" />`
3. **Template-driven Forms (`[(ngModel)]`)**: `<co-color-picker [(ngModel)]="accent" name="accent" />`
4. **Enlace independiente bidireccional (`[(value)]`)**: `<co-color-picker [(value)]="accent" (valueChange)="onColor($event)" />`
5. **Signal Forms (`[formField]`)**: `<co-color-picker [formField]="themeForm.accent" label="Acento" />`
- **Tematización por componente (`[color]`)**: Añade `[color]="'#7C3AED'"` (o cualquier hex, `rgb()`, `hsl()`, `oklch()` válido) junto a cualquiera de los modos anteriores para sobrescribir localmente el anillo de foco, borde activo y contorno de la muestra activa.

### Tokens DI y funciones proveedoras

| Token / Función | Origen | Descripción |
| --- | --- | --- |
| `CO_FORM_ERROR_MESSAGES` | `@co-company/angular` | Mapa global opcional `ErrorMessages` combinado después de `CO_DEFAULT_FORM_ERROR_MESSAGES` (`required`, `email`, `minlength`, `maxlength`, `min`, `max`, `pattern`) y antes del input `[errorMessages]` del componente. |
| `provideCoAngular({ formErrorMessages })` | `@co-company/angular` | Función de arranque para configurar `CO_FORM_ERROR_MESSAGES` globalmente. |
| `FORM_FIELD` | `@angular/forms/signals` | Token opcional inyectado en el propio elemento para respaldar `[formField]` en Signal Forms. |
| `NgControl` | `@angular/forms` | Token opcional inyectado en el propio elemento para respaldar `formControlName`, `[formControl]` y `[(ngModel)]`. |

### Errores lanzados

| Condición | Mensaje de error |
| --- | --- |
| Combinar más de un modo de enlace (solo en desarrollo; se omite cuando `ngDevMode === false`) | `CoFormControl conflict: Cannot combine <modes> on the same component. Use a single form binding mode.` (por ejemplo, `[control] and [formField]`) |

> **Cancelación de EyeDropper:** Si el usuario cancela el diálogo nativo `EyeDropper`, la promesa rechaza y `CoColorPicker` captura el rechazo en silencio sin lanzar errores.

### Propiedades personalizadas CSS

| Token | Fallback | Destino |
| --- | --- | --- |
| `--co-color-picker-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica raíz. |
| `--co-font-sans` | `system-ui, sans-serif` | Fallback de fuente sans-serif. |
| `--co-font-mono` | `monospace` | Fuente del código HEX en el disparador e inputs. |
| `--co-color-picker-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo del disparador y del popover. |
| `--co-surface-layer-1` | `#ffffff` | Fallback de superficie capa 1. |
| `--co-surface-layer-2` | `#ecece9` | Fondo en hover del botón, cuentagotas y fila HEX. |
| `--co-color-picker-border` | `var(--co-border-subtle, #deded9)` | Borde del disparador, cuentagotas, fila HEX y popover. |
| `--co-border-subtle` | `#deded9` | Fallback de borde sutil. |
| `--co-color-picker-text` | `var(--co-text-primary, #1d1d1b)` | Color de etiqueta, texto HEX y contenido del popover. |
| `--co-text-primary` | `#1d1d1b` | Fallback de texto primario. |
| `--co-color-picker-muted` | `var(--co-text-secondary, #4a4a46)` | Etiqueta HEX, texto hexadecimal del pill, chevron y ayuda. |
| `--co-text-secondary` | `#4a4a46` | Fallback de texto secundario. |
| `--co-color-picker-radius` | `var(--co-radius-lg, 10px)` | Radio de esquina del popover. |
| `--co-color-picker-shadow` | `var(--co-shadow-lg, 0 18px 48px rgba(0, 0, 0, 0.28))` | Sombra del popover. |
| `--co-shadow-lg` | `0 18px 48px rgba(0, 0, 0, 0.28)` | Fallback de sombra grande. |
| `--co-radius-sm` | `4px` (`6px` en el lienzo SV) | Radio de muestras, cuentagotas y fila HEX. |
| `--co-radius-md` | `6px` | Radio por defecto de pill y campo. |
| `--co-radius-lg` | `12px` (`10px` en popover) | Radio de variante `rounded` y fallback del popover. |
| `--co-radius-pill` | `9999px` | Radio de variante `pill`. |
| `--co-form-radius` | `var(--co-radius-md, 6px)` | Radio del contenedor en modo `field`. |
| `--co-form-border` | `var(--co-color-picker-border, var(--co-border-subtle, #deded9))` | Color de borde en modo `field`. |
| `--co-form-bg` | `var(--co-color-picker-bg, var(--co-surface-layer-1, #ffffff))` | Fondo en modo `field`. |
| `--co-form-muted` | `var(--co-color-picker-muted, var(--co-text-secondary, #4a4a46))` | Texto de ayuda en modo `field`. |
| `--co-accent` | `#1652cc` | Borde hover/abierto, anillo de foco y muestra activa. |
| `--co-status-error` | `#c91d26` | Borde inválido y mensaje de error (nunca se sobrescribe con `[color]`). |
| `--co-z-popover` | `1350` | `z-index` del popover. |

---

## Ejemplos

### 1. Inicio rápido (disparador `pill` con `[(value)]`)

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoColorPicker } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-accent-picker',
  standalone: true,
  imports: [CoColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-color-picker
      label="Acento de marca"
      size="md"
      shape="pill"
      [(value)]="accentHex"
      (valueChange)="onAccentChange($event)"
    />
  `,
})
export class AccentPickerComponent {
  readonly accentHex = signal('#1652CC');

  onAccentChange(hex: string): void {
    console.info('Color elegido por el usuario:', hex);
  }
}
```

### 2. Los 5 modos de enlace en paralelo

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { form, FormField, required } from '@angular/forms/signals';
import { CoColorPicker } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-color-binding-modes',
  standalone: true,
  imports: [CoColorPicker, ReactiveFormsModule, FormsModule, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- 1. Enlace directo [control] -->
    <co-color-picker variant="field" label="Directo [control]" [control]="directControl" />

    <!-- 2. Reactive Forms (formControlName / [formControl]) -->
    <form [formGroup]="paletteForm">
      <co-color-picker
        variant="field"
        label="Primario (formControlName)"
        formControlName="primary"
        hint="Usado en botones principales y navegación activa"
        [errorMessages]="{ pattern: 'Ingresa un código HEX válido de 3 o 6 dígitos.' }"
      />
    </form>

    <!-- 3. Template-driven Forms [(ngModel)] -->
    <co-color-picker
      variant="field"
      label="Resaltado (ngModel)"
      name="highlight"
      [(ngModel)]="ngModelColor"
    />

    <!-- 4. Independiente [(value)] -->
    <co-color-picker
      variant="field"
      label="Insignia (standalone)"
      [(value)]="standaloneColor"
    />

    <!-- 5. Signal Forms [formField] -->
    <co-color-picker
      variant="field"
      label="Serie de gráfico (Signal Forms)"
      [formField]="signalForm.seriesColor"
    />
  `,
})
export class ColorBindingModesComponent {
  readonly directControl = new FormControl('#0891B2', { nonNullable: true });

  readonly paletteForm = new FormGroup({
    primary: new FormControl('#1652CC', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)],
    }),
  });

  ngModelColor = '#15803D';
  readonly standaloneColor = signal('#D97706');

  private readonly signalModel = signal({ seriesColor: '#7C3AED' });
  readonly signalForm = form(this.signalModel, (schema) => {
    required(schema.seriesColor, { message: 'Elige un color para la serie.' });
  });
}
```

### 3. Muestras personalizadas, proveedor de errores y tema oscuro / `[color]`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideCoAngular } from '@co-company/angular';
import { CoColorPicker } from '@co-company/angular/components/ui';

// En app.config.ts (mensajes globales para controles CoFormControlBase):
export const appProviders = [
  provideCoAngular({
    formErrorMessages: {
      required: 'Selecciona un color de marca.',
    },
  }),
];

@Component({
  selector: 'app-dark-color-picker',
  standalone: true,
  imports: [CoColorPicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dark-surface">
      <co-color-picker
        variant="field"
        label="Acento de superficie"
        color="#7C3AED"
        [presets]="brandSwatches"
        [showEyedropper]="false"
        [(value)]="color"
        hint="Paleta restringida a colores de marca aprobados"
      />
    </div>
  `,
  styles: `
    .dark-surface {
      padding: 1.25rem;
      border-radius: 10px;
      background: #14161a;
      --co-color-picker-bg: #1e2228;
      --co-surface-layer-2: #282e37;
      --co-color-picker-border: #333a45;
      --co-color-picker-text: #f3f4f6;
      --co-color-picker-muted: #9ca3af;
      --co-text-primary: #f3f4f6;
      --co-color-picker-shadow: 0 18px 48px rgba(0, 0, 0, 0.55);
    }
  `,
})
export class DarkColorPickerComponent {
  readonly brandSwatches = ['#7C3AED', '#6366F1', '#0891B2', '#10B981', '#F59E0B', '#E11D48'];
  readonly color = signal('#7C3AED');
}
```

### 4. Notas de posicionamiento, SSR y Zoneless

- El popover calcula automáticamente coordenadas fijas en el viewport y se ajusta cuando existe un ancestro que crea un bloque contenedor para `position: fixed` (mediante `findFixedContainingBlock` para `transform`, `perspective`, `filter`, `backdrop-filter`, `will-change` o `contain`).
- Se abre hacia arriba o se alinea a la derecha automáticamente cerca de los bordes del viewport y se reposiciona al redimensionar o hacer scroll (ignorando el scroll interno del popover).
- Todas las APIs de navegador (`window`, `document`, `EyeDropper`, `matchMedia`) están protegidas por `isPlatformBrowser`, por lo que SSR renderiza el disparador de forma segura.
- La animación de salida (`160ms`) se omite con `prefers-reduced-motion: reduce` y durante SSR.
- Las suscripciones a `AbstractControl.events` dentro de `CoFormControlBase` mantienen sincronizadas las aplicaciones zoneless ante `setValue`, `reset`, `disable` o `markAsTouched`.
