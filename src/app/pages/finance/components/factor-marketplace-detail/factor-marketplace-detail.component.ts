import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription, timer } from 'rxjs';
import {
  AdditionalAnalysisRequestDto,
  FactorApplicationAdditionalAnalysisDto,
  FactorMarketplaceApplicationDetailDto
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-marketplace-detail',
  templateUrl: './factor-marketplace-detail.component.html',
  styleUrls: ['./factor-marketplace-detail.component.scss']
})
export class FactorMarketplaceDetailComponent implements OnInit, OnDestroy {
  application: FactorMarketplaceApplicationDetailDto | null = null
  applicationId: string | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  analysisOverview: FactorApplicationAdditionalAnalysisDto | null = null
  analysisLoading = true
  analysisLoadFailed = false
  analysisActionErrorCode: string | null = null
  analysisQuery = ''
  isSubmittingAnalysis = false
  private analysisPollingSubscription: Subscription | null = null

  // Обязательство о неразглашении: разовое согласие (после принятия больше не показывается).
  private static readonly NDA_STORAGE_KEY = 'financeInvestorNdaAccepted'
  ndaAccepted = false

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.ndaAccepted = localStorage.getItem(FactorMarketplaceDetailComponent.NDA_STORAGE_KEY) === 'true'
    this.applicationId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!this.applicationId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadApplication()
    this.loadAdditionalAnalyses()
  }

  ngOnDestroy() {
    this.stopAnalysisPolling()
  }

  private loadApplication() {
    if (!this.applicationId) {
      return
    }

    this.financeDataService.getFactorMarketplaceApplication(this.applicationId).subscribe({
      next: ({ content }) => {
        this.application = content
        this.isLoading = false
      },
      error: (error) => {
        this.isLoading = false
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
      }
    })
  }

  loadAdditionalAnalyses(silent = false) {
    if (!this.applicationId) {
      this.analysisLoading = false
      this.analysisLoadFailed = true
      return
    }

    if (!silent) {
      this.analysisLoading = true
      this.analysisLoadFailed = false
    }

    this.financeDataService.getFactorAdditionalAnalyses(this.applicationId).subscribe({
      next: ({ content }) => {
        this.analysisOverview = content
        this.analysisLoading = false
        this.analysisLoadFailed = false
        this.syncAnalysisPolling()
      },
      error: (error) => {
        if (error?.status === 403) {
          this.accessDenied = true
          this.stopAnalysisPolling()
          return
        }

        if (!silent) {
          this.analysisLoading = false
          this.analysisLoadFailed = true
        }
        this.stopAnalysisPolling()
      }
    })
  }

  submitAdditionalAnalysis() {
    const normalizedQuery = this.analysisQuery.trim()
    if (!this.applicationId || !normalizedQuery || !this.canSubmitAdditionalAnalysis()) {
      return
    }

    this.isSubmittingAnalysis = true
    this.analysisActionErrorCode = null

    this.financeDataService.createFactorAdditionalAnalysis(this.applicationId, { query: normalizedQuery }).subscribe({
      next: () => {
        this.analysisQuery = ''
        this.isSubmittingAnalysis = false
        if (this.application && (this.application.status === 'PUBLISHED' || this.application.status === 'OFFERS_RECEIVED')) {
          this.application.status = 'ADDITIONAL_ANALYSIS_IN_PROGRESS'
        }
        this.loadAdditionalAnalyses()
      },
      error: (error) => {
        this.isSubmittingAnalysis = false
        this.analysisActionErrorCode = error?.error?.code || 'FACTOR_ADDITIONAL_ANALYSIS_GENERIC_ERROR'
      }
    })
  }

  canSubmitAdditionalAnalysis(): boolean {
    return !!this.applicationId
      && !!this.analysisOverview
      && !this.analysisLoading
      && !this.analysisLoadFailed
      && !this.isSubmittingAnalysis
      && !!this.analysisQuery.trim()
      && !this.analysisOverview.hasUnfinishedRequest
      && this.analysisOverview.remainingCount > 0
  }

  // NDA показывается один раз перед просмотром заявки инвестором.
  showNda(): boolean {
    return !this.ndaAccepted && !this.isLoading && !this.hasError && !this.accessDenied
  }

  acceptNda() {
    this.ndaAccepted = true
    localStorage.setItem(FactorMarketplaceDetailComponent.NDA_STORAGE_KEY, 'true')
  }

  getStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.application?.status || 'PUBLISHED'}`
  }

  getRiskItems(): string[] {
    return this.application?.risks || []
  }

  getRelevantCases(): string[] {
    return this.application?.relevantCases || []
  }

  getDocuments() {
    return this.application?.documents || []
  }

  getAdditionalAnalysisItems(): AdditionalAnalysisRequestDto[] {
    return this.analysisOverview?.items || []
  }

  getAdditionalAnalysisStatusKey(status?: string): string {
    return `FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_STATUS_${status || 'QUEUED'}`
  }

  getAdditionalAnalysisErrorKey(): string {
    switch (this.analysisActionErrorCode) {
      case 'FACTOR_ADDITIONAL_ANALYSIS_ALREADY_IN_PROGRESS':
        return 'FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_ERROR_IN_PROGRESS'
      case 'FACTOR_ADDITIONAL_ANALYSIS_LIMIT_REACHED':
        return 'FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_ERROR_LIMIT'
      case 'FACTOR_ADDITIONAL_ANALYSIS_QUERY_REQUIRED':
        return 'FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_ERROR_QUERY_REQUIRED'
      case 'FACTOR_ADDITIONAL_ANALYSIS_QUERY_TOO_LONG':
        return 'FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_ERROR_QUERY_TOO_LONG'
      default:
        return 'FACTOR_MARKETPLACE_DETAIL.ADDITIONAL_ANALYSIS_ERROR_GENERIC'
    }
  }

  trackByAnalysisId(index: number, item: AdditionalAnalysisRequestDto): string {
    return item.id || index.toString()
  }

  private syncAnalysisPolling() {
    if (this.analysisOverview?.hasUnfinishedRequest) {
      this.startAnalysisPolling()
      return
    }
    this.stopAnalysisPolling()
  }

  private startAnalysisPolling() {
    if (this.analysisPollingSubscription || !this.applicationId) {
      return
    }

    this.analysisPollingSubscription = timer(5000, 5000).subscribe(() => {
      this.loadAdditionalAnalyses(true)
    })
  }

  private stopAnalysisPolling() {
    this.analysisPollingSubscription?.unsubscribe()
    this.analysisPollingSubscription = null
  }
}
