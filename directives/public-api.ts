import { Directive } from '@angular/core';

@Directive({
  selector: '[coCardHeader]',
  standalone: true,
})
export class CoCardHeader {}

@Directive({
  selector: '[coCardFooter]',
  standalone: true,
})
export class CoCardFooter {}
