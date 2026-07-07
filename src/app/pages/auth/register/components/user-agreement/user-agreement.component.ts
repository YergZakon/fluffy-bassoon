import {Component, OnDestroy, OnInit} from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {DomSanitizer} from "@angular/platform-browser";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-user-agreement',
  templateUrl: './user-agreement.component.html',
  styleUrls: ['./user-agreement.component.scss']
})
export class UserAgreementComponent implements OnInit, OnDestroy {

  link = this.sanitizer.bypassSecurityTrustResourceUrl('assets/files/user_agreement_ru.pdf')

  subs: Subscription[] = []

  constructor(
    private translateService: TranslateService,
    private sanitizer: DomSanitizer
  ) {
  }

  ngOnInit() {
    this.initLink()
    this.initSubscribe()
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe())
  }

  initSubscribe() {
    this.subs.push(
      this.translateService.onLangChange.subscribe({
        next: () => {
          this.initLink()
        }
      })
    )
  }

  initLink() {
    const link = this.translateService.currentLang === 'ru'
      ? 'assets/files/user_agreement_ru.pdf'
      : 'assets/files/user_agreement_kk.pdf';

    this.link = this.sanitizer.bypassSecurityTrustResourceUrl(link)
  }
}
