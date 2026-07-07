import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FileSaveService } from '../../../../services/file-save.service';
import { UserOfferDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-user-offer-detail',
  templateUrl: './user-offer-detail.component.html',
  styleUrls: ['./user-offer-detail.component.scss']
})
export class UserOfferDetailComponent implements OnInit {
  offer: UserOfferDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  acceptStepOpened = false
  acceptConfirmed = false
  isAccepting = false
  acceptErrorCode: string | null = null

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

  private loadOffer(offerId: string) {
    this.financeDataService.getUserOffer(offerId).subscribe({
      next: ({ content }) => {
        this.offer = content
        this.resetAcceptState()
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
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

  getOfferStatusKey(): string {
    return `FINANCE_OFFER.STATUS_${this.offer?.status || 'ACTIVE'}`
  }

  getApplicationStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.offer?.applicationStatus || 'PUBLISHED'}`
  }

  canAcceptOffer(): boolean {
    return this.offer?.status === 'ACTIVE'
  }

  openAcceptConfirmation() {
    if (!this.canAcceptOffer()) {
      return
    }

    this.acceptStepOpened = true
    this.acceptConfirmed = false
    this.acceptErrorCode = null
  }

  cancelAcceptConfirmation() {
    if (this.isAccepting) {
      return
    }

    this.resetAcceptState()
  }

  toggleAcceptConfirmation(event: Event) {
    this.acceptConfirmed = !!(event.target as HTMLInputElement | null)?.checked
  }

  acceptOffer() {
    if (!this.offer || !this.acceptConfirmed || this.isAccepting) {
      return
    }

    this.isAccepting = true
    this.acceptErrorCode = null

    this.financeDataService.acceptUserOffer(this.offer.id).subscribe({
      next: ({ content }) => {
        this.offer = content
        this.resetAcceptState()
      },
      error: (error) => {
        this.isAccepting = false
        this.acceptErrorCode = error?.error?.code || null
      }
    })
  }

  getAcceptErrorKey(): string {
    switch (this.acceptErrorCode) {
      case 'USER_OFFER_ALREADY_ACCEPTED':
        return 'USER_OFFER_DETAIL.ACCEPT_ERROR_ALREADY_ACCEPTED'
      case 'USER_OFFER_EXPIRED':
        return 'USER_OFFER_DETAIL.ACCEPT_ERROR_EXPIRED'
      case 'USER_OFFER_ACCEPT_NOT_ALLOWED':
        return 'USER_OFFER_DETAIL.ACCEPT_ERROR_NOT_ALLOWED'
      default:
        return 'USER_OFFER_DETAIL.ACCEPT_ERROR_GENERIC'
    }
  }

  hasDisclosedContacts(): boolean {
    return !!(
      this.offer?.disclosedFactorCompanyName
      || this.offer?.disclosedFactorEmail
      || this.offer?.disclosedFactorContactPersonName
      || this.offer?.disclosedFactorContactPersonPhone
    )
  }

  private resetAcceptState() {
    this.acceptStepOpened = false
    this.acceptConfirmed = false
    this.isAccepting = false
    this.acceptErrorCode = null
  }
}
