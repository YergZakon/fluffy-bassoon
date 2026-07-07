import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AdminMatchDetailDto, AuditLogDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-match-detail',
  templateUrl: './admin-match-detail.component.html',
  styleUrls: ['./admin-match-detail.component.scss']
})
export class AdminMatchDetailComponent implements OnInit {
  match: AdminMatchDetailDto | null = null
  matchId: string | null = null
  isLoading = true
  hasError = false
  accessDenied = false

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.matchId = this.activatedRoute.snapshot.paramMap.get('id')
    if (!this.matchId) {
      this.isLoading = false
      this.hasError = true
      return
    }

    this.loadMatch(this.matchId)
  }

  loadMatch(id: string) {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false

    this.financeDataService.getAdminMatch(id).subscribe({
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

  getStatusKey(status?: string): string {
    return `ADMIN_MATCHES.STATUSES.${status || 'UNKNOWN'}`
  }

  getApplicationStatusKey(status?: string): string {
    return `ADMIN_APPLICATIONS.STATUSES.${status || 'UNKNOWN'}`
  }

  getOfferStatusKey(status?: string): string {
    return `ADMIN_APPLICATION_DETAIL.OFFER_STATUSES.${status || 'UNKNOWN'}`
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

  hasTimelinePayload(event: AuditLogDto): boolean {
    return !!event.payload && Object.keys(event.payload).length > 0
  }
}
