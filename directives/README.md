# `@co-company/angular/directives`

Directivas de proyección estructural standalone utilizadas para declarar de forma tipada las zonas de cabecera y pie dentro de `<co-card>` (`@co-company/angular/components/ui`). Al usarlas, `CoCard` detecta su presencia vía `contentChild()` y solo renderiza `<mat-card-header>` o `<mat-card-footer>` cuando el contenido realmente existe, evitando paddings y divisores vacíos.

```ts
import { CoCardHeader, CoCardFooter } from '@co-company/angular/directives';
```

---

## Directivas exportadas

| Directiva | Selector | Standalone | Inputs / Outputs | Qué hace |
| --- | --- | --- | --- | --- |
| `CoCardHeader` | `[coCardHeader]` | Sí | Ninguno | Marca un elemento proyectado dentro de `<co-card>` para ubicarlo en `<mat-card-header class="co-card-header">` con borde inferior `--co-border-subtle`. |
| `CoCardFooter` | `[coCardFooter]` | Sí | Ninguno | Marca un elemento proyectado dentro de `<co-card>` para ubicarlo en `<mat-card-footer class="co-card-footer">` con fondo `--co-surface-layer-2` y borde superior `--co-border-subtle`. |

> **Importante:** Para que `CoCard` active las secciones de cabecera o pie, debes importar `CoCardHeader` y/o `CoCardFooter` en el arreglo `imports` de tu componente standalone (no basta con escribir el atributo HTML sin importar la directiva, ya que `CoCard` consulta `contentChild(CoCardHeader)` y `contentChild(CoCardFooter)`).

---

## Ejemplo práctico completo

```ts
import { Component } from '@angular/core';
import { CoCard, CoBadge } from '@co-company/angular/components/ui';
import { CoCardFooter, CoCardHeader } from '@co-company/angular/directives';

@Component({
  selector: 'app-deployment-card',
  standalone: true,
  imports: [CoCard, CoBadge, CoCardHeader, CoCardFooter],
  template: `
    <co-card [elevated]="true">
      <!-- Detectado por contentChild(CoCardHeader) -->
      <div
        coCardHeader
        style="display: flex; align-items: center; justify-content: space-between; width: 100%;"
      >
        <strong>Despliegue v2.4.0</strong>
        <co-badge text="EN PRODUCCIÓN" variant="success" />
      </div>

      <!-- Contenido principal en el slot por defecto -->
      <p style="margin: 0;">
        Publicado el {{ releasedAt.toString() }} sin incidencias reportadas.
      </p>

      <!-- Detectado por contentChild(CoCardFooter) -->
      <div
        coCardFooter
        style="display: flex; justify-content: flex-end; gap: 0.5rem; width: 100%;"
      >
        <button type="button" (click)="inspectLogs()">Ver registros</button>
      </div>
    </co-card>
  `,
})
export class DeploymentCardComponent {
  // Fecha con API TC39 Temporal (sin usar Date)
  readonly releasedAt = Temporal.PlainDate.from('2026-05-10');

  inspectLogs(): void {
    console.info('Abriendo registros del despliegue…');
  }
}
```
