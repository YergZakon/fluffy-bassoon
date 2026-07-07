import {Component, OnDestroy, OnInit} from '@angular/core';
import {DictionaryLocalized} from "../../../../models/global.models";
import {LocalizeNameService} from "../../../../services/localize-name.service";
import {ModalService} from "../../../../services/modal.service";
import {Subscription} from "rxjs";

interface FontSizeModel {
  fontSize: string,
  name: DictionaryLocalized
}

@Component({
  selector: 'app-set-font-size',
  templateUrl: './set-font-size.component.html',
  styleUrls: ['./set-font-size.component.scss']
})

export class SetFontSizeComponent implements OnInit, OnDestroy {

  fontSizeList: FontSizeModel[] = [
    {fontSize: '12', name: {id: '0', code: '12', nameRu: 'Очень мелкий', nameKk: 'Өте ұсақ', nameQq: 'Öte ūsaq', status: 1}},
    {fontSize: '13', name: {id: '1', code: '13', nameRu: 'Мелкий', nameKk: 'Ұсақ', nameQq: 'Ūsaq', status: 1}},
    {fontSize: '14', name: {id: '0', code: '14', nameRu: 'Средний', nameKk: 'Орташа', nameQq: 'Ortaşa', status: 1}},
    {fontSize: '16', name: {id: '0', code: '16', nameRu: 'Большой', nameKk: 'Үлкен', nameQq: 'Ülken', status: 1}},
    {fontSize: '18', name: {id: '0', code: '18', nameRu: 'Очень большой', nameKk: 'Өте үлкен', nameQq: 'Öte ülken', status: 1}}
  ]

  currentSize: string | undefined = undefined

  subs: Subscription[] = []

  constructor(
    private modalService: ModalService,
    public localizeNameService: LocalizeNameService
  ) {
  }

  ngOnInit() {
    this.setCurrentFontSize()
    this.initSubscribe()
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe())
  }

  initSubscribe() {
    this.subs.push(
      this.modalService.closeModal$.subscribe({
        next: () => {
          this.setCurrentFontSize()
        }
      })
    )
  }

  setCurrentFontSize(): void {
    this.currentSize = localStorage.getItem('currentFontSize') ?? '14'
  }

  selectSize(fontSize: string) {
    this.currentSize = fontSize
  }

  saveFontSize() {
    localStorage.setItem('currentFontSize', this.currentSize ?? '14')
    this.modalService.closeModal()
  }
}
