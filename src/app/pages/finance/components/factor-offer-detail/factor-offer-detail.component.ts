import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FileSaveService } from '../../../../services/file-save.service';
import { FactorOfferDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-offer-detail',
  templateUrl: './factor-offer-detail.component.html',
  styleUrls: ['./factor-offer-detail.component.scss']
})
export class FactorOfferDetailComponent implements OnInit {
  offer: FactorOfferDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  isSending = false
  isWithdrawing = false
  actionErrorCode: string | null = null
  actionSucceededKey: string | null = null

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
    private fileSaveService: FileSaveService,
  ) {
  }

  ngOnInit() {
    const offerId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!offerId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadOffer(offerId)
  }

  loadOffer(offerId: string) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false
    this.actionErrorCode = null
    this.actionSucceededKey = null

    this.financeDataService.getFactorOffer(offerId).subscribe({
      next: ({ content }) => {
        this.offer = content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  sendOffer() {
    if (!this.offer || this.offer.status !== 'DRAFT') {
      return
    }

    this.isSending = true
    this.actionErrorCode = null
    this.actionSucceededKey = null

    this.financeDataService.sendFactorOffer(this.offer.id).subscribe({
      next: ({ content }) => {
        this.offer = content
        this.isSending = false
        this.actionSucceededKey = 'FACTOR_OFFER_DETAIL.SEND_SUCCESS'
      },
      error: (error) => {
        this.actionErrorCode = this.extractErrorCode(error)
        this.isSending = false
      }
    })
  }

  withdrawOffer() {
    if (!this.offer || (this.offer.status !== 'DRAFT' && this.offer.status !== 'ACTIVE')) {
      return
    }

    this.isWithdrawing = true
    this.actionErrorCode = null
    this.actionSucceededKey = null

    this.financeDataService.withdrawFactorOffer(this.offer.id).subscribe({
      next: ({ content }) => {
        this.offer = content
        this.isWithdrawing = false
        this.actionSucceededKey = 'FACTOR_OFFER_DETAIL.WITHDRAW_SUCCESS'
      },
      error: (error) => {
        this.actionErrorCode = this.extractErrorCode(error)
        this.isWithdrawing = false
      }
    })
  }

  downloadContract() {
    if (!this.offer?.contractStorageFileName) {
      return
    }

    this.financeDataService.downloadFundingApplicationFile(this.offer.contractStorageFileName).subscribe({
      next: (response) => {
        this.fileSaveService.FileSaveOriginalName(response)
      }
    })
  }

  canSend(): boolean {
    return this.offer?.status === 'DRAFT'
  }

  canWithdraw(): boolean {
    return this.offer?.status === 'DRAFT' || this.offer?.status === 'ACTIVE'
  }

  getOfferStatusKey(): string {
    return `FINANCE_OFFER.STATUS_${this.offer?.status || 'DRAFT'}`
  }

  getApplicationStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.offer?.applicationStatus || 'PUBLISHED'}`
  }

  getErrorTranslationKey(code: string | null, fallbackKey: string): string {
    const translationMap: Record<string, string> = {
      FACTOR_ACTIVE_OFFER_ALREADY_EXISTS: 'FACTOR_OFFER_DETAIL.ERROR_CODES.FACTOR_ACTIVE_OFFER_ALREADY_EXISTS',
      FACTOR_OFFER_SEND_NOT_ALLOWED: 'FACTOR_OFFER_DETAIL.ERROR_CODES.FACTOR_OFFER_SEND_NOT_ALLOWED',
      FACTOR_OFFER_WITHDRAW_NOT_ALLOWED: 'FACTOR_OFFER_DETAIL.ERROR_CODES.FACTOR_OFFER_WITHDRAW_NOT_ALLOWED',
      FACTOR_OFFER_VALID_UNTIL_OUT_OF_RANGE: 'FACTOR_OFFER_DETAIL.ERROR_CODES.FACTOR_OFFER_VALID_UNTIL_OUT_OF_RANGE',
      FACTOR_OFFER_APPLICATION_EXPIRED: 'FACTOR_OFFER_DETAIL.ERROR_CODES.FACTOR_OFFER_APPLICATION_EXPIRED',
    }

    return code ? (translationMap[code] || fallbackKey) : fallbackKey
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
