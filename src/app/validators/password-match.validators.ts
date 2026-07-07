import { AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

export function passwordMatchValidator(password: string, passwordRepeat: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const passwordControl = control.get(password);
    const passwordRepeatControl = control.get(passwordRepeat);

    if (!passwordControl || !passwordRepeatControl) {
      return null;
    }

    if (passwordControl.value !== passwordRepeatControl.value) {
      passwordRepeatControl.setErrors({ notMatch: true });
      return { notMatch: true };
    } else {
      passwordRepeatControl.setErrors(null);
    }

    return null;
  };
}
