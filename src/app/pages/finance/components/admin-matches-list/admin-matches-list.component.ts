import { Component, OnInit } from '@angular/core';
import { PageableModelDto } from '../../../../models/global.models';
import { AdminMatchCardDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-matches-list',
  templateUrl: './admin-matches-list.component.html',
  styleUrls: ['./admin-matches-list.component.scss']
})
export class AdminMatchesListComponent implements OnInit {
  matches: AdminMatchCardDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  readonly pageSize = 20
  filters = {
    status: '',
    applicationId: '',
    factorProfileId: '',
    search: '',
  }

  readonly statuses = [
    'ACTIVE',
    'COMPLETED',
    'BROKEN',
  ]

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadMatches(0)
  }

  loadMatches(page: number) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminMatches({
      page,
      size: this.pageSize,
      status: this.filters.status || undefined,
      applicationId: this.filters.applicationId.trim() || undefined,
      factorProfileId: this.filters.factorProfileId.trim() || undefined,
      search: this.filters.search.trim() || undefined,
    }).subscribe({
      next: ({ content, pageable }) => {
        this.matches = content || []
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
    this.loadMatches(0)
  }

  resetFilters() {
    this.filters = {
      status: '',
      applicationId: '',
      factorProfileId: '',
      search: '',
    }
    this.loadMatches(0)
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadMatches(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadMatches(this.pageable.page + 1)
  }

  getStatusKey(status?: string): string {
    return `ADMIN_MATCHES.STATUSES.${status || 'UNKNOWN'}`
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }
}
