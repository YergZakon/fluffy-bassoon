import { Component, OnInit } from '@angular/core';
import { SystemSettingDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-admin-settings',
  templateUrl: './admin-settings.component.html',
  styleUrls: ['./admin-settings.component.scss']
})
export class AdminSettingsComponent implements OnInit {
  settings: SystemSettingDto[] = []
  drafts: Record<string, string> = {}
  savingKeys = new Set<string>()
  saveErrors: Record<string, string | null> = {}
  successKey: string | null = null
  isLoading = true
  hasError = false
  accessDenied = false

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.loadSettings()
  }

  loadSettings() {
    this.isLoading = true
    this.hasError = false
    this.accessDenied = false
    this.successKey = null

    this.financeDataService.getAdminSettings().subscribe({
      next: ({ content }) => {
        this.settings = (content || []).map(setting => ({ ...setting }))
        this.initializeDrafts()
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.hasError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  saveSetting(setting: SystemSettingDto) {
    if (!setting.editable || this.savingKeys.has(setting.key)) {
      return
    }

    this.savingKeys.add(setting.key)
    this.saveErrors[setting.key] = null
    this.successKey = null

    this.financeDataService.updateAdminSetting(setting.key, {
      value: this.normalizeDraftValue(setting.key, setting.valueType),
    }).subscribe({
      next: ({ content }) => {
        const index = this.settings.findIndex(item => item.key === setting.key)
        if (index >= 0) {
          this.settings[index] = content
        }
        this.drafts[setting.key] = content.value
        this.savingKeys.delete(setting.key)
        this.successKey = 'ADMIN_SETTINGS.SAVE_SUCCESS'
      },
      error: (error) => {
        this.savingKeys.delete(setting.key)
        this.saveErrors[setting.key] = this.extractErrorCode(error)
      }
    })
  }

  resetSetting(setting: SystemSettingDto) {
    this.drafts[setting.key] = setting.value
    this.saveErrors[setting.key] = null
    this.successKey = null
  }

  getValueTypeKey(valueType?: string): string {
    return `ADMIN_SETTINGS.VALUE_TYPES.${(valueType || 'string').toUpperCase()}`
  }

  isDirty(setting: SystemSettingDto): boolean {
    return (this.drafts[setting.key] ?? '') !== (setting.value ?? '')
  }

  isSaving(settingKey: string): boolean {
    return this.savingKeys.has(settingKey)
  }

  canSave(setting: SystemSettingDto): boolean {
    return setting.editable && !this.isSaving(setting.key) && this.isDirty(setting)
  }

  canReset(setting: SystemSettingDto): boolean {
    return setting.editable && !this.isSaving(setting.key) && this.isDirty(setting)
  }

  getInputStep(valueType?: string): string {
    return valueType === 'decimal' ? '0.01' : '1'
  }

  getErrorTranslationKey(code: string | null): string {
    return code ? `ADMIN_SETTINGS.ERROR_CODES.${code}` : 'ADMIN_SETTINGS.SAVE_ERROR'
  }

  private initializeDrafts() {
    const drafts: Record<string, string> = {}
    this.settings.forEach(setting => {
      drafts[setting.key] = setting.value
    })
    this.drafts = drafts
  }

  private normalizeDraftValue(settingKey: string, valueType?: string): string {
    const rawValue = (this.drafts[settingKey] ?? '').toString().trim()
    if (valueType === 'boolean') {
      return rawValue.toLowerCase() === 'true' ? 'true' : 'false'
    }
    return rawValue
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
