import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FinanceDataService } from './finance-data.service';

@Injectable({
  providedIn: 'root'
})
export class FinanceNotificationStateService {
  private readonly unreadCountSubject = new BehaviorSubject<number>(0)

  readonly unreadCount$ = this.unreadCountSubject.asObservable()

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  refreshUnreadCount() {
    this.financeDataService.getMyUnreadNotificationCount().subscribe({
      next: (response) => {
        this.unreadCountSubject.next(response.content?.unreadCount || 0)
      },
      error: () => {
        this.unreadCountSubject.next(0)
      }
    })
  }

  setUnreadCount(count: number) {
    this.unreadCountSubject.next(Math.max(0, count))
  }
}
