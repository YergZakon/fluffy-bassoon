import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FactorMatchDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

type MatchAction = 'complete' | 'broken'

@Component({
  selector: 'app-factor-match-detail',
  templateUrl: './factor-match-detail.component.html',
  styleUrls: ['./factor-match-detail.component.scss']
})
export class FactorMatchDetailComponent implements OnInit {
  match: FactorMatchDto | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  pendingAction: MatchAction | null = null
  actionConfirmed = false
  isSubmittingAction = false
  actionErrorCode: string | null = null
  actionSuccessKey: string | null = null

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    const matchId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!matchId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadMatch(matchId)
  }

  loadMatch(matchId: string) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false
    this.resetActionState()

    this.financeDataService.getFactorMatch(matchId).subscribe({
      next: ({ content }) => {
        this.match = content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  openAction(action: MatchAction) {
    if ((action === 'complete' && !this.match?.canMarkCompleted)
      || (action === 'broken' && !this.match?.canMarkBroken)) {
      return
    }

    this.pendingAction = action
    this.actionConfirmed = false
    this.actionErrorCode = null
    this.actionSuccessKey = null
  }

  cancelAction() {
    if (this.isSubmittingAction) {
      return
    }

    this.resetActionState()
  }

  toggleActionConfirmation(event: Event) {
    this.actionConfirmed = !!(event.target as HTMLInputElement | null)?.checked
  }

  submitAction() {
    if (!this.match || !this.pendingAction || !this.actionConfirmed || this.isSubmittingAction) {
      return
    }

    this.isSubmittingAction = true
    this.actionErrorCode = null
    this.actionSuccessKey = null

    const actionRequest$ = this.pendingAction === 'complete'
      ? this.financeDataService.completeFactorMatch(this.match.id)
      : this.financeDataService.breakFactorMatch(this.match.id)

    actionRequest$.subscribe({
      next: ({ content }) => {
        const completedAction = this.pendingAction
        this.match = content
        this.resetActionState()
        this.actionSuccessKey = completedAction === 'complete'
          ? 'FACTOR_MATCH_DETAIL.COMPLETE_SUCCESS'
          : 'FACTOR_MATCH_DETAIL.BROKEN_SUCCESS'
      },
      error: (error) => {
        this.isSubmittingAction = false
        this.actionErrorCode = error?.error?.code || null
      }
    })
  }

  getMatchStatusKey(): string {
    return `FINANCE_MATCH.STATUS_${this.match?.status || 'ACTIVE'}`
  }

  getApplicationStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.match?.applicationStatus || 'MATCHED'}`
  }

  getOfferStatusKey(): string {
    return `FINANCE_OFFER.STATUS_${this.match?.offerStatus || 'ACCEPTED'}`
  }

  getTimelineKey(code?: string): string {
    return `FACTOR_MATCH_DETAIL.TIMELINE.${code || 'MATCH_CREATED'}`
  }

  getActionPanelTitleKey(): string {
    return this.pendingAction === 'complete'
      ? 'FACTOR_MATCH_DETAIL.COMPLETE_PANEL_TITLE'
      : 'FACTOR_MATCH_DETAIL.BROKEN_PANEL_TITLE'
  }

  getActionPanelDescriptionKey(): string {
    return this.pendingAction === 'complete'
      ? 'FACTOR_MATCH_DETAIL.COMPLETE_PANEL_DESCRIPTION'
      : 'FACTOR_MATCH_DETAIL.BROKEN_PANEL_DESCRIPTION'
  }

  getActionCheckboxKey(): string {
    return this.pendingAction === 'complete'
      ? 'FACTOR_MATCH_DETAIL.COMPLETE_CHECKBOX'
      : 'FACTOR_MATCH_DETAIL.BROKEN_CHECKBOX'
  }

  getActionSubmitKey(): string {
    return this.pendingAction === 'complete'
      ? 'FACTOR_MATCH_DETAIL.COMPLETE_CONFIRM'
      : 'FACTOR_MATCH_DETAIL.BROKEN_CONFIRM'
  }

  getActionSubmittingKey(): string {
    return this.pendingAction === 'complete'
      ? 'FACTOR_MATCH_DETAIL.COMPLETE_SUBMITTING'
      : 'FACTOR_MATCH_DETAIL.BROKEN_SUBMITTING'
  }

  getActionErrorKey(): string {
    const translationMap: Record<string, string> = {
      FACTOR_MATCH_COMPLETE_NOT_ALLOWED: 'FACTOR_MATCH_DETAIL.ERROR_CODES.FACTOR_MATCH_COMPLETE_NOT_ALLOWED',
      FACTOR_MATCH_BROKEN_NOT_ALLOWED: 'FACTOR_MATCH_DETAIL.ERROR_CODES.FACTOR_MATCH_BROKEN_NOT_ALLOWED',
      FACTOR_MATCH_NOT_FOUND: 'FACTOR_MATCH_DETAIL.ERROR_CODES.FACTOR_MATCH_NOT_FOUND',
    }

    return this.actionErrorCode
      ? (translationMap[this.actionErrorCode] || 'FACTOR_MATCH_DETAIL.ACTION_ERROR')
      : 'FACTOR_MATCH_DETAIL.ACTION_ERROR'
  }

  hasApplicantContacts(): boolean {
    return !!(
      this.match?.applicantFullName
      || this.match?.applicantEmail
      || this.match?.applicantPhone
    )
  }

  private resetActionState() {
    this.pendingAction = null
    this.actionConfirmed = false
    this.isSubmittingAction = false
    this.actionErrorCode = null
  }
}
