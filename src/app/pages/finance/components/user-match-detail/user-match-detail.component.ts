import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserMatchDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

type MatchAction = 'complete' | 'broken'

@Component({
  selector: 'app-user-match-detail',
  templateUrl: './user-match-detail.component.html',
  styleUrls: ['./user-match-detail.component.scss']
})
export class UserMatchDetailComponent implements OnInit {
  match: UserMatchDto | null = null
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

    this.financeDataService.getUserMatch(matchId).subscribe({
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
      ? this.financeDataService.completeUserMatch(this.match.id)
      : this.financeDataService.breakUserMatch(this.match.id)

    actionRequest$.subscribe({
      next: ({ content }) => {
        const completedAction = this.pendingAction
        this.match = content
        this.resetActionState()
        this.actionSuccessKey = completedAction === 'complete'
          ? 'USER_MATCH_DETAIL.COMPLETE_SUCCESS'
          : 'USER_MATCH_DETAIL.BROKEN_SUCCESS'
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
    return `USER_MATCH_DETAIL.TIMELINE.${code || 'MATCH_CREATED'}`
  }

  getActionPanelTitleKey(): string {
    return this.pendingAction === 'complete'
      ? 'USER_MATCH_DETAIL.COMPLETE_PANEL_TITLE'
      : 'USER_MATCH_DETAIL.BROKEN_PANEL_TITLE'
  }

  getActionPanelDescriptionKey(): string {
    return this.pendingAction === 'complete'
      ? 'USER_MATCH_DETAIL.COMPLETE_PANEL_DESCRIPTION'
      : 'USER_MATCH_DETAIL.BROKEN_PANEL_DESCRIPTION'
  }

  getActionCheckboxKey(): string {
    return this.pendingAction === 'complete'
      ? 'USER_MATCH_DETAIL.COMPLETE_CHECKBOX'
      : 'USER_MATCH_DETAIL.BROKEN_CHECKBOX'
  }

  getActionSubmitKey(): string {
    return this.pendingAction === 'complete'
      ? 'USER_MATCH_DETAIL.COMPLETE_CONFIRM'
      : 'USER_MATCH_DETAIL.BROKEN_CONFIRM'
  }

  getActionSubmittingKey(): string {
    return this.pendingAction === 'complete'
      ? 'USER_MATCH_DETAIL.COMPLETE_SUBMITTING'
      : 'USER_MATCH_DETAIL.BROKEN_SUBMITTING'
  }

  getActionErrorKey(): string {
    const translationMap: Record<string, string> = {
      USER_MATCH_COMPLETE_NOT_ALLOWED: 'USER_MATCH_DETAIL.ERROR_CODES.USER_MATCH_COMPLETE_NOT_ALLOWED',
      USER_MATCH_BROKEN_NOT_ALLOWED: 'USER_MATCH_DETAIL.ERROR_CODES.USER_MATCH_BROKEN_NOT_ALLOWED',
      USER_MATCH_NOT_FOUND: 'USER_MATCH_DETAIL.ERROR_CODES.USER_MATCH_NOT_FOUND',
    }

    return this.actionErrorCode
      ? (translationMap[this.actionErrorCode] || 'USER_MATCH_DETAIL.ACTION_ERROR')
      : 'USER_MATCH_DETAIL.ACTION_ERROR'
  }

  hasContacts(): boolean {
    return !!(
      this.match?.factorCompanyName
      || this.match?.factorEmail
      || this.match?.factorContactPersonName
      || this.match?.factorContactPersonPhone
    )
  }

  private resetActionState() {
    this.pendingAction = null
    this.actionConfirmed = false
    this.isSubmittingAction = false
    this.actionErrorCode = null
  }
}
