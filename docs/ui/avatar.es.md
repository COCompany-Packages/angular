> **Idioma:** [English](./avatar.md) | **Español** · [README del paquete](../../README.es.md)

# Avatar y grupo de avatares (`CoAvatar`, `CoAvatarGroup`)

```ts
import {
  CoAvatar,
  CoAvatarGroup,
  type CoAvatarGroupItem,
  type CoAvatarPresence,
  type CoAvatarSize,
} from '@co-company/angular/components/ui';
```

`CoAvatar` (`<co-avatar>`) renderiza la fotografía de un usuario con respaldo automático a iniciales cuando la URL está vacía o falla al cargar, tamaños configurables en píxeles y un indicador opcional de presencia. `CoAvatarGroup` (`<co-avatar-group>`) apila múltiples instancias de `<co-avatar>` con superposición, animación de elevación al pasar el cursor e insignia automática de desbordamiento `+N`.

### Cuándo usarlo
- Encabezados de perfil, autores de comentarios, filas de auditoría, selectores de responsable o botones de cuenta en la navegación (`CoAvatar`).
- Listas de colaboradores, miembros de proyecto o visualizadores activos donde mostrar hasta `max` rostros más un contador `+N` ahorra espacio horizontal (`CoAvatarGroup`).

---

## Referencia de API

### Símbolos exportados

| Símbolo | Tipo | Punto de entrada | Descripción |
| --- | --- | --- | --- |
| `CoAvatar` | `class` (Componente) | `@co-company/angular/components/ui` | Componente de avatar individual con respaldo imagen→iniciales (`co-avatar`). |
| `CoAvatarGroup` | `class` (Componente) | `@co-company/angular/components/ui` | Grupo apilado de avatares con indicador de desbordamiento (`co-avatar-group`). |
| `CoAvatarGroupItem` | `interface` | `@co-company/angular/components/ui` | Estructura de cada elemento en `CoAvatarGroup.items`. |
| `CoAvatarSize` | `type` | `@co-company/angular/components/ui` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` |
| `CoAvatarPresence` | `type` | `@co-company/angular/components/ui` | `'online' \| 'away' \| 'busy' \| 'offline' \| null` |

### Metadatos de `CoAvatar`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-avatar` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Proyección de contenido (`ng-content`) | Ninguna |
| Tokens DI / Proveedores | Ninguno |

### Inputs de `CoAvatar`

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `name` | `input()` | `string` | `''` | Nombre completo usado para `alt` de la imagen, `aria-label` por defecto y cálculo de iniciales de respaldo. |
| `src` | `input()` | `string` | `''` | URL de la imagen. Usa `loading="lazy"`. Cambiar `src` limpia automáticamente un fallo previo de carga. |
| `size` | `input()` | `CoAvatarSize` | `'md'` | Tamaño predefinido en píxeles (consulta la tabla inferior). |
| `presence` | `input()` | `CoAvatarPresence` | `null` | Punto de estado opcional en la esquina inferior derecha (`online`, `away`, `busy`, `offline`). |
| `ariaLabel` | `input()` | `string` | `''` | Sobrescribe el `aria-label` del contenedor `role="img"` (respaldo: `name()`). |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS opcional por componente aplicado mediante las variables de `CoColorDirective`. |

#### Tamaños predefinidos (`CoAvatarSize`)

| Tamaño | Dimensiones (`px`) | Fuente de `CoAvatar` (`px`) | Fuente del `+N` en `CoAvatarGroup` (`px`) |
| --- | --- | --- | --- |
| `'xs'` | `24 × 24` | `10` | `10` |
| `'sm'` | `30 × 30` | `11` | `10` |
| `'md'` | `38 × 38` | `14` | `13` |
| `'lg'` | `48 × 48` | `17` | `16` |
| `'xl'` | `64 × 64` | `23` | `22` |

*(Fórmulas: `CoAvatar` usa `Math.max(10, Math.round(sizePx * 0.36))`; la insignia de desbordamiento usa `Math.max(10, Math.round(sizePx * 0.34))`.)*

#### Reglas de respaldo a iniciales
- `name` vacío o solo espacios → `'?'`.
- Una sola palabra (p. ej. `'Admin'`) → primeros 2 caracteres en mayúsculas (`'AD'`).
- Varias palabras (p. ej. `'Elena María Torres'`) → primera letra de la primera palabra + primera letra de la última palabra en mayúsculas (`'ET'`).
- Si `src` falla al cargar (evento `(error)`), `imgFailed` pasa a `true` y se muestran las iniciales de inmediato. Al actualizar `src`, un `effect()` restablece `imgFailed` a `false`.

### Metadatos de `CoAvatarGroup`

| Propiedad | Valor |
| --- | --- |
| Selector | `co-avatar-group` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone el input `[color]`) |
| Importaciones internas | `CoAvatar` |
| Proyección de contenido (`ng-content`) | Ninguna |
| Tokens DI / Proveedores | Ninguno |

### Inputs de `CoAvatarGroup`

| Nombre | Tipo de API | Tipo | Valor por defecto | Descripción |
| --- | --- | --- | --- | --- |
| `items` | `input()` | `readonly CoAvatarGroupItem[]` | `[]` | Lista ordenada de usuarios a renderizar (`track item.name + $index`). |
| `max` | `input()` | `number` | `4` | Máximo de avatares visibles (acotado a `Math.max(1, max())`). El resto se agrupa en una insignia `+N`. |
| `size` | `input()` | `CoAvatarSize` | `'sm'` | Tamaño compartido aplicado a cada `<co-avatar>` y a la insignia de desbordamiento. |
| `ariaLabel` | `input()` | `string` | `'Users'` | Etiqueta accesible del contenedor `role="group"`. |
| `color` | `hostDirective` (`CoColorDirective`) | `string \| null` | `null` | Color CSS opcional por componente aplicado mediante `CoColorDirective`. |

### Interfaz `CoAvatarGroupItem`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `name` | `string` | Sí | Nombre mostrado enviado a `CoAvatar.name`. |
| `src` | `string` | No | URL opcional enviada a `CoAvatar.src`. |
| `presence` | `CoAvatarPresence` | No | Indicador de presencia opcional enviado a `CoAvatar.presence`. |

### Propiedades CSS personalizadas

| Token | Respaldo | Propósito |
| --- | --- | --- |
| `--co-avatar-radius` | `var(--co-radius-pill, 9999px)` | Radio de esquina de `CoAvatar` (p. ej. `10px` para forma *squircle*). |
| `--co-avatar-bg` | `var(--co-surface-layer-2, #ecece9)` | Fondo del respaldo con iniciales. |
| `--co-avatar-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto de iniciales. |
| `--co-avatar-border` | `var(--co-surface-layer-1, #ffffff)` | Anillo exterior de avatares, punto de presencia e insignia `+N`. |
| `--co-avatar-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica de iniciales e insignia `+N`. |
| `--co-status-success` | `#15803d` | Relleno de `presence="online"`. |
| `--co-status-warning` | `#b45309` | Relleno de `presence="away"`. |
| `--co-status-error` | `#c91d26` | Relleno de `presence="busy"`. |
| `--co-border-strong` | `#8a8a84` | Relleno de `presence="offline"`. |
| `--co-surface-layer-3` | `#e2e2dd` | Fondo de la insignia de desbordamiento (`+N`) en `CoAvatarGroup`. |

---

## Ejemplos

### 1. Avatares individuales y estados de presencia

```html
<div style="display: flex; align-items: center; gap: 0.75rem;">
  <co-avatar name="Clara Mendez" src="/assets/avatars/clara.jpg" size="lg" presence="online" />
  <co-avatar name="David Okafor" size="md" presence="away" />
  <co-avatar name="Admin" size="md" presence="busy" />
  <co-avatar name="" size="sm" presence="offline" ariaLabel="Usuario sin asignar" />
</div>
```

### 2. Presencia de equipo apilada (`CoAvatarGroup`) con marca `Temporal`

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  CoAvatarGroup,
  type CoAvatarGroupItem,
} from '@co-company/angular/components/ui';

@Component({
  selector: 'app-reviewers-bar',
  standalone: true,
  imports: [CoAvatarGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div style="display: flex; align-items: center; gap: 0.75rem;">
      <co-avatar-group
        [items]="reviewers()"
        [max]="3"
        size="sm"
        ariaLabel="Revisores asignados al documento"
      />
      <span>Actualizado el {{ lastUpdated().toPlainDate().toString() }}</span>
    </div>
  `,
})
export class ReviewersBarComponent {
  readonly lastUpdated = signal(Temporal.Now.zonedDateTimeISO('UTC'));

  readonly reviewers = signal<readonly CoAvatarGroupItem[]>([
    { name: 'Sofia Herrera', src: '/assets/avatars/sofia.jpg', presence: 'online' },
    { name: 'Kenji Takahashi', presence: 'online' },
    { name: 'Nadia Benali', src: '/assets/avatars/broken-url.jpg', presence: 'away' },
    { name: 'Martin Lindqvist', presence: 'busy' },
    { name: 'Priya Nair', presence: 'offline' },
  ]);
}
```

### 3. Adaptación claro/oscuro y sobrescritura de tokens

Ten en cuenta que `CoAvatar` usa `--co-avatar-bg`, `--co-avatar-text` y `--co-avatar-border` para su superficie visual en lugar de `--co-accent`, por lo que sobrescribir esos tokens personaliza limpiamente las iniciales y los bordes en ambos temas:

```html
<co-avatar
  class="brand-squircle-avatar"
  name="Diego Castillo"
  size="xl"
  presence="online"
/>
```

```css
.brand-squircle-avatar {
  --co-avatar-radius: 14px;
  --co-avatar-bg: color-mix(in srgb, var(--co-accent, #1652cc) 18%, transparent);
  --co-avatar-text: var(--co-accent, #1652cc);
  --co-avatar-border: var(--co-surface-layer-1, #ffffff);
}
```

### Notas de SSR y Zoneless
- **Compatible con SSR:** Renderiza `<img>` o el `<span>` de iniciales de inmediato sin depender de globales del navegador. Si una imagen falla tras hidratar, `(error)` cambia limpiamente a iniciales.
- **Listo para Zoneless:** Las señales `computed()` y el `effect()` con `untracked()` garantizan que `imgFailed` se restablezca cada vez que cambia `src()` con `ChangeDetectionStrategy.OnPush`.
- **Accesibilidad de presencia:** Cada punto lleva `[attr.aria-label]="presence()"`. Si `name` está vacío, proporciona `ariaLabel` para que los lectores de pantalla no anuncien un `role="img"` sin etiqueta.
