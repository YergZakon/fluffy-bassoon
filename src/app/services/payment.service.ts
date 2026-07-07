import { Injectable } from '@angular/core';
import {PaymentDetailDto} from "../pages/profile/models/profile.models";
import {environment} from "../../environments/environment";
import {TranslateService} from "@ngx-translate/core";
import {GetUserDataService} from "./get-user-data.service";

declare var halyk: any;

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  isProdMode = environment.production

  constructor(
    private translateService: TranslateService,
    private getUserDataService: GetUserDataService,
  ) { }


  sendPayment(paymentData: PaymentDetailDto) {
    const baseUrl = this.isProdMode ? 'https://client.legalai.kz' : 'http://localhost:4240'
    let locale = 'rus'
    if (this.translateService.currentLang === 'kk') {
      locale = 'kaz'
    }
    const paymentDetail = {
      invoiceId: paymentData.invoiceId,
      invoiceIdAlt: paymentData.invoiceIdAlt,
      backLink: `${baseUrl}/profile/?success=true`,
      failureBackLink: `${baseUrl}/profile/?success=false`,
      postLink: "https://legalai.kz/api/pay/epay/post-link",
      failurePostLink: "https://legalai.kz/api/pay/epay/failure-post-link",
      language: locale,
      description: paymentData.description,
      accountId: "LEGALAI.KZ",
      terminal: paymentData.client.terminal,
      amount: paymentData.amount,
      data: {statement: {name: null, invoiceID: paymentData.invoiceId}},
      currency: "KZT",
      phone: null,
      name: null,
      email: this.getUserDataService.userMail,
      cardSave: false,
      auth: paymentData.auth
    }
    halyk.pay(paymentDetail)
  }
}
