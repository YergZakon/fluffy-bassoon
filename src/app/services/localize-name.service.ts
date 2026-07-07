import { Injectable } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {DictionaryLocalized} from "../models/global.models";

@Injectable({
  providedIn: 'root'
})
export class LocalizeNameService {

  localeName = localStorage.getItem('locale') ?? 'ru'

  constructor(
    private translateService: TranslateService
  ) {
    this.translateService.onLangChange.subscribe({
      next: () => {
        this.localeName = this.translateService.currentLang
      }
    })
  }

  getLocalizeName(item: DictionaryLocalized | any): string {
    if (item) {
      const localizedName: string = `name${this.localeName[0].toUpperCase() + this.localeName.slice(1)}`
      if (localizedName in item) {
        return item[localizedName]
      }
    }
    return ''
  }
}
