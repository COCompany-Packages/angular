> **Idioma:** [English](./icon.md) | **Español** · [README del paquete](../../README.es.md)

# `CoIcon`

```ts
import { CoIcon } from '@co-company/angular/components/ui';
```

`CoIcon` (`co-icon`) es un envoltorio autónomo y ligero alrededor de `<mat-icon>` de Angular Material que estandariza el tamaño, color, conjunto tipográfico y atributos de accesibilidad en todo `@co-company/angular`.

Utiliza `CoIcon` siempre que necesites un icono de Material dentro de botones, marcadores de lista, menús, avisos de estado o diseños personalizados para mantener la alineación, los tokens CSS y el manejo de `aria-hidden` / `role="img"` consistentes.

---

## Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-icon` |
| Clase | `CoIcon` |
| Standalone | `true` |
| Detección de cambios | Default (no declarada explícitamente como `OnPush` en el fuente) |
| Imports | `MatIconModule` |
| Directivas host | Ninguna |
| Contenido proyectado (`ng-content`) | Ninguno |
| Métodos públicos | Ninguno |
| Salidas (`output`) | Ninguna |
| Tipos referenciados | `MaterialIcon`, `IconFontSet` (desde `@co-company/angular`) |
| Archivo fuente | [`icon.component.ts`](../../components/ui/icon.component.ts) |

---

## Referencia de API

### Entradas de `CoIcon`

| Entrada | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `icon` | `MaterialIcon` | **Requerida** | Nombre de ligadura del icono de Material (p. ej. `'check_circle'`, `'settings'`, `'play_arrow'`). `MaterialIcon` ofrece autocompletado para iconos comunes y admite cualquier cadena mediante `(string & {})`. |
| `color` | `string` | `'currentColor'` | Color CSS asignado a `--co-icon-color` en `<mat-icon>`. Acepta hexadecimales, colores nombrados o propiedades CSS personalizadas (p. ej. `'var(--co-accent)'`). |
| `size` | `string` | `'1.25rem'` | Dimensión CSS asignada a `--co-icon-size`, controlando `width`, `height` y `font-size` de forma uniforme. |
| `fontSet` | `IconFontSet` | `'material-icons-outlined'` | Clase del conjunto tipográfico de Material Icons pasada a `<mat-icon [fontSet]>`. |
| `ariaLabel` | `string` | `''` | Etiqueta accesible opcional. Cuando está vacía, el contenedor aplica `aria-hidden="true"` y omite `role`/`aria-label`. Cuando tiene valor, se elimina `aria-hidden` y `<mat-icon>` recibe `role="img"` y `[attr.aria-label]`. |

### Tipos referenciados (`@co-company/angular`)

```ts
export type IconFontSet =
  | 'material-icons'
  | 'material-icons-outlined'
  | 'material-icons-round'
  | 'material-icons-sharp'
  | 'material-icons-two-tone'
  | (string & {});
```

`MaterialIcon` es una unión de nombres habituales de ligaduras de Material (`'add'`, `'arrow_back'`, `'check_circle'`, `'close'`, `'delete'`, `'download'`, `'edit'`, `'info'`, `'menu'`, `'more_vert'`, `'play_arrow'`, `'search'`, `'settings'`, `'warning'`, etc.) combinada con `(string & {})` para permitir cualquier glifo válido sin conversiones de tipo.

**Errores lanzados:** Ninguno.

---

## Propiedades CSS personalizadas

| Token | Valor por defecto | Descripción |
| --- | --- | --- |
| `--co-icon-size` | `1.25rem` | Se establece a partir de la entrada `size`; controla `width`, `height` y `font-size` de `<mat-icon>`. |
| `--co-icon-color` | `currentColor` | Se establece a partir de la entrada `color`; controla `color` de `<mat-icon>`. |

Como `CoIcon` usa `'currentColor'` por defecto, hereda automáticamente el color de texto en temas claros/oscuros o contenedores decorados con `CoColorDirective` (`[color]`).

---

## Ejemplos de uso

### 1. Iconos decorativos y semánticos básicos

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CoIcon } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-status-indicators',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  template: `
    <!-- Icono decorativo junto a texto (aria-hidden="true") -->
    <p class="row">
      <co-icon icon="check_circle" color="var(--co-status-success)" size="1.1rem" />
      <span>Despliegue verificado</span>
    </p>

    <!-- Icono significativo independiente (role="img" con aria-label) -->
    <co-icon
      icon="warning"
      color="#b45309"
      size="1.5rem"
      ariaLabel="Acción requerida"
    />
  `,
})
export class StatusIndicatorsComponent {}
```

### 2. Cambio entre conjuntos tipográficos de Material Icons

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { IconFontSet } from '@co-company/angular';
import { CoIcon } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-font-set-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon],
  template: `
    <div class="toolbar">
      @for (set of fontSets; track set) {
        <button type="button" (click)="activeSet.set(set)">
          <co-icon icon="settings" [fontSet]="set" size="1.35rem" />
          <span>{{ set }}</span>
        </button>
      }
    </div>
  `,
})
export class FontSetDemoComponent {
  readonly fontSets: readonly IconFontSet[] = [
    'material-icons-outlined',
    'material-icons-round',
    'material-icons-sharp',
    'material-icons',
  ];
  readonly activeSet = signal<IconFontSet>('material-icons-outlined');
}
```

### 3. Composición dentro de controles interactivos con tema dinámico

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoIcon } from '@co-company/angular/components/ui';
import { CoColorDirective } from '@co-company/angular/directives';

@Component({
  selector: 'app-visibility-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CoIcon, CoColorDirective],
  template: `
    <button
      type="button"
      coColor
      color="#7c3aed"
      [attr.aria-label]="visible() ? 'Ocultar secreto' : 'Mostrar secreto'"
      (click)="visible.set(!visible())"
    >
      <co-icon
        [icon]="visible() ? 'visibility_off' : 'visibility'"
        color="var(--co-accent)"
        size="1.2rem"
      />
      <span>Última revisión {{ lastChecked.toString() }}</span>
    </button>
  `,
})
export class VisibilityToggleComponent {
  readonly visible = signal(false);
  readonly lastChecked = Temporal.Now.plainTimeISO();
}
```

### 4. Notas de SSR y carga de fuentes

- **Fuentes:** Asegúrate de cargar la familia tipográfica de Material Icons que coincida con tu `fontSet` (`Material Icons Outlined` por defecto) en `index.html` o en tu hoja de estilos global; de lo contrario la ligadura se mostrará como texto literal.
- **SSR:** Renderiza `<mat-icon>` de forma segura en el servidor sin usar APIs exclusivas del navegador.
