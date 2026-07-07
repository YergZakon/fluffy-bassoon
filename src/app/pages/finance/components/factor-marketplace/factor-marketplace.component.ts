import { Component, OnInit } from '@angular/core';
import {
  FactorMarketplaceApplicationCardDto,
  FactorMarketplaceSort
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-marketplace',
  templateUrl: './factor-marketplace.component.html',
  styleUrls: ['./factor-marketplace.component.scss']
})
export class FactorMarketplaceComponent implements OnInit {
  applications: FactorMarketplaceApplicationCardDto[] = []
  isLoading = true
  hasError = false
  accessDenied = false
  page = 0
  size = 12
  totalPages = 0
  totalElements = 0

  filters = {
    regionCode: '',
    caseStage: '',
    requestedAmountFrom: null as number | null,
    requestedAmountTo: null as number | null,
    sort: 'NEWEST' as FactorMarketplaceSort,
  }

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadApplications()
  }

  loadApplications(resetPage = false) {
    if (resetPage) {
      this.page = 0
    }

    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    const params: {
      page: number
      size: number
      sort: FactorMarketplaceSort
      regionCode?: string
      caseStage?: string
      requestedAmountFrom?: number
      requestedAmountTo?: number
    } = {
      page: this.page,
      size: this.size,
      sort: this.filters.sort,
    }

    if (this.filters.regionCode.trim()) {
      params.regionCode = this.filters.regionCode.trim()
    }
    if (this.filters.caseStage.trim()) {
      params.caseStage = this.filters.caseStage.trim()
    }
    if (this.filters.requestedAmountFrom !== null) {
      params.requestedAmountFrom = this.filters.requestedAmountFrom
    }
    if (this.filters.requestedAmountTo !== null) {
      params.requestedAmountTo = this.filters.requestedAmountTo
    }

    this.financeDataService.getFactorMarketplaceApplications(params).subscribe({
      next: (response) => {
        this.applications = response.content
        this.totalPages = response.pageable?.totalPages || 0
        this.totalElements = response.pageable?.totalElements || 0
        this.isLoading = false
      },
      error: (error) => {
        this.applications = []
        this.isLoading = false
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
      }
    })
  }

  applyFilters() {
    this.loadApplications(true)
  }

  resetFilters() {
    this.filters = {
      regionCode: '',
      caseStage: '',
      requestedAmountFrom: null,
      requestedAmountTo: null,
      sort: 'NEWEST',
    }
    this.loadApplications(true)
  }

  goToPreviousPage() {
    if (this.page <= 0) {
      return
    }

    this.page -= 1
    this.loadApplications()
  }

  goToNextPage() {
    if (this.page + 1 >= this.totalPages) {
      return
    }

    this.page += 1
    this.loadApplications()
  }

  getStatusKey(status?: string): string {
    return `FINANCE_APPLICATION.STATUS_${status || 'PUBLISHED'}`
  }

  hasPagination(): boolean {
    return this.totalPages > 1
  }

  getCurrentPageLabel(): string {
    return `${this.page + 1}`
  }
}
