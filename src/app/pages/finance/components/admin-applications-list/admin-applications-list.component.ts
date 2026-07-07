import { Component, OnInit } from '@angular/core';
import { PageableModelDto } from '../../../../models/global.models';
import { AdminFundingApplicationCardDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-applications-list',
  templateUrl: './admin-applications-list.component.html',
  styleUrls: ['./admin-applications-list.component.scss']
})
export class AdminApplicationsListComponent implements OnInit {
  applications: AdminFundingApplicationCardDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  readonly pageSize = 20
  filters = {
    status: '',
    caseStage: '',
    regionCode: '',
    search: '',
  }

  readonly statuses = [
    'DRAFT',
    'PUBLISHED',
    'UNDER_REVIEW',
    'ADDITIONAL_ANALYSIS_IN_PROGRESS',
    'OFFERS_RECEIVED',
    'MATCHED',
    'COMPLETED',
    'CANCELLED',
    'EXPIRED',
  ]

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadApplications(0)
  }

  loadApplications(page: number) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminApplications({
      page,
      size: this.pageSize,
      status: this.filters.status || undefined,
      caseStage: this.filters.caseStage.trim() || undefined,
      regionCode: this.filters.regionCode.trim() || undefined,
      search: this.filters.search.trim() || undefined,
    }).subscribe({
      next: ({ content, pageable }) => {
        this.applications = content || []
        this.pageable = pageable || null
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
    this.loadApplications(0)
  }

  resetFilters() {
    this.filters = {
      status: '',
      caseStage: '',
      regionCode: '',
      search: '',
    }
    this.loadApplications(0)
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadApplications(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadApplications(this.pageable.page + 1)
  }

  getStatusKey(status?: string): string {
    return `ADMIN_APPLICATIONS.STATUSES.${status || 'UNKNOWN'}`
  }

  humanizeCode(value?: string): string {
    return value ? value.replace(/_/g, ' ') : '-'
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }
}
