import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FundingApplicationDto, UserOfferDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-user-offers-comparison',
  templateUrl: './user-offers-comparison.component.html',
  styleUrls: ['./user-offers-comparison.component.scss']
})
export class UserOffersComparisonComponent implements OnInit {
  application: FundingApplicationDto | null = null
  offers: UserOfferDto[] = []
  isLoading = true
  hasError = false
  accessDenied = false

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    const applicationId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!applicationId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    forkJoin({
      applicationResponse: this.financeDataService.getFundingApplication(applicationId),
      offersResponse: this.financeDataService.getUserApplicationOffers(applicationId),
    }).subscribe({
      next: ({ applicationResponse, offersResponse }) => {
        this.application = applicationResponse.content
        this.offers = offersResponse.content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  getApplicationStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.application?.status || 'PUBLISHED'}`
  }

  getOfferStatusKey(status?: string): string {
    return `FINANCE_OFFER.STATUS_${status || 'ACTIVE'}`
  }

  getConditionsPreview(value?: string): string {
    if (!value) {
      return ''
    }

    return value.length > 220
      ? `${value.slice(0, 219).trim()}...`
      : value
  }
}
