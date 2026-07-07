import { Component, OnInit } from '@angular/core';
import { PageableModelDto } from '../../../../models/global.models';
import { AdminFactorProfileCardDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-factors-list',
  templateUrl: './admin-factors-list.component.html',
  styleUrls: ['./admin-factors-list.component.scss']
})
export class AdminFactorsListComponent implements OnInit {
  factors: AdminFactorProfileCardDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  readonly pageSize = 20
  filters = {
    status: '',
    search: '',
  }

  readonly statuses = [
    'draft',
    'pending_verification',
    'needs_revision',
    'verified',
    'rejected',
    'blocked',
  ]

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadFactors(0)
  }

  loadFactors(page: number) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminFactors({
      page,
      size: this.pageSize,
      status: this.filters.status || undefined,
      search: this.filters.search.trim() || undefined,
    }).subscribe({
      next: (response) => {
        this.factors = response.content || []
        this.pageable = response.pageable || null
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  applyFilters() {
    this.loadFactors(0)
  }

  resetFilters() {
    this.filters = {
      status: '',
      search: '',
    }
    this.loadFactors(0)
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadFactors(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadFactors(this.pageable.page + 1)
  }

  getStatusKey(status?: string): string {
    return `FACTOR_VERIFICATION.STATUSES.${(status || 'draft').toUpperCase()}`
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }
}
