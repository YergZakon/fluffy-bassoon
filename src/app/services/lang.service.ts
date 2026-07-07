import {Injectable} from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {environment} from "../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class LangService {

  public currentLang = localStorage.getItem('locale') || 'ru';

  constructor(
    private translateService: TranslateService,
  ) {
  }

  toggleLang() {
    if (this.currentLang === 'ru') {
      this.currentLang = 'kk'
      this.setLang(this.currentLang)
    } else {
      this.currentLang = 'ru'
      this.setLang(this.currentLang)
    }
  }

  setLang(lang: string) {
    this.translateService.use(lang)
    localStorage.setItem('locale', lang)
  }

  getCurrentLang() {
    return this.translateService.currentLang || environment.defaultLocale
  }
}
