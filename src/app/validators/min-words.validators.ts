import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function minWordsValidator(minWords: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value: string = control.value || '';
    const words = value.trim().split(/\s+/).filter(w => w.length > 0);

    if (words.length < minWords) {
      return {
        minWords: {
          actual: words.length,
          min: minWords,
        }
      };
    }

    return null;
  };
}
