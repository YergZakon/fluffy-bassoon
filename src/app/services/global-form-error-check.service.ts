import {Injectable} from '@angular/core';
import {AbstractControl, FormControl, FormGroup} from "@angular/forms";
import {TranslateService} from "@ngx-translate/core";

@Injectable({
  providedIn: 'root'
})
export class GlobalFormErrorCheckService {

  constructor(
    private translateService: TranslateService,
  ) {
  }

  getErrorMessage(controlOrName: AbstractControl | string, form?: FormGroup): string {
    let control: AbstractControl | null;

    if (typeof controlOrName === 'string') {
      control = form?.get(controlOrName) ?? null;
    } else {
      control = controlOrName;
    }

    return this.getErrorFormControlMassage(control as FormControl);
  }

  getErrorFormControlMassage(control: FormControl): string {
    if (control?.touched && control?.hasError('required')) {
      return `${this.translateService.instant('ERROR.REQUIRED')}`
    }
    if (control?.touched && control?.hasError('minlength')) {
      const minLengthError = control.getError('minlength');
      return `${this.translateService.instant('ERROR.MINLENGTH')} ${minLengthError.requiredLength}`;
    }
    if (control?.touched && control?.hasError('maxlength')) {
      const minLengthError = control.getError('maxlength');
      return `${this.translateService.instant('ERROR.MAXLENGTH')} ${minLengthError.requiredLength}`;
    }
    if (control?.touched && control?.hasError('max')) {
      const maxValue = control.getError('max');
      return `${this.translateService.instant('ERROR.MAX_VALUE')} ${maxValue.max}`;
    }
    if (control?.touched && control?.hasError('min')) {
      const maxValue = control.getError('min');
      return `${this.translateService.instant('ERROR.MIN_VALUE')} ${maxValue.min}`;
    }
    if (control?.touched && control?.hasError('passwordMismatch')) {
      return `${this.translateService.instant('ERROR.PASSWORD_MISMATCH')}`;
    }
    if (control?.touched && (control?.hasError('email') || control?.hasError('strictEmail'))) {
      return `${this.translateService.instant('ERROR.EMAIL_ERROR')}`;
    }
    if (control?.touched && control?.hasError('passwordStrength')) {
      return `${this.translateService.instant('ERROR.PASSWORD')}`;
    }
    if (control?.touched && control?.hasError('minWords')) {
      const error = control.getError('minWords');
      return `${this.translateService.instant('ERROR.MIN_WORD')} ${error.min}`;
    }
    if (control?.touched && control?.hasError('iinNotValid')) {
      return `${this.translateService.instant('ERROR.IIN')}`;
    }
    if (control?.touched && control?.hasError('dateError')) {
      return `${this.translateService.instant('ERROR.DATE')}`;
    }
    return '';
  }
}

