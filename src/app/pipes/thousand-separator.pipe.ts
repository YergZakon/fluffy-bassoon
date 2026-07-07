import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
  name: 'thousandSeparator'
})
export class ThousandSeparatorPipe implements PipeTransform {

  transform(value: number | string): string {
    if (typeof value === 'number') {
      return value.toLocaleString('ru-RU')
    } else {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        return num.toLocaleString('ru-RU')
      }
    }
    return value.toString()
  }

}
