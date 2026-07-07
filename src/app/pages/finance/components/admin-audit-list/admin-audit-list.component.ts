import { Component, OnInit } from '@angular/core';
import { PageableModelDto } from '../../../../models/global.models';
import { AuditLogDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-audit-list',
  templateUrl: './admin-audit-list.component.html',
  styleUrls: ['./admin-audit-list.component.scss']
})
export class AdminAuditListComponent implements OnInit {
  logs: AuditLogDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  readonly pageSize = 20
  filters = {
    entityType: '',
    action: '',
    actorRole: '',
    actorEmail: '',
  }

  readonly entityTypes = [
    'FACTOR_PROFILE',
    'FUNDING_APPLICATION',
    'ADDITIONAL_ANALYSIS_REQUEST',
    'OFFER',
    'MATCH',
    'NOTIFICATION',
    'SYSTEM_SETTING',
  ]

  readonly actions = [
    'FACTOR_PROFILE_SUBMITTED',
    'FACTOR_PROFILE_APPROVED',
    'FACTOR_PROFILE_REVISION_REQUESTED',
    'FACTOR_PROFILE_REJECTED',
    'FACTOR_PROFILE_BLOCKED',
    'APPLICATION_PUBLISHED',
    'APPLICATION_CANCELLED',
    'ADDITIONAL_ANALYSIS_REQUESTED',
    'ADDITIONAL_ANALYSIS_COMPLETED',
    'ADDITIONAL_ANALYSIS_FAILED',
    'APPLICATION_EXPIRED',
    'OFFER_SENT',
    'OFFER_EXPIRED',
    'OFFER_WITHDRAWN',
    'OFFER_ACCEPTED',
    'MATCH_CREATED',
    'MATCH_COMPLETED',
    'MATCH_BROKEN',
    'NOTIFICATION_REQUEUED',
    'SYSTEM_SETTING_UPDATED',
  ]

  readonly actorRoles = [
    'USER',
    'FACTOR',
    'ADMIN',
    'SYSTEM',
  ]

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadAudit(0)
  }

  loadAudit(page: number) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminAudit({
      page,
      size: this.pageSize,
      entityType: this.filters.entityType || undefined,
      action: this.filters.action || undefined,
      actorRole: this.filters.actorRole || undefined,
      actorEmail: this.filters.actorEmail || undefined,
    }).subscribe({
      next: (response) => {
        this.logs = response.content || []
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
    this.loadAudit(0)
  }

  resetFilters() {
    this.filters = {
      entityType: '',
      action: '',
      actorRole: '',
      actorEmail: '',
    }
    this.loadAudit(0)
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadAudit(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadAudit(this.pageable.page + 1)
  }

  getEntityTypeKey(type?: string): string {
    return `ADMIN_AUDIT.ENTITY_TYPES.${type || 'UNKNOWN'}`
  }

  getActionKey(action?: string): string {
    return `ADMIN_AUDIT.ACTIONS.${action || 'UNKNOWN'}`
  }

  getActorRoleKey(role?: string): string {
    return `ADMIN_AUDIT.ROLES.${role || 'UNKNOWN'}`
  }

  trackByLogId(index: number, log: AuditLogDto): string {
    return log.id || index.toString()
  }

  formatPayloadValue(value: any): string {
    if (value === undefined || value === null) {
      return '-'
    }
    if (typeof value === 'string') {
      return value
    }
    if (typeof value === 'number' || typeof value === 'boolean') {
      return value.toString()
    }

    return JSON.stringify(value)
  }

  getPayloadItems(log: AuditLogDto): Array<{ key: string; value: any }> {
    return Object.entries(log.payload || {}).map(([key, value]) => ({ key, value }))
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }
}
