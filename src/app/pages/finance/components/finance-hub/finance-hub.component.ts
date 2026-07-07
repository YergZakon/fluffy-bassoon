import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthAccessService, CurrentUserAccessDto } from '../../../../services/auth/auth-access.service';
import {
  FactorProfileDto,
  FinanceReferenceConfigDto,
  FundingApplicationDto,
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

interface AdminDashboardSummary {
  factorsCount: number | null
  applicationsCount: number | null
  matchesCount: number | null
  hasError: boolean
}

@Component({
  selector: 'app-finance-hub',
  templateUrl: './finance-hub.component.html',
  styleUrls: ['./finance-hub.component.scss']
})
export class FinanceHubComponent implements OnInit {
  access: CurrentUserAccessDto | null = null
  referenceConfig: FinanceReferenceConfigDto | null = null
  referenceError = false
  unreadCount = 0
  applications: FundingApplicationDto[] = []
  applicationsError = false
  factorProfile: FactorProfileDto | null = null
  factorProfileError = false
  adminSummary: AdminDashboardSummary | null = null
  isLoading = true

  constructor(
    private authAccessService: AuthAccessService,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadDashboard()
  }

  loadDashboard() {
    this.isLoading = true
    this.referenceError = false
    this.applicationsError = false
    this.factorProfileError = false

    this.authAccessService.getCurrentUserAccess().pipe(
      switchMap((access) => {
        this.access = access

        return forkJoin({
          referenceConfig: this.financeDataService.getReferenceConfig().pipe(
            map((response) => response.content),
            catchError(() => {
              this.referenceError = true
              return of(null)
            })
          ),
          unreadCount: this.financeDataService.getMyUnreadNotificationCount().pipe(
            map((response) => response.content?.unreadCount || 0),
            catchError(() => of(0))
          ),
          applications: this.financeDataService.getFundingApplications().pipe(
            map((response) => response.content || []),
            catchError(() => {
              this.applicationsError = true
              return of([])
            })
          ),
          factorProfile: this.shouldLoadFactorProfile()
            ? this.financeDataService.getMyFactorProfile().pipe(
              map((response) => response.content),
              catchError(() => {
                this.factorProfileError = true
                return of(null)
              })
            )
            : of(null),
          adminSummary: this.isAdmin()
            ? this.loadAdminSummary()
            : of(null),
        })
      })
    ).subscribe({
      next: ({ referenceConfig, unreadCount, applications, factorProfile, adminSummary }) => {
        this.referenceConfig = referenceConfig
        this.unreadCount = unreadCount
        this.applications = applications
        this.factorProfile = factorProfile
        this.adminSummary = adminSummary
        this.isLoading = false
      },
      error: () => {
        this.isLoading = false
      }
    })
  }

  get latestApplication(): FundingApplicationDto | null {
    return this.applications.length ? this.applications[0] : null
  }

  hasRole(role: string): boolean {
    return this.authAccessService.hasAnyRole(this.access, [role])
  }

  isAdmin(): boolean {
    return this.hasRole('ROLE_ADMIN')
  }

  isVerifiedFactor(): boolean {
    if (this.factorProfile?.verified) {
      return true
    }

    return this.authAccessService.isVerifiedFactor(this.access)
  }

  shouldLoadFactorProfile(): boolean {
    return this.hasRole('ROLE_FACTOR')
  }

  getApplicationStatusKey(status?: string): string {
    return `FINANCE_APPLICATION.STATUS_${status || 'DRAFT'}`
  }

  getFactorStatusKey(status?: string): string {
    return `FACTOR_VERIFICATION.STATUSES.${status || 'DRAFT'}`
  }

  private loadAdminSummary() {
    return forkJoin({
      factorsCount: this.financeDataService.getAdminFactors({ page: 0, size: 1 }).pipe(
        map((response) => response.pageable?.totalElements ?? response.content?.length ?? 0),
        catchError(() => of(null))
      ),
      applicationsCount: this.financeDataService.getAdminApplications({ page: 0, size: 1 }).pipe(
        map((response) => response.pageable?.totalElements ?? response.content?.length ?? 0),
        catchError(() => of(null))
      ),
      matchesCount: this.financeDataService.getAdminMatches({ page: 0, size: 1 }).pipe(
        map((response) => response.pageable?.totalElements ?? response.content?.length ?? 0),
        catchError(() => of(null))
      ),
    }).pipe(
      map(({ factorsCount, applicationsCount, matchesCount }) => ({
        factorsCount,
        applicationsCount,
        matchesCount,
        hasError: factorsCount === null || applicationsCount === null || matchesCount === null,
      }))
    )
  }
}
