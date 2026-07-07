import {Component, OnInit} from '@angular/core';
import {GlobalLoaderService} from "../../services/global-loader.service";
import {ApiService} from "../../services/api/api.service";

@Component({
  selector: 'app-global-loader',
  templateUrl: './global-loader.component.html',
  styleUrls: ['./global-loader.component.scss']
})
export class GlobalLoaderComponent implements OnInit {
  isLoading = false
  isProgress = true
  timer: any
  widthValue = ''

  status: string | 'DataBase' | 'Analog' | 'Position' | 'Wait' = 'DataBase'

  constructor(
    private globalLoaderService: GlobalLoaderService,
    public apiService: ApiService
  ) {
  }

  ngOnInit() {
    this.initSubscription()
  }

  initSubscription() {
    this.globalLoaderService.isLoading$.subscribe({
      next: (res) => {
        setTimeout(() => {
          this.isLoading = res;
        }, 0)
      }
    })

    this.globalLoaderService.isProgressSubject$.subscribe({
      next: (res) => {
        this.isProgress = res
        if (res) {
          this.progressLineAndStatus()
        } else {
          clearInterval(this.timer)
        }
      }
    })
  }

  progressLineAndStatus() {
    let count = 0
    const time = 210000
    const step = 30
    const statusList = localStorage.getItem('locale') === 'kk' ?
      [
        'Жағдайды сипаттаймын',
        'Қолданылатын заңнаманы іздеймін',
        'Тәжірибені талдаймын',
        'Қандай дәлелдер пайдаланылғанын қараймын',
        'Соттың ұстанымын қалыптастырамын',
        'Құқықтық ұстанымды дайындаймын',
        'Ұсынымдарды қалыптастырамын',
        'Мүмкін тәуекелдерді есептеймін'
      ] :
      [
        'Описываю ситуацию',
        'Ищу применимое законодательство',
        'Анализирую практику',
        'Смотрю какие доказательства использовали',
        'Формирую позицию суда',
        'Готовлю правовую позицию',
        'Формирую рекомендации',
        'Вычисляю возможные риски'
      ]
    const period = time / statusList.length

    this.timer = setInterval(() => {
      count = count + step
      if (count < time) {
        this.widthValue = `${(count/time*100).toFixed(1)}%`
        this.status = statusList[Math.floor(count / period)]
      } else {
        count = 0
      }
    }, step)
  }
}
