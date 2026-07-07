import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { PageableModelDto } from '../../../../models/global.models';
import { AdminEmailDeliveryDto, AdminEmailDeliverySort, AdminEmailDeliverySummaryDto, NotificationRecipientRole } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-email-deliveries',
  templateUrl: './admin-email-deliveries.component.html',
  styleUrls: ['./admin-email-deliveries.component.scss']
})
export class AdminEmailDeliveriesComponent implements OnInit {
  summary: AdminEmailDeliverySummaryDto | null = null
  summaryLoading = true
  summaryError = false
  deliveries: AdminEmailDeliveryDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  retryingDeliveryId: string | null = null
  retryingSelected = false
  selectedDeliveryIds: string[] = []
  readonly pageSize = 20
  filters = {
    status: '',
    recipientRole: '',
    type: '',
    failureReasonCode: '',
    hasFailureReason: false,
    onlyRetryable: false,
    onlyStaleProcessing: false,
    onlyRecoverable: false,
    updatedWithinHours: null as number | null,
    sort: 'NEWEST' as AdminEmailDeliverySort,
  }

  readonly statuses = [
    'QUEUED',
    'PROCESSING',
    'DELIVERED',
    'FAILED',
    'SUPPRESSED',
  ]

  readonly recipientRoles: NotificationRecipientRole[] = ['USER', 'FACTOR', 'ADMIN']

  readonly types = [
    'APPLICATION_PUBLISHED',
    'APPLICATION_DEADLINE_REMINDER',
    'ADDITIONAL_ANALYSIS_COMPLETED',
    'OFFER_RECEIVED',
    'OFFER_DEADLINE_REMINDER',
    'OFFER_EXPIRED',
    'OFFER_ACCEPTED',
    'MATCH_CREATED',
    'APPLICATION_EXPIRED',
    'MATCH_COMPLETED',
    'MATCH_BROKEN',
  ]

  readonly failureReasonCodes = [
    'RECIPIENT_EMAIL_MISSING',
    'EMAIL_CONTENT_INVALID',
    'MAIL_SEND_FAILED',
    'DISPATCH_UNEXPECTED_ERROR',
  ]

  readonly sorts: AdminEmailDeliverySort[] = [
    'NEWEST',
    'LAST_UPDATED',
    'FAILURE_REASON',
    'OLDEST',
  ]

  constructor(
    private financeDataService: FinanceDataService,
    private router: Router,
    private toastr: ToastrService,
    private translateService: TranslateService,
  ) {
  }

  ngOnInit() {
    this.loadSummary()
    this.loadDeliveries(0)
  }

  loadSummary() {
    this.summaryLoading = true
    this.summaryError = false

    this.financeDataService.getAdminEmailDeliverySummary().subscribe({
      next: (response) => {
        this.summary = response.content || null
        this.summaryLoading = false
      },
      error: (error) => {
        this.summary = null
        this.summaryLoading = false
        this.summaryError = error?.status !== 403
      }
    })
  }

  loadDeliveries(page: number) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminEmailDeliveries({
      page,
      size: this.pageSize,
      status: this.filters.status || undefined,
      recipientRole: this.filters.recipientRole || undefined,
      type: this.filters.type || undefined,
      failureReasonCode: this.filters.failureReasonCode || undefined,
      hasFailureReason: this.filters.hasFailureReason ? true : undefined,
      onlyRetryable: this.filters.onlyRetryable ? true : undefined,
      onlyStaleProcessing: this.filters.onlyStaleProcessing ? true : undefined,
      onlyRecoverable: this.filters.onlyRecoverable ? true : undefined,
      updatedWithinHours: this.filters.updatedWithinHours ?? undefined,
      sort: this.filters.sort,
    }).subscribe({
      next: (response) => {
        this.deliveries = response.content || []
        this.pageable = response.pageable || null
        const visibleRecoverableIds = this.getRecoverableDeliveryIds()
        this.selectedDeliveryIds = this.selectedDeliveryIds.filter((id) => visibleRecoverableIds.includes(id))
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
    this.loadDeliveries(0)
  }

  resetFilters() {
    this.filters = {
      status: '',
      recipientRole: '',
      type: '',
      failureReasonCode: '',
      hasFailureReason: false,
      onlyRetryable: false,
      onlyStaleProcessing: false,
      onlyRecoverable: false,
      updatedWithinHours: null,
      sort: 'NEWEST',
    }
    this.loadDeliveries(0)
  }

  applyRecentQuickFilter(mode: 'recoverable' | 'failed' | 'suppressed' | 'staleProcessing') {
    const recentWindowHours = this.summary?.recentWindowHours
    if (!recentWindowHours) {
      return
    }

    const nextFilters: typeof this.filters = {
      status: '',
      recipientRole: '',
      type: '',
      failureReasonCode: '',
      hasFailureReason: false,
      onlyRetryable: false,
      onlyStaleProcessing: false,
      onlyRecoverable: false,
      updatedWithinHours: recentWindowHours,
      sort: 'LAST_UPDATED',
    }

    if (mode === 'recoverable') {
      nextFilters.onlyRecoverable = true
    }
    else if (mode === 'failed') {
      nextFilters.status = 'FAILED'
    }
    else if (mode === 'suppressed') {
      nextFilters.status = 'SUPPRESSED'
    }
    else if (mode === 'staleProcessing') {
      nextFilters.onlyStaleProcessing = true
    }

    this.filters = nextFilters
    this.loadDeliveries(0)
  }

  openEntity(delivery: AdminEmailDeliveryDto) {
    if (!delivery.deepLink) {
      return
    }

    this.router.navigateByUrl(delivery.deepLink)
  }

  retryEmailDelivery(delivery: AdminEmailDeliveryDto) {
    if (!delivery.id || !this.isRecoverable(delivery) || this.retryingDeliveryId || this.retryingSelected) {
      return
    }

    const currentPage = this.pageable?.page || 0
    this.retryingDeliveryId = delivery.id

    this.financeDataService.retryAdminEmailDelivery(delivery.id).subscribe({
      next: () => {
        const title = this.translateService.instant('ADMIN_EMAIL_DELIVERIES.RETRY_SUCCESS_TITLE')
        const description = this.translateService.instant('ADMIN_EMAIL_DELIVERIES.RETRY_SUCCESS_DESCRIPTION')
        this.toastr.success(description, title)
        this.retryingDeliveryId = null
        this.selectedDeliveryIds = this.selectedDeliveryIds.filter((id) => id !== delivery.id)
        this.loadSummary()
        this.loadDeliveries(currentPage)
      },
      error: () => {
        this.retryingDeliveryId = null
      }
    })
  }

  retrySelectedDeliveries() {
    const ids = this.selectedDeliveryIds.filter((id) => this.getRecoverableDeliveryIds().includes(id))
    if (!ids.length || this.retryingSelected || this.retryingDeliveryId) {
      return
    }

    const currentPage = this.pageable?.page || 0
    this.retryingSelected = true

    this.financeDataService.retryAdminEmailDeliveries(ids).subscribe({
      next: (response) => {
        const result = response.content
        const title = this.translateService.instant('ADMIN_EMAIL_DELIVERIES.RETRY_BATCH_TITLE')
        const description = this.translateService.instant('ADMIN_EMAIL_DELIVERIES.RETRY_BATCH_DESCRIPTION', {
          requeued: result?.requeuedCount || 0,
          skipped: result?.skippedCount || 0,
        })
        this.toastr.success(description, title)
        this.retryingSelected = false
        this.selectedDeliveryIds = []
        this.loadSummary()
        this.loadDeliveries(currentPage)
      },
      error: () => {
        this.retryingSelected = false
      }
    })
  }

  toggleDeliverySelection(deliveryId?: string) {
    if (!deliveryId || this.retryingSelected || this.retryingDeliveryId) {
      return
    }

    if (this.selectedDeliveryIds.includes(deliveryId)) {
      this.selectedDeliveryIds = this.selectedDeliveryIds.filter((id) => id !== deliveryId)
      return
    }

    this.selectedDeliveryIds = [...this.selectedDeliveryIds, deliveryId]
  }

  toggleVisibleRetryableSelection() {
    if (this.retryingSelected || this.retryingDeliveryId) {
      return
    }

    const visibleRecoverableIds = this.getRecoverableDeliveryIds()
    if (!visibleRecoverableIds.length) {
      return
    }

    if (this.areAllVisibleRetryableSelected()) {
      this.selectedDeliveryIds = this.selectedDeliveryIds.filter((id) => !visibleRecoverableIds.includes(id))
      return
    }

    this.selectedDeliveryIds = Array.from(new Set([...this.selectedDeliveryIds, ...visibleRecoverableIds]))
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadDeliveries(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadDeliveries(this.pageable.page + 1)
  }

  getRoleKey(role?: string): string {
    return `ADMIN_EMAIL_DELIVERIES.ROLES.${role || 'UNKNOWN'}`
  }

  getStatusKey(status?: string): string {
    return `ADMIN_EMAIL_DELIVERIES.STATUSES.${status || 'UNKNOWN'}`
  }

  getTypeKey(type?: string): string {
    return `NOTIFICATION_CENTER.TYPES.${type || 'UNKNOWN'}`
  }

  getReasonCodeKey(code?: string): string {
    return `ADMIN_EMAIL_DELIVERIES.REASON_CODES.${code || 'UNKNOWN'}`
  }

  getSortKey(sort?: string): string {
    return `ADMIN_EMAIL_DELIVERIES.SORTS.${sort || 'NEWEST'}`
  }

  getStatusBadgeClass(status?: string): string {
    switch (status) {
      case 'DELIVERED':
        return 'admin-email-deliveries__badge--success'
      case 'FAILED':
        return 'admin-email-deliveries__badge--danger'
      case 'SUPPRESSED':
        return 'admin-email-deliveries__badge--muted'
      case 'PROCESSING':
        return 'admin-email-deliveries__badge--warning'
      default:
        return ''
    }
  }

  getSummaryCards(): Array<{ key: string; value: number; tone?: 'success' | 'warning' | 'danger' | 'muted' | 'accent' }> {
    if (!this.summary) {
      return []
    }

    return [
      { key: 'TOTAL', value: this.summary.totalCount },
      { key: 'QUEUED', value: this.summary.queuedCount, tone: 'warning' },
      { key: 'PROCESSING', value: this.summary.processingCount, tone: 'warning' },
      { key: 'STALE_PROCESSING', value: this.summary.staleProcessingCount, tone: 'danger' },
      { key: 'FAILED', value: this.summary.failedCount, tone: 'danger' },
      { key: 'SUPPRESSED', value: this.summary.suppressedCount, tone: 'muted' },
      { key: 'DELIVERED', value: this.summary.deliveredCount, tone: 'success' },
      { key: 'RECOVERABLE', value: this.summary.recoverableCount, tone: 'accent' },
    ]
  }

  getRecentSummaryCards(): Array<{
    key: string
    value: number
    tone?: 'success' | 'warning' | 'danger' | 'muted' | 'accent'
    quickFilter: 'recoverable' | 'failed' | 'suppressed' | 'staleProcessing'
  }> {
    if (!this.summary) {
      return []
    }

    return [
      { key: 'RECOVERABLE', value: this.summary.recentRecoverableCount, tone: 'danger', quickFilter: 'recoverable' },
      { key: 'FAILED', value: this.summary.recentFailedCount, tone: 'danger', quickFilter: 'failed' },
      { key: 'SUPPRESSED', value: this.summary.recentSuppressedCount, tone: 'muted', quickFilter: 'suppressed' },
      { key: 'STALE_PROCESSING', value: this.summary.recentStaleProcessingCount, tone: 'warning', quickFilter: 'staleProcessing' },
      { key: 'UPDATED', value: this.summary.recentUpdatedCount, tone: 'accent', quickFilter: 'recoverable' },
    ]
  }

  getSummaryCardClass(tone?: string): string {
    switch (tone) {
      case 'success':
        return 'admin-email-deliveries__summary-card--success'
      case 'warning':
        return 'admin-email-deliveries__summary-card--warning'
      case 'danger':
        return 'admin-email-deliveries__summary-card--danger'
      case 'muted':
        return 'admin-email-deliveries__summary-card--muted'
      case 'accent':
        return 'admin-email-deliveries__summary-card--accent'
      default:
        return ''
    }
  }

  getSummaryLabelKey(key: string): string {
    return `ADMIN_EMAIL_DELIVERIES.SUMMARY.${key}`
  }

  getRecentSummaryLabelKey(key: string): string {
    return `ADMIN_EMAIL_DELIVERIES.RECENT_SUMMARY.${key}`
  }

  isStaleProcessing(delivery: AdminEmailDeliveryDto): boolean {
    return delivery.status === 'PROCESSING' && !!delivery.staleProcessing
  }

  isRetryable(delivery: AdminEmailDeliveryDto): boolean {
    return delivery.status === 'FAILED' || delivery.status === 'SUPPRESSED'
  }

  isRecoverable(delivery: AdminEmailDeliveryDto): boolean {
    return this.isRetryable(delivery) || this.isStaleProcessing(delivery)
  }

  isSelected(deliveryId?: string): boolean {
    return !!deliveryId && this.selectedDeliveryIds.includes(deliveryId)
  }

  getSelectedCount(): number {
    return this.selectedDeliveryIds.length
  }

  hasSelectedDeliveries(): boolean {
    return this.getSelectedCount() > 0
  }

  areAllVisibleRetryableSelected(): boolean {
    const visibleRecoverableIds = this.getRecoverableDeliveryIds()
    return !!visibleRecoverableIds.length && visibleRecoverableIds.every((id) => this.selectedDeliveryIds.includes(id))
  }

  getRecoverableDeliveryIds(): string[] {
    return this.deliveries
      .filter((delivery) => this.isRecoverable(delivery) && !!delivery.id)
      .map((delivery) => delivery.id)
  }

  trackByDeliveryId(index: number, delivery: AdminEmailDeliveryDto): string {
    return delivery.id || index.toString()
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

  getPayloadItems(delivery: AdminEmailDeliveryDto): Array<{ key: string; value: any }> {
    return Object.entries(delivery.params || {}).map(([key, value]) => ({ key, value }))
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }
}
