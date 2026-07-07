import { Component, OnInit } from '@angular/core';
import { FactorOfferDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-offers-list',
  templateUrl: './factor-offers-list.component.html',
  styleUrls: ['./factor-offers-list.component.scss']
})
export class FactorOffersListComponent implements OnInit {
  offers: FactorOfferDto[] = []
  isLoading = true
  hasError = false
  accessDenied = false

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.financeDataService.getFactorOffers().subscribe({
      next: ({ content }) => {
        this.offers = content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  getOfferStatusKey(status?: string): string {
    return `FINANCE_OFFER.STATUS_${status || 'DRAFT'}`
  }

  getApplicationStatusKey(status?: string): string {
    return `FINANCE_APPLICATION.STATUS_${status || 'PUBLISHED'}`
  }
}
