import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import {
  FinancePlaceholderRouteData,
  FinanceReferenceConfigDto,
  SystemSettingDto
} from '../../models/finance.models';
import { FinanceStateService } from '../../services/finance-state.service';

@Component({
  selector: 'app-finance-placeholder',
  templateUrl: './finance-placeholder.component.html',
  styleUrls: ['./finance-placeholder.component.scss']
})
export class FinancePlaceholderComponent implements OnInit {
  routeData!: FinancePlaceholderRouteData
  routePath = ''
  referenceConfig$!: Observable<FinanceReferenceConfigDto | null>
  referenceConfigError$!: Observable<boolean>
  systemSettings$!: Observable<SystemSettingDto[]>
  systemSettingsError$!: Observable<boolean>

  constructor(
    private activatedRoute: ActivatedRoute,
    private financeStateService: FinanceStateService,
  ) {
  }

  ngOnInit() {
    this.routeData = this.activatedRoute.snapshot.data as FinancePlaceholderRouteData
    this.routePath = this.activatedRoute.snapshot.routeConfig?.path || ''
    this.referenceConfig$ = this.financeStateService.referenceConfig$
    this.referenceConfigError$ = this.financeStateService.referenceConfigError$
    this.systemSettings$ = this.financeStateService.systemSettings$
    this.systemSettingsError$ = this.financeStateService.systemSettingsError$

    this.financeStateService.loadReferenceConfig()

    if (this.isAdminZone()) {
      this.financeStateService.loadAdminSettings()
    }
  }

  isAdminZone(): boolean {
    return this.routeData?.zone === 'ADMIN'
  }

  getZoneBadgeKey(): string {
    switch (this.routeData?.zone) {
      case 'FACTOR':
        return 'FINANCE_MODULE.ZONE_FACTOR'
      case 'ADMIN':
        return 'FINANCE_MODULE.ZONE_ADMIN'
      default:
        return 'FINANCE_MODULE.ZONE_USER'
    }
  }
}
