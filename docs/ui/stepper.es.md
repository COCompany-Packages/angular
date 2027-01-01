> **Idioma:** [English](./stepper.md) | **Español** · [README del paquete](../../README.es.md)

# `CoStepper` (`co-stepper`)

```ts
import {
  CoStepper,
  type CoStepperOrientation,
  type CoStepperStep,
} from '@co-company/angular/components/ui';
```

## Descripción general

`CoStepper` es un asistente interactivo de múltiples pasos (*standalone* y `OnPush`) que admite diseños horizontales y verticales, conectores de progreso animados, transiciones direccionales de contenido, progresión lineal opcional y cambio responsivo automático a vertical mediante *container query* cuando el ancho es `<= 440px`.

### Cuándo usarlo

- Flujos guiados de registro, carga, compra o configuración con progresión clara y botones Anterior / Siguiente / Finalizar.
- Flujos verticales tipo línea de tiempo en paneles laterales estrechos o vistas móviles.
- Usa `CoTabs` cuando el usuario deba alternar libremente entre vistas independientes sin una secuencia de pasos.

---

## Referencia de la API

### Metadatos del componente

| Propiedad | Valor |
| --- | --- |
| Selector | `co-stepper` |
| Standalone | `true` |
| Detección de cambios | `ChangeDetectionStrategy.OnPush` |
| Host Directives | `CoColorDirective` (expone `[color]`) |
| Dependencias de plantilla | `CoIcon`, `CoButton` |
| Slots `ng-content` proyectados | Un único slot predeterminado sin nombre `<ng-content />` dentro de `.co-stepper-content`, debajo del párrafo opcional `step.description`. |

### Símbolos exportados

| Símbolo | Tipo | Definición / Resumen |
| --- | --- | --- |
| `CoStepperOrientation` | `type` | `'horizontal' \| 'vertical'` |
| `CoStepperStep` | `interface` | Descriptor de cada paso en el arreglo `steps`. |
| `CoStepper` | `class` | Componente asistente multipaso independiente. |

### Interfaz `CoStepperStep`

| Propiedad | Tipo | Obligatoria | Descripción |
| --- | --- | --- | --- |
| `id` | `string` | Sí | Identificador único del paso (clave de seguimiento en `@for` y reinicio de animación direccional). |
| `label` | `string` | Sí | Título del paso mostrado debajo (horizontal) o al lado (vertical) del círculo. |
| `description` | `string` | No | Párrafo opcional renderizado dentro de `.co-stepper-content` sobre `<ng-content />`. |
| `icon` | `MaterialIcon` | No | Icono opcional dentro del círculo cuando no está completado (de lo contrario muestra el número de paso desde `1`). |
| `optional` | `boolean` | No | Cuando es `true`, muestra `optionalLabel()` debajo de la etiqueta. |
| `completed` | `boolean` | No | Marca el paso como completado explícitamente (muestra icono de verificación). Los pasos con `index < activeStepIndex()` también se muestran completados. |
| `disabled` | `boolean` | No | Impide hacer clic o saltar programáticamente a este paso mediante `goToStep()`. |

### Inputs y Models

| Nombre | Tipo de API | Tipo TS | Predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `steps` | `input()` | `readonly CoStepperStep[]` | `[]` | Lista ordenada de pasos a renderizar. |
| `activeStepIndex` | `model()` | `number` | `0` | Índice base cero del paso activo. Admite enlace bidireccional (`[(activeStepIndex)]`). |
| `orientation` | `input()` | `CoStepperOrientation` | `'horizontal'` | Orientación del diseño. `'horizontal'` se apila automáticamente en vertical cuando el ancho del contenedor es `<= 440px` mediante `@container co-stepper`. |
| `linear` | `input()` | `boolean` | `false` | Cuando es `true`, deshabilita saltar hacia adelante más allá de `activeStepIndex() + 1`. |
| `showNavigation` | `input()` | `boolean` | `true` | Muestra u oculta el pie con los botones `CoButton` de Anterior, Siguiente y Finalizar. |
| `backLabel` | `input()` | `string` | `'Back'` | Etiqueta del botón de retroceso. |
| `nextLabel` | `input()` | `string` | `'Next'` | Etiqueta del botón de avance (visible cuando no es el último paso). |
| `finishLabel` | `input()` | `string` | `'Finish'` | Etiqueta del botón del último paso. |
| `optionalLabel` | `input()` | `string` | `'Optional'` | Subetiqueta para los pasos donde `step.optional === true`. |
| `ariaLabel` | `input()` | `string` | `'Step wizard'` | Etiqueta accesible enlazada a `<section aria-label>`. |
| `color` | `input()` (`CoColorDirective`) | `string \| null` | `null` | Color de acento por instancia aplicado a las variables CSS `--co-*` del host. |

> **Nota sobre progresión lineal:** En `canJumpTo(index)`, `[linear]="true"` restringe la navegación a `!step.disabled && index <= activeStepIndex() + 1`. **No** bloquea avanzar en función de `step.completed`. Para exigir validación antes de avanzar, deshabilita los pasos posteriores o desactiva la navegación integrada (`[showNavigation]="false"`) y llama a `next()` solo tras validar el paso actual.

### Outputs

| Nombre | Tipo | Descripción |
| --- | --- | --- |
| `stepChange` | `{ readonly index: number; readonly step: CoStepperStep }` | Emitido por `goToStep()` (y por ende por `previous()`, `next()` y clics en encabezado) cuando el paso activo realmente cambia. |
| `finished` | `void` | Emitido cuando se pulsa el botón Finalizar o se llama a `finish()`. |

### Métodos públicos

| Método | Firma | Descripción |
| --- | --- | --- |
| `goToStep` | `goToStep(index: number): void` | Valida límites, `canJumpTo(index)` y `index !== activeStepIndex()`; define dirección (`'forward'` o `'backward'`), actualiza `activeStepIndex` y emite `stepChange`. |
| `previous` | `previous(): void` | Llama a `goToStep(this.activeStepIndex() - 1)`. |
| `next` | `next(): void` | Llama a `goToStep(this.activeStepIndex() + 1)`. |
| `finish` | `finish(): void` | Emite el output `finished`. |

### Tokens de DI y funciones proveedoras

Ninguno.

### Propiedades CSS personalizadas

| Token | Valor de respaldo | Propósito |
| --- | --- | --- |
| `--co-stepper-radius` | `var(--co-radius-md, 6px)` | Radio de borde del contenedor principal. |
| `--co-stepper-border` | `var(--co-border-subtle, #deded9)` | Borde exterior y pista de conector sin rellenar. |
| `--co-stepper-bg` | `var(--co-surface-layer-1, #ffffff)` | Fondo del contenedor y del círculo inactivo. |
| `--co-stepper-text` | `var(--co-text-primary, #1d1d1b)` | Color del texto principal y etiquetas activas/completadas. |
| `--co-stepper-muted` | `var(--co-text-secondary, #4a4a46)` | Color de etiqueta inactiva, número, subetiqueta opcional y descripción. |
| `--co-stepper-font` | `var(--co-font-sans, system-ui, sans-serif)` | Familia tipográfica. |
| `--co-stepper-accent` | `var(--co-accent, #1652cc)` | Relleno/anillo del paso activo y acento del botón primario del pie (`--co-btn-accent`). |
| `--co-accent-contrast` | `#f6f6f6` | Color de texto/icono dentro del círculo activo. |
| `--co-stepper-success` | `var(--co-status-success, #15803d)` | Círculo de paso completado y relleno del conector completado. |
| `--co-border-strong` | `#8a8a84` | Borde del círculo inactivo. |
| `--co-surface-layer-2` | `#ecece9` | Fondo del panel de contenido del paso. |
| `--co-radius-sm` | `4px` | Radio del panel de contenido y de los botones disparadores. |
| `--co-space-4` / `--co-space-3` / `--co-space-2` | `1rem` / `0.75rem` / `0.5rem` | Espaciado interno del contenedor, separaciones y pie. |

---

## Ejemplos

### 1. Inicio rápido — Asistente multipaso con contenido proyectado

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-onboarding-wizard',
  standalone: true,
  imports: [CoStepper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-stepper
      [steps]="steps"
      [(activeStepIndex)]="stepIndex"
      ariaLabel="Asistente de configuración de espacio de trabajo"
      backLabel="Anterior"
      nextLabel="Siguiente"
      finishLabel="Finalizar"
      optionalLabel="Opcional"
      (finished)="onComplete()"
    >
      @switch (steps[stepIndex()]?.id) {
        @case ('account') {
          <p>Ingresa el nombre de tu organización y el correo principal.</p>
        }
        @case ('billing') {
          <p>Elige un plan de facturación (puedes actualizarlo más tarde).</p>
        }
        @case ('review') {
          <p>Confirma los datos y aprovisiona tu espacio de trabajo.</p>
        }
      }
    </co-stepper>
  `,
})
export class OnboardingWizardComponent {
  readonly stepIndex = signal(0);

  readonly steps: readonly CoStepperStep[] = [
    { id: 'account', label: 'Cuenta', icon: 'person', description: 'Datos básicos de la organización.' },
    { id: 'billing', label: 'Facturación', optional: true, description: 'Configuración opcional de pago.' },
    { id: 'review', label: 'Revisión', icon: 'check_circle', description: 'Listo para iniciar.' },
  ];

  onComplete(): void {
    const completedAt = Temporal.Now.instant();
    console.info('Configuración completada', completedAt.toString());
  }
}
```

### 2. Stepper vertical lineal con pie personalizado validado

```ts
import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { CoButton, CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-release-checklist',
  standalone: true,
  imports: [CoStepper, CoButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <co-stepper
      #wizard
      orientation="vertical"
      [linear]="true"
      [showNavigation]="false"
      [steps]="steps()"
      [(activeStepIndex)]="activeIdx"
      (stepChange)="lastTransitionAt.set(nowIso())"
    >
      @if (activeIdx() === 0) {
        <label>
          <input type="checkbox" [checked]="testsPassed()" (change)="testsPassed.set(!testsPassed())" />
          Confirmar que la suite de pruebas automatizadas pasó
        </label>
      } @else if (activeIdx() === 1) {
        <p>Verificación de humo en staging completada.</p>
      } @else {
        <p>Versión lista para promoción a producción.</p>
      }

      <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
        <co-button variant="outline" size="sm" [disabled]="activeIdx() === 0" (clicked)="wizard.previous()">
          Anterior
        </co-button>
        @if (activeIdx() < steps().length - 1) {
          <co-button variant="solid" size="sm" [disabled]="!canAdvance()" (clicked)="wizard.next()">
            Continuar
          </co-button>
        } @else {
          <co-button variant="solid" size="sm" (clicked)="wizard.finish()">Desplegar</co-button>
        }
      </div>
    </co-stepper>
  `,
})
export class ReleaseChecklistComponent {
  readonly wizard = viewChild.required<CoStepper>('wizard');
  readonly activeIdx = signal(0);
  readonly testsPassed = signal(false);
  readonly lastTransitionAt = signal<string | null>(null);

  readonly steps = computed<readonly CoStepperStep[]>(() => [
    { id: 'ci', label: 'Controles CI', completed: this.testsPassed() },
    { id: 'staging', label: 'QA en Staging', disabled: !this.testsPassed() },
    { id: 'prod', label: 'Producción', disabled: !this.testsPassed() },
  ]);

  readonly canAdvance = computed(() => (this.activeIdx() === 0 ? this.testsPassed() : true));

  nowIso(): string {
    return Temporal.Now.instant().toString();
  }
}
```

### 3. `[color]` por instancia y tematización claro/oscuro

```ts
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CoStepper, type CoStepperStep } from '@co-company/angular/components/ui';

@Component({
  selector: 'app-themed-stepper',
  standalone: true,
  imports: [CoStepper],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .brand-wizard {
      --co-stepper-accent: #7c3aed;
      --co-stepper-success: #0d9488;
      --co-stepper-radius: 12px;
    }
    :host-context(.dark-theme) .brand-wizard {
      --co-stepper-bg: #111827;
      --co-stepper-border: #374151;
      --co-stepper-text: #f9fafb;
      --co-stepper-muted: #9ca3af;
      --co-surface-layer-2: #1f2937;
    }
  `,
  template: `
    <co-stepper
      class="brand-wizard"
      color="#7c3aed"
      [steps]="steps"
      [(activeStepIndex)]="idx"
      backLabel="Atrás"
      nextLabel="Siguiente paso"
      finishLabel="Enviar"
    >
      <p>Contenido del paso {{ idx() + 1 }}</p>
    </co-stepper>
  `,
})
export class ThemedStepperComponent {
  readonly idx = signal(1);
  readonly steps: readonly CoStepperStep[] = [
    { id: 's1', label: 'Borrador' },
    { id: 's2', label: 'Configurar' },
    { id: 's3', label: 'Publicar' },
  ];
}
```

---

## Notas de SSR, modo *zoneless* y accesibilidad

- **SSR y diseño responsivo:** Usa `@container co-stepper (max-width: 440px)` en CSS puro sin *listeners* de redimensionamiento en JS, cambiando automáticamente de horizontal a vertical en contenedores estrechos durante SSR e hidratación.
- **Compatibilidad *zoneless*:** Basado en *Signals* (`input`, `model`, `output`) con `ChangeDetectionStrategy.OnPush`.
- **Movimiento reducido:** `@media (prefers-reduced-motion: reduce)` desactiva las transiciones del conector y los círculos, así como las animaciones de verificación y deslizamiento.
- **Accesibilidad:** Renderiza los pasos dentro de `<ol role="list">` en `<section [attr.aria-label]="ariaLabel()">`. El botón del paso activo tiene `aria-current="step"`.
