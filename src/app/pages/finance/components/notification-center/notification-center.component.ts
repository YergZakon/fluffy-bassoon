import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageableModelDto } from '../../../../models/global.models';
import { NotificationDto, NotificationRecipientRole } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';
import { FinanceNotificationStateService } from '../../services/finance-notification-state.service';

@Component({
  selector: 'app-notification-center',
  templateUrl: './notification-center.component.html',
  styleUrls: ['./notification-center.component.scss']
})
export class NotificationCenterComponent implements OnInit {
  notifications: NotificationDto[] = []
  pageable: PageableModelDto | null = null
  isLoading = true
  hasError = false
  isMarkingAll = false
  readonly pageSize = 20
  filters = {
    recipientRole: '',
  }

  readonly recipientRoles: NotificationRecipientRole[] = ['USER', 'FACTOR', 'ADMIN']

  constructor(
    private financeDataService: FinanceDataService,
    private financeNotificationStateService: FinanceNotificationStateService,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.financeNotificationStateService.refreshUnreadCount()
    this.loadNotifications(0)
  }

  loadNotifications(page: number) {
    this.isLoading = true
    this.hasError = false

    this.financeDataService.getMyNotifications({
      page,
      size: this.pageSize,
      recipientRole: this.filters.recipientRole || undefined,
    }).subscribe({
      next: (response) => {
        this.notifications = response.content || []
        this.pageable = response.pageable || null
        this.isLoading = false
      },
      error: () => {
        this.hasError = true
        this.isLoading = false
      }
    })
  }

  applyFilter() {
    this.loadNotifications(0)
  }

  resetFilter() {
    this.filters = {
      recipientRole: '',
    }
    this.loadNotifications(0)
  }

  markAsRead(notification: NotificationDto) {
    if (!notification.id || notification.read) {
      return
    }

    this.financeDataService.markNotificationAsRead(notification.id).subscribe({
      next: (response) => {
        this.replaceNotification(response.content)
        this.financeNotificationStateService.refreshUnreadCount()
      },
      error: () => {
        this.hasError = true
      }
    })
  }

  markAllAsRead() {
    if (this.isMarkingAll) {
      return
    }

    this.isMarkingAll = true
    this.financeDataService.markAllNotificationsAsRead().subscribe({
      next: () => {
        this.financeNotificationStateService.setUnreadCount(0)
        this.loadNotifications(this.pageable?.page || 0)
        this.isMarkingAll = false
      },
      error: () => {
        this.hasError = true
        this.isMarkingAll = false
      }
    })
  }

  openNotification(notification: NotificationDto) {
    const navigate = () => {
      if (notification.deepLink) {
        this.router.navigateByUrl(notification.deepLink)
      }
    }

    if (!notification.id || notification.read) {
      navigate()
      return
    }

    this.financeDataService.markNotificationAsRead(notification.id).subscribe({
      next: (response) => {
        this.replaceNotification(response.content)
        this.financeNotificationStateService.refreshUnreadCount()
        navigate()
      },
      error: () => {
        navigate()
      }
    })
  }

  openPreviousPage() {
    if (!this.pageable || this.pageable.first) {
      return
    }

    this.loadNotifications(this.pageable.page - 1)
  }

  openNextPage() {
    if (!this.pageable || this.pageable.last) {
      return
    }

    this.loadNotifications(this.pageable.page + 1)
  }

  getRoleKey(role?: string): string {
    return `NOTIFICATION_CENTER.ROLES.${role || 'UNKNOWN'}`
  }

  getTypeKey(type?: string): string {
    return `NOTIFICATION_CENTER.TYPES.${type || 'UNKNOWN'}`
  }

  isUnread(notification: NotificationDto): boolean {
    return !notification.read
  }

  getPageNumber(): number {
    return (this.pageable?.page || 0) + 1
  }

  getTotalPages(): number {
    return this.pageable?.totalPages || 1
  }

  trackByNotificationId(index: number, notification: NotificationDto): string {
    return notification.id || index.toString()
  }

  private replaceNotification(notification?: NotificationDto) {
    if (!notification?.id) {
      return
    }

    this.notifications = this.notifications.map((currentNotification) =>
      currentNotification.id === notification.id ? notification : currentNotification
    )
  }
}
