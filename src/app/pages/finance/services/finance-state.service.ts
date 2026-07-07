import { Injectable } from '@angular/core';
import { BehaviorSubject, of, tap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FinanceReferenceConfigDto, SystemSettingDto } from '../models/finance.models';
import { FinanceDataService } from './finance-data.service';

@Injectable({
  providedIn: 'root'
})
export class FinanceStateService {
  private referenceConfigSubject = new BehaviorSubject<FinanceReferenceConfigDto | null>(null)
  private referenceConfigErrorSubject = new BehaviorSubject<boolean>(false)
  private systemSettingsSubject = new BehaviorSubject<SystemSettingDto[]>([])
  private systemSettingsErrorSubject = new BehaviorSubject<boolean>(false)

  referenceConfig$ = this.referenceConfigSubject.asObservable()
  referenceConfigError$ = this.referenceConfigErrorSubject.asObservable()
  systemSettings$ = this.systemSettingsSubject.asObservable()
  systemSettingsError$ = this.systemSettingsErrorSubject.asObservable()

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  loadReferenceConfig(force = false) {
    if (!force && this.referenceConfigSubject.value) {
      return
    }

    this.referenceConfigErrorSubject.next(false)
    this.financeDataService.getReferenceConfig()
      .pipe(
        tap(response => this.referenceConfigSubject.next(response.content)),
        catchError(() => {
          this.referenceConfigErrorSubject.next(true)
          return of(null)
        })
      )
      .subscribe()
  }

  loadAdminSettings(force = false) {
    if (!force && this.systemSettingsSubject.value.length) {
      return
    }

    this.systemSettingsErrorSubject.next(false)
    this.financeDataService.getAdminSettings()
      .pipe(
        tap(response => this.systemSettingsSubject.next(response.content)),
        catchError(() => {
          this.systemSettingsErrorSubject.next(true)
          return of(null)
        })
      )
      .subscribe()
  }
}
