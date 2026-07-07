import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FileSaveService } from '../../../../services/file-save.service';
import {
  AdminFundingApplicationDetailDto,
  AdminFundingApplicationOfferDto,
  AdminAdditionalAnalysisSummaryDto,
  AuditLogDto,
  FundingApplicationDocumentDto
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-application-detail',
  templateUrl: './admin-application-detail.component.html',
  styleUrls: ['./admin-application-detail.component.scss']
})
export class AdminApplicationDetailComponent implements OnInit {
  application: AdminFundingApplicationDetailDto | null = null
  applicationId: string | null = null
  isLoading = true
  hasError = false
  accessDenied = false

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
    private fileSaveService: FileSaveService,
  ) {
  }

  ngOnInit() {
    this.applicationId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!this.applicationId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadApplication(this.applicationId)
  }

  loadApplication(id: string) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminApplication(id).subscribe({
      next: ({ content }) => {
        this.application = content
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  downloadDocument(document: FundingApplicationDocumentDto) {
    this.financeDataService.downloadFinanceFile(document.storageFileName).subscribe({
      next: (response) => {
        if (response.body) {
          this.fileSaveService.loadFile(response.body, document.originalFileName || document.storageFileName)
        }
      }
    })
  }

  downloadOfferContract(offer: AdminFundingApplicationOfferDto) {
    if (!offer.contractStorageFileName) {
      return
    }

    this.financeDataService.downloadFinanceFile(offer.contractStorageFileName).subscribe({
      next: (response) => {
        if (response.body) {
          this.fileSaveService.loadFile(
            response.body,
            offer.contractOriginalFileName || offer.contractStorageFileName || 'offer-contract'
          )
        }
      }
    })
  }

  getApplicationStatusKey(status?: string): string {
    return `ADMIN_APPLICATIONS.STATUSES.${status || 'UNKNOWN'}`
  }

  getOfferStatusKey(status?: string): string {
    return `ADMIN_APPLICATION_DETAIL.OFFER_STATUSES.${status || 'UNKNOWN'}`
  }

  getMatchStatusKey(status?: string): string {
    return `ADMIN_MATCHES.STATUSES.${status || 'UNKNOWN'}`
  }

  getAnalysisStatusKey(status?: string): string {
    return `ADMIN_APPLICATION_DETAIL.ANALYSIS_STATUSES.${status || 'UNKNOWN'}`
  }

  getAuditActionKey(action?: string): string {
    return `ADMIN_AUDIT.ACTIONS.${action || 'UNKNOWN'}`
  }

  getAuditEntityKey(entityType?: string): string {
    return `ADMIN_AUDIT.ENTITY_TYPES.${entityType || 'UNKNOWN'}`
  }

  getAuditRoleKey(role?: string): string {
    return `ADMIN_AUDIT.ROLES.${role || 'SYSTEM'}`
  }

  humanizeCode(value?: string): string {
    return value ? value.replace(/_/g, ' ') : '-'
  }

  hasAnalysisPayload(item: AdminAdditionalAnalysisSummaryDto): boolean {
    return !!item.resultRecommendation || !!item.failureReasonCode || !!item.archiveFileId
  }

  hasTimelinePayload(event: AuditLogDto): boolean {
    return !!event.payload && Object.keys(event.payload).length > 0
  }
}
