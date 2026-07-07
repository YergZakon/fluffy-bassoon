import { Injectable } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";

@Injectable({
  providedIn: 'root'
})
export class LeftDaysService {

  constructor(
    private translateService: TranslateService
  ) { }

  getLeftDays(start: string, end: string): string {
    const startDay = this.parseDate(start)
    const endDay = this.parseDate(end)
    const diffTime = endDay.getTime() - startDay.getTime()

    return `${Math.ceil(diffTime / (1000 * 60 * 60 * 24)).toString()}`
  }

  parseDate(dateString: string): Date {
    const parts = dateString.split('.')
    const day = parseInt(parts[0], 10)
    const month = parseInt(parts[1], 10) - 1
    const year = parseInt(parts[2], 10)
    return new Date(year, month, day)
  }
}
