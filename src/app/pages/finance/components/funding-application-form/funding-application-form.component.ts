import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { concatMap, filter, from, switchMap, toArray } from 'rxjs';
import { FileUploaderComponent } from '../../../../components/file-uploader/file-uploader.component';
import { FileDataDto, UploadableFile } from '../../../../models/global.models';
import { FileSaveService } from '../../../../services/file-save.service';
import { TranslateService } from '@ngx-translate/core';
import {
  FactorDirectoryDto,
  FundingApplicationDocumentDto,
  FundingApplicationDto,
  PublishFundingApplicationDto,
  ReferenceOptionDto,
  UpdateFundingApplicationDto
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-funding-application-form',
  templateUrl: './funding-application-form.component.html',
  styleUrls: ['./funding-application-form.component.scss']
})
export class FundingApplicationFormComponent implements OnInit {
  @ViewChild(FileUploaderComponent) uploader?: FileUploaderComponent

  application: FundingApplicationDto | null = null
  applicationId: string | null = null
  chatId: number | null = null
  documents: FundingApplicationDocumentDto[] = []
  isCreateMode = false
  isLoading = true
  isSaving = false
  isPublishing = false
  isCancelling = false
  isResubmitting = false
  isDocumentsLoading = false
  isUploadingDocuments = false
  removingDocumentId: string | null = null
  loadError = false
  documentsLoadError = false
  saveSucceeded = false
  publishSucceeded = false
  cancelSucceeded = false
  saveErrorCode: string | null = null
  publishErrorCode: string | null = null
  cancelErrorCode: string | null = null
  resubmitErrorCode: string | null = null
  documentUploadSucceeded = false
  documentDeleteSucceeded = false
  documentUploadErrorCode: string | null = null
  documentDeleteErrorCode: string | null = null
  filesCount = 0
  files: File[] = []

  // Справочники (пакет 2) — грузятся из /config/reference
  purposeOptions: ReferenceOptionDto[] = []
  coverageTypeOptions: ReferenceOptionDto[] = []
  caseStageOptions: ReferenceOptionDto[] = []
  regionOptions: ReferenceOptionDto[] = []
  defendantTypeOptions: ReferenceOptionDto[] = []
  visibilityScopeOptions: ReferenceOptionDto[] = []
  applicantTypeOptions: ReferenceOptionDto[] = []
  factorDirectory: FactorDirectoryDto[] = []

  // Лимиты цены иска по типу заявителя (из /config/reference)
  claimLimitIndividual: number | null = null
  claimLimitLegal: number | null = null

  // Отказ от ответственности: показывается перед заполнением заявки при каждом открытии.
  disclaimerAccepted = false

  // Демо: упрощённая форма (Резюме дела, Сумма иска, Стадия, Тип заявителя, Регион).
  // Остальные поля скрыты. Вернуть все поля = выставить в true.
  showRemovedFields = false

  form = this.formBuilder.group({
    // title скрыт из упрощённой формы и авто-выводится из caseSummary в buildUpdatePayload,
    // поэтому required не ставим — иначе форма была бы невалидной и не сохранялась.
    title: ['', [Validators.maxLength(255)]],
    caseSummary: ['', [Validators.required]],
    claimAmount: [null as number | null],
    requestedAmount: [null as number | null],
    caseStage: [''],
    applicantType: [''],
    regionCode: [''],
    courtName: [''],
    purposes: [[] as string[]],
    coverageType: [''],
    totalCostAmount: [null as number | null],
    existingFundingAmount: [null as number | null],
    expectedRecoveryAmount: [null as number | null],
    hasCounterClaim: [false],
    hasInterimMeasures: [false],
    expectedDurationMonths: [null as number | null],
    estimatedAdditionalCosts: [null as number | null],
    defendantName: [''],
    defendantType: [''],
    defendantSolvencyInfo: [''],
    defendantHasProperty: [false],
    defendantBankruptcyInfo: [''],
    defendantEnforcementInfo: [''],
    visibilityScope: ['ALL'],
    targetFactorIds: [[] as string[]],
    consentAccepted: [false],
  })

  constructor(
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private financeDataService: FinanceDataService,
    private fileSaveService: FileSaveService,
    private translateService: TranslateService,
  ) {
  }

  ngOnInit() {
    const chatId = this.activatedRoute.snapshot.paramMap.get('chatId')
    const applicationId = this.activatedRoute.snapshot.paramMap.get('id')
    const routePath = this.activatedRoute.snapshot.routeConfig?.path || ''

    this.isCreateMode = routePath.includes('create')
    this.chatId = chatId ? Number(chatId) : null
    this.applicationId = applicationId

    this.loadReferenceConfig()
    this.loadFactorDirectory()

    if (this.isCreateMode && this.chatId) {
      this.createDraftFromChat()
      return
    }

    if (this.applicationId) {
      this.loadApplication(this.applicationId)
      return
    }

    this.isLoading = false
    this.loadError = true
  }

  createDraftFromChat() {
    this.isLoading = true
    this.loadError = false
    this.resetFormFeedback()
    this.resetDocumentFeedback()

    this.financeDataService.createFundingApplication({ chatId: this.chatId! }).subscribe({
      next: ({ content }) => {
        this.router.navigate(['/funding/applications', content.id], { replaceUrl: true })
      },
      error: () => {
        this.isLoading = false
        this.loadError = true
      }
    })
  }

  loadApplication(id: string) {
    this.isLoading = true
    this.loadError = false
    this.resetFormFeedback()
    this.resetDocumentFeedback()

    this.financeDataService.getFundingApplication(id).subscribe({
      next: ({ content }) => {
        this.handleApplicationLoaded(content)
        this.loadDocuments(content.id)
        this.isLoading = false
      },
      error: () => {
        this.isLoading = false
        this.loadError = true
      }
    })
  }

  save() {
    if (!this.applicationId || !this.canEdit()) {
      return
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched()
      return
    }

    this.isSaving = true
    this.resetFormFeedback()

    this.financeDataService.updateFundingApplication(this.applicationId, this.buildUpdatePayload()).subscribe({
      next: ({ content }) => {
        this.handleApplicationLoaded(content)
        this.isSaving = false
        this.saveSucceeded = true
      },
      error: (error) => {
        this.isSaving = false
        this.saveErrorCode = this.extractErrorCode(error)
      }
    })
  }

  publish() {
    if (!this.applicationId || !this.canPublish()) {
      return
    }

    if (this.form.controls.caseSummary.invalid) {
      this.form.markAllAsTouched()
      return
    }

    this.isPublishing = true
    this.resetFormFeedback()

    const publishPayload: PublishFundingApplicationDto = {
      consentAccepted: !!this.form.getRawValue().consentAccepted,
    }

    this.financeDataService.updateFundingApplication(this.applicationId, this.buildUpdatePayload())
      .pipe(
        switchMap(() => this.financeDataService.publishFundingApplication(this.applicationId!, publishPayload))
      )
      .subscribe({
        next: ({ content }) => {
          this.handleApplicationLoaded(content)
          this.isPublishing = false
          this.publishSucceeded = true
        },
        error: (error) => {
          this.isPublishing = false
          this.publishErrorCode = this.extractErrorCode(error)
        }
      })
  }

  cancel() {
    if (!this.applicationId || !this.canCancel()) {
      return
    }

    this.isCancelling = true
    this.resetFormFeedback()

    this.financeDataService.cancelFundingApplication(this.applicationId).subscribe({
      next: ({ content }) => {
        this.handleApplicationLoaded(content)
        this.isCancelling = false
        this.cancelSucceeded = true
      },
      error: (error) => {
        this.isCancelling = false
        this.cancelErrorCode = this.extractErrorCode(error)
      }
    })
  }

  patchForm(application: FundingApplicationDto) {
    this.form.patchValue({
      title: application.title || '',
      caseSummary: application.caseSummary || application.snapshotSummary || '',
      claimAmount: application.claimAmount ?? null,
      requestedAmount: application.requestedAmount ?? null,
      caseStage: application.caseStage || '',
      applicantType: application.applicantType || '',
      regionCode: application.regionCode || '',
      courtName: application.courtName || '',
      purposes: application.purposes ? [...application.purposes] : [],
      coverageType: application.coverageType || '',
      totalCostAmount: application.totalCostAmount ?? null,
      existingFundingAmount: application.existingFundingAmount ?? null,
      expectedRecoveryAmount: application.expectedRecoveryAmount ?? null,
      hasCounterClaim: !!application.hasCounterClaim,
      hasInterimMeasures: !!application.hasInterimMeasures,
      expectedDurationMonths: application.expectedDurationMonths ?? null,
      estimatedAdditionalCosts: application.estimatedAdditionalCosts ?? null,
      defendantName: application.defendantName || '',
      defendantType: application.defendantType || '',
      defendantSolvencyInfo: application.defendantSolvencyInfo || '',
      defendantHasProperty: !!application.defendantHasProperty,
      defendantBankruptcyInfo: application.defendantBankruptcyInfo || '',
      defendantEnforcementInfo: application.defendantEnforcementInfo || '',
      visibilityScope: application.visibilityScope || 'ALL',
      targetFactorIds: (application.targetFactors || []).map(factor => factor.factorProfileId),
      consentAccepted: !!application.consentAccepted,
    })
  }

  handleApplicationLoaded(application: FundingApplicationDto) {
    this.application = application
    this.applicationId = application.id
    this.patchForm(application)
    this.syncFormState()
  }

  getStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.application?.status || 'DRAFT'}`
  }

  canEdit(): boolean {
    return this.application?.status === 'DRAFT'
  }

  canPublish(): boolean {
    return this.application?.status === 'DRAFT'
  }

  canCancel(): boolean {
    return this.application?.status === 'DRAFT'
      || this.application?.status === 'PUBLISHED'
      || this.application?.status === 'OFFERS_RECEIVED'
      || this.application?.status === 'MATCHED'
  }

  canResubmit(): boolean {
    return this.application?.status === 'EXPIRED' || this.application?.status === 'CANCELLED'
  }

  resubmit() {
    if (!this.applicationId || !this.canResubmit()) {
      return
    }

    this.isResubmitting = true
    this.resetFormFeedback()

    this.financeDataService.resubmitFundingApplication(this.applicationId).subscribe({
      next: ({ content }) => {
        this.isResubmitting = false
        this.router.navigate(['/funding/applications', content.id], { replaceUrl: true })
      },
      error: (error) => {
        this.isResubmitting = false
        this.resubmitErrorCode = this.extractErrorCode(error)
      }
    })
  }

  canManageDocuments(): boolean {
    return this.application?.status === 'DRAFT'
  }

  hasPublicationDeadline(): boolean {
    return !!this.application?.publicationExpiresAt
  }

  canOpenOffersComparison(): boolean {
    return this.application?.status === 'OFFERS_RECEIVED' || this.application?.status === 'MATCHED'
  }

  getErrorTranslationKey(code: string | null, fallbackKey: string): string {
    const translationMap: Record<string, string> = {
      FUNDING_APPLICATION_TITLE_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_TITLE_REQUIRED',
      FUNDING_APPLICATION_TITLE_INVALID: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_TITLE_INVALID',
      FUNDING_APPLICATION_CASE_SUMMARY_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CASE_SUMMARY_REQUIRED',
      FUNDING_APPLICATION_CASE_STAGE_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CASE_STAGE_REQUIRED',
      FUNDING_APPLICATION_CLAIM_AMOUNT_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CLAIM_AMOUNT_REQUIRED',
      FUNDING_APPLICATION_CLAIM_AMOUNT_INVALID: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CLAIM_AMOUNT_INVALID',
      FUNDING_APPLICATION_CLAIM_AMOUNT_BELOW_MINIMUM: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CLAIM_AMOUNT_BELOW_MINIMUM',
      FUNDING_APPLICATION_APPLICANT_TYPE_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_APPLICANT_TYPE_REQUIRED',
      FUNDING_APPLICATION_APPLICANT_TYPE_INVALID: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_APPLICANT_TYPE_INVALID',
      FUNDING_APPLICATION_REQUESTED_AMOUNT_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_REQUESTED_AMOUNT_REQUIRED',
      FUNDING_APPLICATION_REQUESTED_AMOUNT_INVALID: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_REQUESTED_AMOUNT_INVALID',
      FUNDING_APPLICATION_REQUESTED_AMOUNT_EXCEEDS_CLAIM: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_REQUESTED_AMOUNT_EXCEEDS_CLAIM',
      FUNDING_APPLICATION_CONSENT_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CONSENT_REQUIRED',
      FUNDING_APPLICATION_PUBLISH_NOT_ALLOWED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_PUBLISH_NOT_ALLOWED',
      FUNDING_APPLICATION_CANCEL_NOT_ALLOWED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_CANCEL_NOT_ALLOWED',
      FUNDING_ANALYSIS_NOT_READY: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_ANALYSIS_NOT_READY',
      FUNDING_ANALYSIS_NOT_ELIGIBLE: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_ANALYSIS_NOT_ELIGIBLE',
      FUNDING_APPLICATION_DOCUMENT_UPLOAD_NOT_ALLOWED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_UPLOAD_NOT_ALLOWED',
      FUNDING_APPLICATION_DOCUMENT_DELETE_NOT_ALLOWED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_DELETE_NOT_ALLOWED',
      FUNDING_APPLICATION_DOCUMENT_NOT_FOUND: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_NOT_FOUND',
      FUNDING_APPLICATION_DOCUMENT_FILE_ID_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_FILE_ID_REQUIRED',
      FUNDING_APPLICATION_DOCUMENT_FILE_NAME_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_FILE_NAME_REQUIRED',
      FUNDING_APPLICATION_DOCUMENT_ORIGINAL_FILE_NAME_REQUIRED: 'FINANCE_APPLICATION.ERROR_CODES.FUNDING_APPLICATION_DOCUMENT_ORIGINAL_FILE_NAME_REQUIRED',
    }

    return code ? (translationMap[code] || fallbackKey) : fallbackKey
  }

  getSummaryText(): string {
    return this.application?.snapshotSummary || this.application?.caseSummary || ''
  }

  getRiskItems(): string[] {
    return this.application?.risks || []
  }

  getRelevantCases(): string[] {
    return this.application?.relevantCases || []
  }

  openDocumentPicker() {
    this.uploader?.triggerFileDialog()
  }

  uploadedFilesCount(files: File[]) {
    this.filesCount = files.length
    this.files = [...files]
  }

  attachDocuments() {
    if (!this.applicationId || !this.files.length || !this.canManageDocuments()) {
      return
    }

    this.isUploadingDocuments = true
    this.resetDocumentFeedback()

    const uploadableFiles: UploadableFile[] = this.files.map(file => ({ file, progress: 0 }))

    from(uploadableFiles).pipe(
      concatMap(fileObj =>
        this.financeDataService.uploadFundingApplicationFile(fileObj).pipe(
          filter((response): response is { percent: number; fileData: FileDataDto } => !!response.fileData),
          switchMap(response => this.financeDataService.attachFundingApplicationDocument(this.applicationId!, {
            fileId: response.fileData.fileId,
            storageFileName: response.fileData.fileName,
            originalFileName: response.fileData.originalFileName || fileObj.file.name,
            mimeType: fileObj.file.type || '',
          }))
        )
      ),
      toArray()
    ).subscribe({
      next: () => {
        this.isUploadingDocuments = false
        this.documentUploadSucceeded = true
        this.files = []
        this.filesCount = 0
        this.uploader?.clearFileList()
        this.loadDocuments(this.applicationId!)
      },
      error: (error) => {
        this.isUploadingDocuments = false
        this.documentUploadErrorCode = this.extractErrorCode(error)
        this.loadDocuments(this.applicationId!)
      }
    })
  }

  removeDocument(document: FundingApplicationDocumentDto) {
    if (!this.applicationId || !this.canManageDocuments()) {
      return
    }

    this.removingDocumentId = document.id
    this.resetDocumentFeedback()

    this.financeDataService.deleteFundingApplicationDocument(this.applicationId, document.id).subscribe({
      next: () => {
        this.documents = this.documents.filter(item => item.id !== document.id)
        this.removingDocumentId = null
        this.documentDeleteSucceeded = true
      },
      error: (error) => {
        this.removingDocumentId = null
        this.documentDeleteErrorCode = this.extractErrorCode(error)
      }
    })
  }

  downloadDocument(document: FundingApplicationDocumentDto) {
    this.financeDataService.downloadFundingApplicationFile(document.storageFileName).subscribe({
      next: (response) => {
        this.fileSaveService.FileSaveOriginalName(response)
      }
    })
  }

  private loadReferenceConfig() {
    this.financeDataService.getReferenceConfig().subscribe({
      next: ({ content }) => {
        this.purposeOptions = content.purposes || []
        this.coverageTypeOptions = content.coverageTypes || []
        this.caseStageOptions = content.caseStages || []
        this.regionOptions = content.regions || []
        this.defendantTypeOptions = content.defendantTypes || []
        this.visibilityScopeOptions = content.visibilityScopes || []
        this.applicantTypeOptions = content.applicantTypes || []
        this.claimLimitIndividual = content.claimLimitIndividual ?? null
        this.claimLimitLegal = content.claimLimitLegal ?? null
      },
      error: () => {
        // справочники не критичны для рендера формы — оставляем пустыми
      }
    })
  }

  // Лимит цены иска для выбранного типа заявителя (для подсказки в поле «Сумма иска»).
  currentClaimLimit(): number | null {
    switch (this.form.controls.applicantType.value) {
      case 'INDIVIDUAL':
        return this.claimLimitIndividual
      case 'LEGAL_ENTITY':
        return this.claimLimitLegal
      default:
        return null
    }
  }

  // Отказ от ответственности показывается, пока заявку можно редактировать и он ещё не принят.
  showDisclaimer(): boolean {
    return !this.disclaimerAccepted && !this.isLoading && !this.loadError && this.canEdit()
  }

  acceptDisclaimer() {
    this.disclaimerAccepted = true
  }

  declineDisclaimer() {
    this.router.navigate(['/funding/applications'])
  }

  optionLabel(option: ReferenceOptionDto): string {
    return this.translateService.currentLang === 'kk'
      ? (option.labelKk || option.labelRu)
      : (option.labelRu || option.labelKk)
  }

  resolveLabel(options: ReferenceOptionDto[], code?: string | null): string {
    if (!code) {
      return ''
    }
    const found = options.find(o => o.code === code)
    return found ? this.optionLabel(found) : code
  }

  isPurposeSelected(code: string): boolean {
    return (this.form.controls.purposes.value || []).includes(code)
  }

  togglePurpose(code: string) {
    if (!this.canEdit()) {
      return
    }
    const current = [...(this.form.controls.purposes.value || [])]
    const index = current.indexOf(code)
    if (index >= 0) {
      current.splice(index, 1)
    } else {
      current.push(code)
    }
    this.form.controls.purposes.setValue(current)
    this.form.controls.purposes.markAsDirty()
  }

  isPartialCoverage(): boolean {
    return this.form.controls.coverageType.value === 'PARTIAL'
  }

  private loadFactorDirectory() {
    this.financeDataService.getFactorDirectory().subscribe({
      next: ({ content }) => {
        this.factorDirectory = content || []
      },
      error: () => {
        this.factorDirectory = []
      }
    })
  }

  isTargetedVisibility(): boolean {
    const scope = this.form.controls.visibilityScope.value
    return scope === 'LIMITED' || scope === 'SPECIFIC'
  }

  isTargetFactorSelected(factorProfileId: string): boolean {
    return (this.form.controls.targetFactorIds.value || []).includes(factorProfileId)
  }

  toggleTargetFactor(factorProfileId: string) {
    if (!this.canEdit()) {
      return
    }
    const isSpecific = this.form.controls.visibilityScope.value === 'SPECIFIC'
    let current = [...(this.form.controls.targetFactorIds.value || [])]
    const index = current.indexOf(factorProfileId)
    if (index >= 0) {
      current.splice(index, 1)
    } else if (isSpecific) {
      // «конкретный инвестор» — ровно один адресат
      current = [factorProfileId]
    } else {
      current.push(factorProfileId)
    }
    this.form.controls.targetFactorIds.setValue(current)
    this.form.controls.targetFactorIds.markAsDirty()
  }

  private buildUpdatePayload(): UpdateFundingApplicationDto {
    const rawValue = this.form.getRawValue()

    const isPartial = rawValue.coverageType === 'PARTIAL'

    // Поля title и requestedAmount убраны из упрощённой формы, но обязательны на бэкенде:
    // title выводим из резюме дела; requestedAmount ВСЕГДА приравниваем к цене иска
    // (иначе старое значение скрытого поля может превысить цену иска → ошибка публикации).
    const derivedTitle = (rawValue.title || rawValue.caseSummary || '').trim().slice(0, 255)

    return {
      title: derivedTitle,
      caseSummary: rawValue.caseSummary || '',
      claimAmount: rawValue.claimAmount ?? null,
      requestedAmount: rawValue.claimAmount ?? null,
      caseStage: rawValue.caseStage || '',
      applicantType: rawValue.applicantType || null,
      regionCode: rawValue.regionCode || '',
      courtName: rawValue.courtName || '',
      purposes: rawValue.purposes ?? [],
      coverageType: rawValue.coverageType || null,
      // суммы «частичного» покрытия имеют смысл только при PARTIAL — иначе чистим
      totalCostAmount: isPartial ? (rawValue.totalCostAmount ?? null) : null,
      existingFundingAmount: isPartial ? (rawValue.existingFundingAmount ?? null) : null,
      expectedRecoveryAmount: rawValue.expectedRecoveryAmount ?? null,
      hasCounterClaim: rawValue.hasCounterClaim ?? null,
      hasInterimMeasures: rawValue.hasInterimMeasures ?? null,
      expectedDurationMonths: rawValue.expectedDurationMonths ?? null,
      estimatedAdditionalCosts: rawValue.estimatedAdditionalCosts ?? null,
      defendantName: rawValue.defendantName || '',
      defendantType: rawValue.defendantType || null,
      defendantSolvencyInfo: rawValue.defendantSolvencyInfo || '',
      defendantHasProperty: rawValue.defendantHasProperty ?? null,
      defendantBankruptcyInfo: rawValue.defendantBankruptcyInfo || '',
      defendantEnforcementInfo: rawValue.defendantEnforcementInfo || '',
      visibilityScope: rawValue.visibilityScope || 'ALL',
      // адресаты передаются только при адресном размещении — иначе пусто
      targetFactorIds: this.isTargetedVisibility() ? (rawValue.targetFactorIds ?? []) : [],
    }
  }

  private syncFormState() {
    if (this.canEdit()) {
      this.form.enable({ emitEvent: false })
      return
    }

    this.form.disable({ emitEvent: false })
  }

  private loadDocuments(applicationId: string) {
    this.isDocumentsLoading = true
    this.documentsLoadError = false

    this.financeDataService.getFundingApplicationDocuments(applicationId).subscribe({
      next: ({ content }) => {
        this.documents = content
        this.isDocumentsLoading = false
      },
      error: () => {
        this.documents = []
        this.documentsLoadError = true
        this.isDocumentsLoading = false
      }
    })
  }

  private resetFormFeedback() {
    this.saveSucceeded = false
    this.publishSucceeded = false
    this.cancelSucceeded = false
    this.saveErrorCode = null
    this.publishErrorCode = null
    this.cancelErrorCode = null
  }

  private resetDocumentFeedback() {
    this.documentUploadSucceeded = false
    this.documentDeleteSucceeded = false
    this.documentUploadErrorCode = null
    this.documentDeleteErrorCode = null
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
