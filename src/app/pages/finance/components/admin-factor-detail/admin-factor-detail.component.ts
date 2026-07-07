import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FileSaveService } from '../../../../services/file-save.service';
import { AdminFactorProfileDetailDto, FactorDocumentDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

type FactorDecisionAction = 'approve' | 'requestRevision' | 'reject' | 'block' | 'unblock'

@Component({
  selector: 'app-admin-factor-detail',
  templateUrl: './admin-factor-detail.component.html',
  styleUrls: ['./admin-factor-detail.component.scss']
})
export class AdminFactorDetailComponent implements OnInit {
  factor: AdminFactorProfileDetailDto | null = null
  factorId: string | null = null
  isLoading = true
  hasError = false
  accessDenied = false
  actionInProgress: FactorDecisionAction | null = null
  actionErrorCode: string | null = null
  actionSuccessKey: string | null = null
  decisionComment = ''

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
    private fileSaveService: FileSaveService,
  ) {
  }

  ngOnInit() {
    this.factorId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!this.factorId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadFactor(this.factorId)
  }

  loadFactor(id: string) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false
    this.actionErrorCode = null

    this.financeDataService.getAdminFactor(id).subscribe({
      next: ({ content }) => {
        this.factor = content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  runDecision(action: FactorDecisionAction) {
    if (!this.factor || !this.factorId || this.actionInProgress) {
      return
    }

    this.actionInProgress = action
    this.actionErrorCode = null
    this.actionSuccessKey = null

    const payload = {
      adminComment: this.decisionComment.trim() || undefined,
    }

    let request$
    switch (action) {
      case 'approve':
        request$ = this.financeDataService.approveAdminFactor(this.factorId, payload)
        break
      case 'requestRevision':
        request$ = this.financeDataService.requestRevisionAdminFactor(this.factorId, payload)
        break
      case 'reject':
        request$ = this.financeDataService.rejectAdminFactor(this.factorId, payload)
        break
      case 'unblock':
        request$ = this.financeDataService.unblockAdminFactor(this.factorId, payload)
        break
      default:
        request$ = this.financeDataService.blockAdminFactor(this.factorId, payload)
        break
    }

    request$.subscribe({
      next: ({ content }) => {
        this.factor = content
        this.actionInProgress = null
        this.actionSuccessKey = `ADMIN_FACTOR_DETAIL.ACTION_SUCCESS.${action.toUpperCase()}`
        this.decisionComment = ''
      },
      error: (error) => {
        this.actionInProgress = null
        this.actionErrorCode = this.extractErrorCode(error)
      }
    })
  }

  downloadDocument(document: FactorDocumentDto) {
    this.financeDataService.downloadFinanceFile(document.storageFileName).subscribe({
      next: (response) => {
        if (response.body) {
          this.fileSaveService.loadFile(response.body, document.originalFileName || document.storageFileName)
        }
      }
    })
  }

  getStatusKey(status?: string): string {
    return `FACTOR_VERIFICATION.STATUSES.${(status || 'draft').toUpperCase()}`
  }

  getErrorTranslationKey(code: string | null, fallbackKey: string): string {
    return code ? `FACTOR_VERIFICATION.ERROR_CODES.${code}` : fallbackKey
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
