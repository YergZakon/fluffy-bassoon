import {Component, ElementRef, HostListener, OnInit, ViewChild} from '@angular/core';
import {TranslateService} from "@ngx-translate/core";

@Component({
  selector: 'app-lang-select',
  templateUrl: './lang-select.component.html',
  styleUrls: ['./lang-select.component.scss']
})
export class LangSelectComponent implements OnInit {
  @ViewChild('selectList') selectList!: ElementRef

  isOpenSelect = false

  currentLang = ''

  constructor(
    private translateService: TranslateService,
  ) {
  }

  ngOnInit() {
    this.initLang()
  }

  selectLang(lang: string) {
    this.translateService.use(lang)
    localStorage.setItem('locale', lang)
    this.initLang()
  }

  initLang() {
    if (localStorage.getItem('locale') === 'ru') {
      this.currentLang = 'Русский'
    }
    if (localStorage.getItem('locale') === 'kk') {
      this.currentLang = 'Қазақша'
    }
    this.isOpenSelect = false
  }

  openSelect(event: MouseEvent) {
    event.stopPropagation();
    this.isOpenSelect = true
  }

  @HostListener('document:click', ['$event'])
  DocumentClick(event: Event) {
    if (!this.selectList.nativeElement.contains(event.target) && this.isOpenSelect) {
      this.isOpenSelect = false
    }
  }

}
