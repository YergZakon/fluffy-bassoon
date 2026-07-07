import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { concatMap, filter, from, switchMap, toArray } from 'rxjs';
import { FileDataDto, UploadableFile } from '../../../../models/global.models';
import { FileSaveService } from '../../../../services/file-save.service';
import { FactorDocumentDto, FactorProfileDto, UpdateFactorProfileDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-factor-verification-status',
  templateUrl: './factor-verification-status.component.html',
  styleUrls: ['./factor-verification-status.component.scss']
})
export class FactorVerificationStatusComponent implements OnInit {
  profile: FactorProfileDto | null = null
  documents: FactorDocumentDto[] = []
  isLoading = true
  hasError = false
  isDocumentsLoading = false
  isSaving = false
  isSubmitting = false
  isUploadingDocuments = false
  removingDocumentId: number | null = null
  saveSucceeded = false
  submitSucceeded = false
  saveErrorCode: string | null = null
  submitErrorCode: string | null = null
  documentUploadErrorCode: string | null = null
  documentDeleteErrorCode: string | null = null
  documentUploadSucceeded = false
  documentDeleteSucceeded = false
  files: File[] = []

  form = {
    companyName: '',
    bin: '',
    legalAddress: '',
    website: '',
    contactPersonName: '',
    contactPersonPhone: '',
    companyEmail: '',
  }

  constructor(
    private financeDataService: FinanceDataService,
    private fileSaveService: FileSaveService,
    private router: Router,
  ) {
  }

  ngOnInit() {
    this.loadProfile()
  }

  loadProfile() {
    this.isLoading = true
    this.hasError = false
    this.resetFeedback()

    this.financeDataService.getMyFactorProfile().subscribe({
      next: ({ content }) => {
        this.handleProfileLoaded(content)
        this.loadDocuments()
        this.isLoading = false
      },
      error: () => {
        this.isLoading = false
        this.hasError = true
      }
    })
  }

  loadDocuments() {
    this.isDocumentsLoading = true
    this.financeDataService.getMyFactorDocuments().subscribe({
      next: ({ content }) => {
        this.documents = content || []
        this.isDocumentsLoading = false
      },
      error: (error) => {
        this.documents = []
        this.documentUploadErrorCode = this.extractErrorCode(error)
        this.isDocumentsLoading = false
      }
    })
  }

  save() {
    if (!this.canEdit()) {
      return
    }

    this.isSaving = true
    this.resetFeedback()

    this.financeDataService.updateMyFactorProfile(this.buildPayload()).subscribe({
      next: ({ content }) => {
        this.handleProfileLoaded(content)
        this.isSaving = false
        this.saveSucceeded = true
      },
      error: (error) => {
        this.isSaving = false
        this.saveErrorCode = this.extractErrorCode(error)
      }
    })
  }

  submit() {
    if (!this.profile) {
      return
    }

    this.isSubmitting = true
    this.resetFeedback()

    this.financeDataService.updateMyFactorProfile(this.buildPayload())
      .pipe(
        switchMap(() => this.financeDataService.submitMyFactorProfile())
      )
      .subscribe({
        next: ({ content }) => {
          this.handleProfileLoaded(content)
          this.isSubmitting = false
          this.submitSucceeded = true
        },
        error: (error) => {
          this.isSubmitting = false
          this.submitErrorCode = this.extractErrorCode(error)
        }
      })
  }

  onFilesSelected(event: Event) {
    const input = event.target as HTMLInputElement
    this.files = Array.from(input.files || [])
  }

  attachDocuments() {
    if (!this.files.length || !this.canManageDocuments()) {
      return
    }

    this.isUploadingDocuments = true
    this.documentUploadErrorCode = null
    this.documentUploadSucceeded = false

    from(this.files).pipe(
      concatMap((file) => this.financeDataService.uploadFinanceFile({
        file,
        progress: 0,
      } as UploadableFile).pipe(
        filter((response) => !!response.fileData),
        switchMap((response) => this.financeDataService.attachMyFactorDocument(this.mapUploadedFile(response.fileData!, file)))
      )),
      toArray()
    ).subscribe({
      next: () => {
        this.isUploadingDocuments = false
        this.documentUploadSucceeded = true
        this.files = []
        this.loadDocuments()
      },
      error: (error) => {
        this.isUploadingDocuments = false
        this.documentUploadErrorCode = this.extractErrorCode(error)
      }
    })
  }

  deleteDocument(document: FactorDocumentDto) {
    if (!this.canManageDocuments()) {
      return
    }

    this.removingDocumentId = document.id
    this.documentDeleteErrorCode = null
    this.documentDeleteSucceeded = false

    this.financeDataService.deleteMyFactorDocument(document.id).subscribe({
      next: () => {
        this.removingDocumentId = null
        this.documentDeleteSucceeded = true
        this.documents = this.documents.filter((item) => item.id !== document.id)
      },
      error: (error) => {
        this.removingDocumentId = null
        this.documentDeleteErrorCode = this.extractErrorCode(error)
      }
    })
  }

  downloadDocument(document: FactorDocumentDto) {
    this.financeDataService.downloadFinanceFile(document.storageFileName).subscribe({
      next: (response) => {
        if (response.body) {
          this.fileSaveService.loadFile(response.body, document.originalFileName || document.storageFileName)
        }
      }
    })
  }

  openMarketplace() {
    this.router.navigate(['/factor/marketplace'])
  }

  handleProfileLoaded(profile: FactorProfileDto) {
    this.profile = profile
    this.form = {
      companyName: profile.companyName || '',
      bin: profile.bin || '',
      legalAddress: profile.legalAddress || '',
      website: profile.website || '',
      contactPersonName: profile.contactPersonName || '',
      contactPersonPhone: profile.contactPersonPhone || '',
      companyEmail: profile.companyEmail || '',
    }
  }

  buildPayload(): UpdateFactorProfileDto {
    return {
      companyName: this.form.companyName,
      bin: this.form.bin,
      legalAddress: this.form.legalAddress,
      website: this.form.website,
      contactPersonName: this.form.contactPersonName,
      contactPersonPhone: this.form.contactPersonPhone,
      companyEmail: this.form.companyEmail,
    }
  }

  mapUploadedFile(fileData: FileDataDto, file: File) {
    return {
      fileId: fileData.fileId,
      storageFileName: fileData.fileName,
      originalFileName: fileData.originalFileName || file.name,
      mimeType: file.type || undefined,
      documentCategory: 'verification_attachment',
    }
  }

  canEdit(): boolean {
    return !!this.profile?.editable
  }

  canManageDocuments(): boolean {
    return !!this.profile?.editable
  }

  canSubmitProfile(): boolean {
    return !!this.profile
      && !!this.profile.editable
      && !!this.form.companyName.trim()
      && /^\d{12}$/.test(this.form.bin.trim())
      && !!this.form.legalAddress.trim()
      && !!this.form.contactPersonName.trim()
      && !!this.form.contactPersonPhone.trim()
      && !!this.form.companyEmail.trim()
      && this.documents.length > 0
  }

  getStatusKey(status?: string): string {
    return `FACTOR_VERIFICATION.STATUSES.${(status || 'draft').toUpperCase()}`
  }

  getErrorTranslationKey(code: string | null, fallbackKey: string): string {
    return code ? `FACTOR_VERIFICATION.ERROR_CODES.${code}` : fallbackKey
  }

  hasSelectedFiles(): boolean {
    return this.files.length > 0
  }

  private resetFeedback() {
    this.saveSucceeded = false
    this.submitSucceeded = false
    this.saveErrorCode = null
    this.submitErrorCode = null
    this.documentUploadSucceeded = false
    this.documentDeleteSucceeded = false
    this.documentUploadErrorCode = null
    this.documentDeleteErrorCode = null
  }

  private extractErrorCode(error: any): string | null {
    return error?.error?.code || null
  }
}
