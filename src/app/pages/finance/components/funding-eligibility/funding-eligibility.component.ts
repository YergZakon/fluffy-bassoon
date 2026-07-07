import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FundingEligibilityDto } from '../../../request/models/request.models';
import { RequestDataService } from '../../../request/services/request-data.service';

@Component({
  selector: 'app-funding-eligibility',
  templateUrl: './funding-eligibility.component.html',
  styleUrls: ['./funding-eligibility.component.scss']
})
export class FundingEligibilityComponent implements OnInit {
  chatId: number | null = null
  eligibility: FundingEligibilityDto | null = null
  isLoading = true
  hasError = false
  hasRebuildError = false
  isRebuilding = false

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private requestDataService: RequestDataService,
  ) {
  }

  ngOnInit() {
    const chatIdParam = this.activatedRoute.snapshot.paramMap.get('chatId')
    this.chatId = chatIdParam ? Number(chatIdParam) : null

    if (!this.chatId || Number.isNaN(this.chatId)) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadEligibility()
  }

  loadEligibility() {
    if (!this.chatId) {
      return
    }

    this.isLoading = true
    this.hasError = false
    this.hasRebuildError = false

    this.requestDataService.getFundingEligibility(this.chatId).subscribe({
      next: ({ content }) => {
        this.eligibility = content
        this.isLoading = false
        this.isRebuilding = false
      },
      error: () => {
        this.eligibility = null
        this.hasError = true
        this.isLoading = false
        this.isRebuilding = false
      }
    })
  }

  rebuildAnalysis() {
    if (!this.chatId || this.isRebuilding) {
      return
    }

    this.isRebuilding = true
    this.hasRebuildError = false

    this.requestDataService.rebuildAnalysisSnapshot(this.chatId).subscribe({
      next: () => {
        this.loadEligibility()
      },
      error: () => {
        this.isRebuilding = false
        this.hasRebuildError = true
      }
    })
  }

  openApplication() {
    // Demo-режим: заявку может подать любой (eligibility-гейт снят на dev,
    // backend flag finance.eligibility.enforce=false). Достаточно chatId.
    if (!this.chatId) {
      return
    }

    this.router.navigate(['/funding/applications/create', this.chatId])
  }

  // Кнопка «подать заявку» доступна только когда анализ показал достаточную
  // вероятность выигрыша (eligibilityStatus === ELIGIBLE). При INCOMPLETE/NOT_ELIGIBLE
  // пользователю показывается пояснение вместо кнопки.
  canApply(): boolean {
    return this.eligibility?.eligibilityStatus === 'ELIGIBLE'
  }

  getHeroToneClass(): string {
    if (!this.eligibility || this.eligibility.eligibilityStatus === 'FAILED') {
      return 'funding-eligibility__hero--danger'
    }

    switch (this.eligibility.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'funding-eligibility__hero--success'
      case 'NOT_ELIGIBLE':
        return 'funding-eligibility__hero--warning'
      default:
        return 'funding-eligibility__hero--neutral'
    }
  }

  getStatusTitleKey(): string {
    if (!this.eligibility) {
      return 'FINANCE.STATUS_ERROR_TITLE'
    }

    switch (this.eligibility.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'FINANCE.STATUS_ELIGIBLE_TITLE'
      case 'NOT_ELIGIBLE':
        return 'FINANCE.STATUS_NOT_ELIGIBLE_TITLE'
      case 'INCOMPLETE':
        return 'FINANCE.STATUS_INCOMPLETE_TITLE'
      default:
        return 'FINANCE.STATUS_ERROR_TITLE'
    }
  }

  getStatusDescriptionKey(): string {
    if (!this.eligibility) {
      return 'FINANCE.STATUS_ERROR_DESCRIPTION'
    }

    switch (this.eligibility.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'FINANCE.STATUS_ELIGIBLE_DESCRIPTION'
      case 'NOT_ELIGIBLE':
        return 'FINANCE.STATUS_NOT_ELIGIBLE_DESCRIPTION'
      case 'INCOMPLETE':
        return 'FINANCE.STATUS_INCOMPLETE_DESCRIPTION'
      default:
        return 'FINANCE.STATUS_ERROR_DESCRIPTION'
    }
  }

  getAnalysisStatusKey(): string {
    return `FINANCE_ELIGIBILITY.ANALYSIS_STATUS_${this.eligibility?.analysisStatus || 'FAILED'}`
  }

  getEligibilityStatusKey(): string {
    return `FINANCE_ELIGIBILITY.ELIGIBILITY_STATUS_${this.eligibility?.eligibilityStatus || 'FAILED'}`
  }

  hasReason(): boolean {
    return !!this.eligibility?.reasonCode
  }

  getReasonKey(): string {
    return `FINANCE_ELIGIBILITY.REASON_CODES.${this.eligibility?.reasonCode || 'UNKNOWN'}`
  }

  getNextStepKeys(): string[] {
    switch (this.eligibility?.eligibilityStatus) {
      case 'ELIGIBLE':
        return [
          'FINANCE_ELIGIBILITY.NEXT_STEPS_ELIGIBLE_1',
          'FINANCE_ELIGIBILITY.NEXT_STEPS_ELIGIBLE_2',
        ]
      case 'NOT_ELIGIBLE':
        return [
          'FINANCE_ELIGIBILITY.NEXT_STEPS_NOT_ELIGIBLE_1',
          'FINANCE_ELIGIBILITY.NEXT_STEPS_NOT_ELIGIBLE_2',
        ]
      case 'INCOMPLETE':
        return [
          'FINANCE_ELIGIBILITY.NEXT_STEPS_INCOMPLETE_1',
          'FINANCE_ELIGIBILITY.NEXT_STEPS_INCOMPLETE_2',
        ]
      default:
        return [
          'FINANCE_ELIGIBILITY.NEXT_STEPS_FAILED_1',
          'FINANCE_ELIGIBILITY.NEXT_STEPS_FAILED_2',
        ]
    }
  }
}
