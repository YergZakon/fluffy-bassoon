import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function dateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value || '').trim();

    // Если пусто — не считаем это ошибкой (отдельно можно добавить required)
    if (!value) return null;

    // Проверяем формат dd.MM.yyyy
    const regex = /^(\d{2})\.(\d{2})\.(\d{4})$/;
    const match = value.match(regex);
    if (!match) return { dateError: true };

    const day = +match[1];
    const month = +match[2];
    const year = +match[3];

    // Проверяем месяц
    if (month < 1 || month > 12) return { dateError: true };

    // Определяем количество дней в месяце
    const daysInMonth = new Date(year, month, 0).getDate();

    // Проверяем день
    if (day < 1 || day > daysInMonth) return { dateError: true };

    return null; // Всё ок
  };
}
