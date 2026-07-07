import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, forkJoin } from 'rxjs';
import { FileUploaderComponent } from '../../../../components/file-uploader/file-uploader.component';
import { FileDataDto, UploadableFile } from '../../../../models/global.models';
import {
  CreateFactorOfferDto,
  FactorMarketplaceApplicationDetailDto,
  FactorOfferDto
} from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-offer-form',
  templateUrl: './factor-offer-form.component.html',
  styleUrls: ['./factor-offer-form.component.scss']
})
export class FactorOfferFormComponent implements OnInit {
  @ViewChild(FileUploaderComponent) uploader?: FileUploaderComponent

  applicationId: string | null = null
  application: FactorMarketplaceApplicationDetailDto | null = null
  currentDraft: FactorOfferDto | null = null
  activeOffer: FactorOfferDto | null = null
  contractFile: {
    contractFileId: number
    contractStorageFileName: string
    contractOriginalFileName: string
    contractMimeType?: string
  } | null = null

  isLoading = true
  loadError = false
  accessDenied = false
  isSaving = false
  isSending = false
  isUploadingContract = false
  saveSucceeded = false
  contractUploadSucceeded = false
  saveErrorCode: string | null = null
  sendErrorCode: string | null = null
  contractUploadErrorCode: string | null = null
  filesCount = 0
  files: File[] = []

  form = this.formBuilder.group({
    offeredAmount: [null as number | null, [Validators.required, Validators.min(0.01)]],
    commissionPercent: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(100)]],
    validUntil: ['', [Validators.required]],
    conditionsText: ['', [Validators.required, Validators.maxLength(8000)]],
  })

  constructor(
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    const applicationId = this.activatedRoute.snapshot.paramMap.get('applicationId')
    if (!applicationId) {
      this.isLoading = false
      this.loadError = true
      return
    }

    this.applicationId = applicationId
    this.loadContext(applicationId)
  }

  loadContext(applicationId: string) {
    this.isLoading = true
    this.loadError = false
    this.accessDenied = false
    this.resetFeedback()

    forkJoin({
      applicationResponse: this.financeDataService.getFactorMarketplaceApplication(applicationId),
      offersResponse: this.financeDataService.getFactorOffers(applicationId),
    }).subscribe({
      next: ({ applicationResponse, offersResponse }) => {
        this.application = applicationResponse.content

        const offers = offersResponse.content || []
        this.currentDraft = offers.find(offer => offer.status === 'DRAFT') || null
        this.activeOffer = offers.find(offer => offer.status === 'ACTIVE') || null

        if (this.currentDraft) {
          this.patchForm(this.currentDraft)
          this.patchContract(this.currentDraft)
        }

        this.syncFormState()
        this.isLoading = false
      },
      error: (error) => {
        this.accessDenied = error?.status === 403
        this.loadError = !this.accessDenied
        this.isLoading = false
      }
    })
  }

  saveDraft() {
    if (!this.applicationId || !this.canEdit()) {
      return
    }

    if (this.form.invalid || !this.contractFile) {
      this.form.markAllAsTouched()
      if (!this.contractFile) {
        this.contractUploadErrorCode = 'FACTOR_OFFER_CONTRACT_REQUIRED'
      }
      return
    }

    this.isSaving = true
    this.resetFeedback()

    this.financeDataService.createFactorOffer(this.buildPayload()).subscribe({
      next: ({ content }) => {
        this.currentDraft = content
        this.patchForm(content)
        this.patchContract(content)
        this.saveSucceeded = true
        this.isSaving = false
      },
      error: (error) => {
        this.saveErrorCode = this.extractErrorCode(error)
        this.isSaving = false
      }
    })
  }

  sendOffer() {
    if (!this.applicationId || !this.canEdit()) {
      return
    }

    if (this.form.invalid || !this.contractFile) {
      this.form.markAllAsTouched()
      if (!this.contractFile) {
        this.contractUploadErrorCode = 'FACTOR_OFFER_CONTRACT_REQUIRED'
      }
      return
    }

    this.isSending = true
    this.resetFeedback()

    this.financeDataService.createFactorOffer(this.buildPayload()).subscribe({
      next: ({ content }) => {
        this.financeDataService.sendFactorOffer(content.id).subscribe({
          next: ({ content: sentOffer }) => {
            this.isSending = false
            this.router.navigate(['/factor/offers', sentOffer.id], { replaceUrl: true })
          },
          error: (error) => {
            this.sendErrorCode = this.extractErrorCode(error)
            this.isSending = false
          }
        })
      },
      error: (error) => {
        this.sendErrorCode = this.extractErrorCode(error)
        this.isSending = false
      }
    })
  }

  openContractPicker() {
    this.uploader?.triggerFileDialog()
  }

  uploadedFilesCount(files: File[]) {
    this.filesCount = files.length
    this.files = files.length ? [files[0]] : []
  }

  uploadContract() {
    if (!this.files.length || !this.canEdit()) {
      return
    }

    this.isUploadingContract = true
    this.contractUploadSucceeded = false
    this.contractUploadErrorCode = null

    const fileObj: UploadableFile = {
      file: this.files[0],
      progress: 0,
    }

    this.financeDataService.uploadFundingApplicationFile(fileObj)
      .pipe(
        filter((response): response is { percent: number; fileData: FileDataDto } => !!response.fileData)
      )
      .subscribe({
        next: ({ fileData }) => {
          this.contractFile = {
            contractFileId: fileData.fileId,
            contractStorageFileName: fileData.fileName,
            contractOriginalFileName: fileData.originalFileName || this.files[0].name,
            contractMimeType: this.files[0].type || '',
          }
          this.files = []
          this.filesCount = 0
          this.uploader?.clearFileList()
          this.isUploadingContract = false
          this.contractUploadSucceeded = true
        },
        error: (error) => {
          this.contractUploadErrorCode = this.extractErrorCode(error)
          this.isUploadingContract = false
        }
      })
  }

  canEdit(): boolean {
    return !this.activeOffer
  }

  hasExistingDraft(): boolean {
    return this.currentDraft?.status === 'DRAFT'
  }

  hasContract(): boolean {
    return !!this.contractFile?.contractFileId
  }

  getOfferStatusKey(): string {
    return `FINANCE_OFFER.STATUS_${this.currentDraft?.status || 'DRAFT'}`
  }

  getApplicationStatusKey(): string {
    return `FINANCE_APPLICATION.STATUS_${this.application?.status || 'PUBLISHED'}`
  }

  getErrorTranslationKey(code: string | null, fallbackKey: string): string {
    const translationMap: Record<string, string> = {
      FACTOR_ACTIVE_OFFER_ALREADY_EXISTS: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_ACTIVE_OFFER_ALREADY_EXISTS',
      FACTOR_OFFER_AMOUNT_INVALID: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_AMOUNT_INVALID',
      FACTOR_OFFER_COMMISSION_INVALID: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_COMMISSION_INVALID',
      FACTOR_OFFER_CONDITIONS_REQUIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_CONDITIONS_REQUIRED',
      FACTOR_OFFER_CONDITIONS_INVALID: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_CONDITIONS_INVALID',
      FACTOR_OFFER_CONTRACT_REQUIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_CONTRACT_REQUIRED',
      FACTOR_OFFER_CONTRACT_FILE_NAME_REQUIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_CONTRACT_FILE_NAME_REQUIRED',
      FACTOR_OFFER_CONTRACT_ORIGINAL_FILE_NAME_REQUIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_CONTRACT_ORIGINAL_FILE_NAME_REQUIRED',
      FACTOR_OFFER_VALID_UNTIL_REQUIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_VALID_UNTIL_REQUIRED',
      FACTOR_OFFER_VALID_UNTIL_OUT_OF_RANGE: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_VALID_UNTIL_OUT_OF_RANGE',
      FACTOR_OFFER_APPLICATION_NOT_AVAILABLE: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_APPLICATION_NOT_AVAILABLE',
      FACTOR_OFFER_APPLICATION_EXPIRED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_APPLICATION_EXPIRED',
      FACTOR_OFFER_SEND_NOT_ALLOWED: 'FACTOR_OFFER_FORM.ERROR_CODES.FACTOR_OFFER_SEND_NOT_ALLOWED',
    }

    return code ? (translationMap[code] || fallbackKey) : fallbackKey
  }

  private patchForm(offer: FactorOfferDto) {
    this.form.patchValue({
      offeredAmount: offer.offeredAmount ?? null,
      commissionPercent: offer.commissionPercent ?? null,
      validUntil: this.toDateTimeLocalValue(offer.validUntil),
      conditionsText: offer.conditionsText || '',
    })
  }

  private patchContract(offer: FactorOfferDto) {
    if (!offer.contractFileId || !offer.contractStorageFileName || !offer.contractOriginalFileName) {
      return
    }

    this.contractFile = {
      contractFileId: offer.contractFileId,
      contractStorageFileName: offer.contractStorageFileName,
      contractOriginalFileName: offer.contractOriginalFileName,
      contractMimeType: offer.contractMimeType || '',
    }
  }

  private buildPayload(): CreateFactorOfferDto {
    const rawValue = this.form.getRawValue()

    return {
      applicationId: this.applicationId!,
      offeredAmount: rawValue.offeredAmount || 0,
      commissionPercent: rawValue.commissionPercent || 0,
      validUntil: this.normalizeDateTimeForApi(rawValue.validUntil || ''),
      conditionsText: rawValue.conditionsText || '',
      contractFileId: this.contractFile!.contractFileId,
      contractStorageFileName: this.contractFile!.contractStorageFileName,
      contractOriginalFileName: this.contractFile!.contractOriginalFileName,
      contractMimeType: this.contractFile!.contractMimeType || '',
    }
  }

  private normalizeDateTimeForApi(value: string): string {
    return value && value.length === 16 ? `${value}:00` : value
  }

  private toDateTimeLocalValue(value?: string): string {
    return value ? value.substring(0, 16) : ''
  }

  private syncFormState() {
    if (this.canEdit()) {
      this.form.enable({ emitEvent: false })
      return
    }

    this.form.disable({ emitEvent: false })
  }

  private resetFeedback() {
    this.saveSucceeded = false
    this.contractUploadSucceeded = false
    this.saveErrorCode = null
    this.sendErrorCode = null
    this.contractUploadErrorCode = null
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
