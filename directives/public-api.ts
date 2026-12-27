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

export { CoColorDirective } from './color.directive';
export {
  CO_DEFAULT_FORM_ERROR_MESSAGES,
  CoBooleanControlBase,
  CoFormControlBase,
} from './form-control-base';
