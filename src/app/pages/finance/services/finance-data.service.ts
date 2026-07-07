import { Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FileDataDto, UploadableFile } from '../../../models/global.models';
import { ResponseDto } from '../../../models/global.models';
import { ApiService } from '../../../services/api/api.service';
import {
  AdditionalAnalysisRequestDto,
  AdminFactorDecisionDto,
  AdminFactorProfileCardDto,
  AdminFactorProfileDetailDto,
  AdminEmailDeliverySort,
  AdminEmailDeliveryDto,
  AdminEmailDeliverySummaryDto,
  AdminFundingApplicationCardDto,
  AdminFundingApplicationDetailDto,
  AdminMatchCardDto,
  AdminMatchDetailDto,
  AuditLogDto,
  AttachFactorDocumentDto,
  BulkEmailRetryResultDto,
  CreateAdditionalAnalysisDto,
  AttachFundingApplicationDocumentDto,
  CreateFactorOfferDto,
  CreateFundingApplicationDto,
  FactorApplicationAdditionalAnalysisDto,
  FactorMarketplaceApplicationCardDto,
  FactorMarketplaceApplicationDetailDto,
  FactorDocumentDto,
  FactorDirectoryDto,
  FactorMatchDto,
  FactorOfferDto,
  FactorProfileDto,
  FactorMarketplaceSort,
  FinanceReferenceConfigDto,
  FundingApplicationDto,
  FundingApplicationDocumentDto,
  NotificationDto,
  PublishFundingApplicationDto,
  SystemSettingDto,
  UnreadNotificationCountDto,
  UserMatchDto,
  UserOfferDto,
  UpdateFundingApplicationDto,
  UpdateFactorProfileDto,
  UpdateSystemSettingDto
} from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class FinanceDataService {

  constructor(
    private apiService: ApiService,
  ) {
  }

  getReferenceConfig(): Observable<ResponseDto<FinanceReferenceConfigDto>> {
    return this.apiService.httpGet<ResponseDto<FinanceReferenceConfigDto>>('/finance/config/reference')
  }

  getAdminSettings(): Observable<ResponseDto<SystemSettingDto[]>> {
    return this.apiService.httpGet<ResponseDto<SystemSettingDto[]>>('/finance/admin/settings')
  }

  getAdminAudit(params: {
    page: number
    size: number
    entityType?: string
    action?: string
    actorRole?: string
    actorEmail?: string
  }): Observable<ResponseDto<AuditLogDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.entityType) {
      queryParams['entityType'] = params.entityType
    }
    if (params.action) {
      queryParams['action'] = params.action
    }
    if (params.actorRole) {
      queryParams['actorRole'] = params.actorRole
    }
    if (params.actorEmail) {
      queryParams['actorEmail'] = params.actorEmail
    }

    return this.apiService.httpGet<ResponseDto<AuditLogDto[]>>('/finance/admin/audit', queryParams)
  }

  getAdminFactors(params: {
    page: number
    size: number
    status?: string
    search?: string
  }): Observable<ResponseDto<AdminFactorProfileCardDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.status) {
      queryParams['status'] = params.status
    }
    if (params.search) {
      queryParams['search'] = params.search
    }

    return this.apiService.httpGet<ResponseDto<AdminFactorProfileCardDto[]>>('/finance/admin/factors', queryParams)
  }

  getAdminFactor(id: string | number): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpGet<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}`)
  }

  getAdminApplications(params: {
    page: number
    size: number
    status?: string
    caseStage?: string
    regionCode?: string
    search?: string
  }): Observable<ResponseDto<AdminFundingApplicationCardDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.status) {
      queryParams['status'] = params.status
    }
    if (params.caseStage) {
      queryParams['caseStage'] = params.caseStage
    }
    if (params.regionCode) {
      queryParams['regionCode'] = params.regionCode
    }
    if (params.search) {
      queryParams['search'] = params.search
    }

    return this.apiService.httpGet<ResponseDto<AdminFundingApplicationCardDto[]>>('/finance/admin/applications', queryParams)
  }

  getAdminApplication(id: string): Observable<ResponseDto<AdminFundingApplicationDetailDto>> {
    return this.apiService.httpGet<ResponseDto<AdminFundingApplicationDetailDto>>(`/finance/admin/applications/${id}`)
  }

  getAdminMatches(params: {
    page: number
    size: number
    status?: string
    applicationId?: string
    factorProfileId?: string
    search?: string
  }): Observable<ResponseDto<AdminMatchCardDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.status) {
      queryParams['status'] = params.status
    }
    if (params.applicationId) {
      queryParams['applicationId'] = params.applicationId
    }
    if (params.factorProfileId) {
      queryParams['factorProfileId'] = params.factorProfileId
    }
    if (params.search) {
      queryParams['search'] = params.search
    }

    return this.apiService.httpGet<ResponseDto<AdminMatchCardDto[]>>('/finance/admin/matches', queryParams)
  }

  getAdminMatch(id: string): Observable<ResponseDto<AdminMatchDetailDto>> {
    return this.apiService.httpGet<ResponseDto<AdminMatchDetailDto>>(`/finance/admin/matches/${id}`)
  }

  approveAdminFactor(id: string | number, data: AdminFactorDecisionDto): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpPost<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}/approve`, data)
  }

  requestRevisionAdminFactor(id: string | number, data: AdminFactorDecisionDto): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpPost<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}/request-revision`, data)
  }

  rejectAdminFactor(id: string | number, data: AdminFactorDecisionDto): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpPost<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}/reject`, data)
  }

  blockAdminFactor(id: string | number, data: AdminFactorDecisionDto): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpPost<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}/block`, data)
  }

  unblockAdminFactor(id: string | number, data: AdminFactorDecisionDto): Observable<ResponseDto<AdminFactorProfileDetailDto>> {
    return this.apiService.httpPost<ResponseDto<AdminFactorProfileDetailDto>>(`/finance/admin/factors/${id}/unblock`, data)
  }

  blockAdminUser(authUserId: string | number): Observable<ResponseDto<void>> {
    return this.apiService.httpPost<ResponseDto<void>>(`/finance/admin/users/${authUserId}/block`, {})
  }

  unblockAdminUser(authUserId: string | number): Observable<ResponseDto<void>> {
    return this.apiService.httpPost<ResponseDto<void>>(`/finance/admin/users/${authUserId}/unblock`, {})
  }

  getAdminEmailDeliveries(params: {
    page: number
    size: number
    status?: string
    recipientRole?: string
    type?: string
    failureReasonCode?: string
    hasFailureReason?: boolean
    onlyRetryable?: boolean
    onlyStaleProcessing?: boolean
    onlyRecoverable?: boolean
    updatedWithinHours?: number
    sort?: AdminEmailDeliverySort
  }): Observable<ResponseDto<AdminEmailDeliveryDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.status) {
      queryParams['status'] = params.status
    }
    if (params.recipientRole) {
      queryParams['recipientRole'] = params.recipientRole
    }
    if (params.type) {
      queryParams['type'] = params.type
    }
    if (params.failureReasonCode) {
      queryParams['failureReasonCode'] = params.failureReasonCode
    }
    if (params.hasFailureReason !== undefined) {
      queryParams['hasFailureReason'] = params.hasFailureReason.toString()
    }
    if (params.onlyRetryable !== undefined) {
      queryParams['onlyRetryable'] = params.onlyRetryable.toString()
    }
    if (params.onlyStaleProcessing !== undefined) {
      queryParams['onlyStaleProcessing'] = params.onlyStaleProcessing.toString()
    }
    if (params.onlyRecoverable !== undefined) {
      queryParams['onlyRecoverable'] = params.onlyRecoverable.toString()
    }
    if (params.updatedWithinHours !== undefined) {
      queryParams['updatedWithinHours'] = params.updatedWithinHours.toString()
    }
    if (params.sort) {
      queryParams['sort'] = params.sort
    }

    return this.apiService.httpGet<ResponseDto<AdminEmailDeliveryDto[]>>('/finance/admin/notifications/email-deliveries', queryParams)
  }

  getAdminEmailDeliverySummary(): Observable<ResponseDto<AdminEmailDeliverySummaryDto>> {
    return this.apiService.httpGet<ResponseDto<AdminEmailDeliverySummaryDto>>('/finance/admin/notifications/email-deliveries/summary')
  }

  retryAdminEmailDelivery(id: string): Observable<ResponseDto<AdminEmailDeliveryDto>> {
    return this.apiService.httpPost<ResponseDto<AdminEmailDeliveryDto>>(`/finance/admin/notifications/${id}/retry-email`, {})
  }

  retryAdminEmailDeliveries(ids: string[]): Observable<ResponseDto<BulkEmailRetryResultDto>> {
    return this.apiService.httpPost<ResponseDto<BulkEmailRetryResultDto>>(
      '/finance/admin/notifications/retry-email-batch',
      { ids }
    )
  }

  getMyNotifications(params: {
    page: number
    size: number
    recipientRole?: string
  }): Observable<ResponseDto<NotificationDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
    }

    if (params.recipientRole) {
      queryParams['recipientRole'] = params.recipientRole
    }

    return this.apiService.httpGet<ResponseDto<NotificationDto[]>>('/finance/notifications', queryParams)
  }

  getMyUnreadNotificationCount(): Observable<ResponseDto<UnreadNotificationCountDto>> {
    return this.apiService.httpGet<ResponseDto<UnreadNotificationCountDto>>('/finance/notifications/unread-count')
  }

  markNotificationAsRead(id: string): Observable<ResponseDto<NotificationDto>> {
    return this.apiService.httpPost<ResponseDto<NotificationDto>>(`/finance/notifications/${id}/read`, {})
  }

  markAllNotificationsAsRead(): Observable<ResponseDto<UnreadNotificationCountDto>> {
    return this.apiService.httpPost<ResponseDto<UnreadNotificationCountDto>>('/finance/notifications/read-all', {})
  }

  updateAdminSetting(key: string, data: UpdateSystemSettingDto): Observable<ResponseDto<SystemSettingDto>> {
    return this.apiService.httpPatchGroup<ResponseDto<SystemSettingDto>>(`/finance/admin/settings/${key}`, data)
  }

  getMyFactorProfile(): Observable<ResponseDto<FactorProfileDto>> {
    return this.apiService.httpGet<ResponseDto<FactorProfileDto>>('/finance/factor/profile')
  }

  updateMyFactorProfile(data: UpdateFactorProfileDto): Observable<ResponseDto<FactorProfileDto>> {
    return this.apiService.httpPatchGroup<ResponseDto<FactorProfileDto>>('/finance/factor/profile', data)
  }

  submitMyFactorProfile(): Observable<ResponseDto<FactorProfileDto>> {
    return this.apiService.httpPost<ResponseDto<FactorProfileDto>>('/finance/factor/profile/submit', {})
  }

  getMyFactorDocuments(): Observable<ResponseDto<FactorDocumentDto[]>> {
    return this.apiService.httpGet<ResponseDto<FactorDocumentDto[]>>('/finance/factor/profile/documents')
  }

  attachMyFactorDocument(data: AttachFactorDocumentDto): Observable<ResponseDto<FactorDocumentDto>> {
    return this.apiService.httpPost<ResponseDto<FactorDocumentDto>>('/finance/factor/profile/documents', data)
  }

  deleteMyFactorDocument(documentId: string | number): Observable<ResponseDto<FactorDocumentDto>> {
    return this.apiService.httpDelete<ResponseDto<FactorDocumentDto>>(`/finance/factor/profile/documents/${documentId}`)
  }

  createFundingApplication(data: CreateFundingApplicationDto): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpPost<ResponseDto<FundingApplicationDto>>('/finance/user/applications', data)
  }

  getFundingApplication(id: string): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpGet<ResponseDto<FundingApplicationDto>>(`/finance/user/applications/${id}`)
  }

  getFundingApplications(): Observable<ResponseDto<FundingApplicationDto[]>> {
    return this.apiService.httpGet<ResponseDto<FundingApplicationDto[]>>('/finance/user/applications')
  }

  getFactorDirectory(): Observable<ResponseDto<FactorDirectoryDto[]>> {
    return this.apiService.httpGet<ResponseDto<FactorDirectoryDto[]>>('/finance/user/applications/factor-directory')
  }

  updateFundingApplication(id: string, data: UpdateFundingApplicationDto): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpPatchGroup<ResponseDto<FundingApplicationDto>>(`/finance/user/applications/${id}`, data)
  }

  publishFundingApplication(id: string, data: PublishFundingApplicationDto): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpPost<ResponseDto<FundingApplicationDto>>(`/finance/user/applications/${id}/publish`, data)
  }

  cancelFundingApplication(id: string): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpPost<ResponseDto<FundingApplicationDto>>(`/finance/user/applications/${id}/cancel`, {})
  }

  resubmitFundingApplication(id: string): Observable<ResponseDto<FundingApplicationDto>> {
    return this.apiService.httpPost<ResponseDto<FundingApplicationDto>>(`/finance/user/applications/${id}/resubmit`, {})
  }

  getFundingApplicationDocuments(id: string): Observable<ResponseDto<FundingApplicationDocumentDto[]>> {
    return this.apiService.httpGet<ResponseDto<FundingApplicationDocumentDto[]>>(`/finance/user/applications/${id}/documents`)
  }

  attachFundingApplicationDocument(
    id: string,
    data: AttachFundingApplicationDocumentDto
  ): Observable<ResponseDto<FundingApplicationDocumentDto>> {
    return this.apiService.httpPost<ResponseDto<FundingApplicationDocumentDto>>(`/finance/user/applications/${id}/documents`, data)
  }

  deleteFundingApplicationDocument(
    id: string,
    documentId: string
  ): Observable<ResponseDto<FundingApplicationDocumentDto>> {
    return this.apiService.httpDelete<ResponseDto<FundingApplicationDocumentDto>>(`/finance/user/applications/${id}/documents/${documentId}`)
  }

  uploadFundingApplicationFile(fileObj: UploadableFile): Observable<{ percent: number; fileData?: FileDataDto }> {
    return this.apiService.uploadFile(fileObj)
  }

  uploadFinanceFile(fileObj: UploadableFile): Observable<{ percent: number; fileData?: FileDataDto }> {
    return this.apiService.uploadFile(fileObj)
  }

  downloadFundingApplicationFile(fileName: string): Observable<HttpResponse<Blob>> {
    return this.apiService.httpGetBlob(`/files/chat/download/${fileName}`)
  }

  downloadFinanceFile(fileName: string): Observable<HttpResponse<Blob>> {
    return this.apiService.httpGetBlob(`/files/chat/download/${fileName}`)
  }

  getFactorMarketplaceApplications(params: {
    page: number
    size: number
    sort: FactorMarketplaceSort
    regionCode?: string
    caseStage?: string
    requestedAmountFrom?: number
    requestedAmountTo?: number
  }): Observable<ResponseDto<FactorMarketplaceApplicationCardDto[]>> {
    const queryParams: { [param: string]: string } = {
      page: params.page.toString(),
      size: params.size.toString(),
      sort: params.sort,
    }

    if (params.regionCode) {
      queryParams['regionCode'] = params.regionCode
    }
    if (params.caseStage) {
      queryParams['caseStage'] = params.caseStage
    }
    if (params.requestedAmountFrom !== undefined) {
      queryParams['requestedAmountFrom'] = params.requestedAmountFrom.toString()
    }
    if (params.requestedAmountTo !== undefined) {
      queryParams['requestedAmountTo'] = params.requestedAmountTo.toString()
    }

    return this.apiService.httpGet<ResponseDto<FactorMarketplaceApplicationCardDto[]>>(
      '/finance/factor/marketplace/applications',
      queryParams
    )
  }

  getFactorMarketplaceApplication(id: string): Observable<ResponseDto<FactorMarketplaceApplicationDetailDto>> {
    return this.apiService.httpGet<ResponseDto<FactorMarketplaceApplicationDetailDto>>(`/finance/factor/marketplace/applications/${id}`)
  }

  getFactorAdditionalAnalyses(id: string): Observable<ResponseDto<FactorApplicationAdditionalAnalysisDto>> {
    return this.apiService.httpGet<ResponseDto<FactorApplicationAdditionalAnalysisDto>>(
      `/finance/factor/marketplace/applications/${id}/additional-analysis`
    )
  }

  createFactorAdditionalAnalysis(
    id: string,
    data: CreateAdditionalAnalysisDto
  ): Observable<ResponseDto<AdditionalAnalysisRequestDto>> {
    return this.apiService.httpPost<ResponseDto<AdditionalAnalysisRequestDto>>(
      `/finance/factor/marketplace/applications/${id}/additional-analysis`,
      data
    )
  }

  createFactorOffer(data: CreateFactorOfferDto): Observable<ResponseDto<FactorOfferDto>> {
    return this.apiService.httpPost<ResponseDto<FactorOfferDto>>('/finance/factor/offers', data)
  }

  getFactorOffers(applicationId?: string): Observable<ResponseDto<FactorOfferDto[]>> {
    const queryParams: { [param: string]: string } | undefined = applicationId
      ? { applicationId }
      : undefined

    return this.apiService.httpGet<ResponseDto<FactorOfferDto[]>>('/finance/factor/offers', queryParams)
  }

  getFactorOffer(id: string): Observable<ResponseDto<FactorOfferDto>> {
    return this.apiService.httpGet<ResponseDto<FactorOfferDto>>(`/finance/factor/offers/${id}`)
  }

  getFactorMatch(id: string): Observable<ResponseDto<FactorMatchDto>> {
    return this.apiService.httpGet<ResponseDto<FactorMatchDto>>(`/finance/factor/matches/${id}`)
  }

  completeFactorMatch(id: string): Observable<ResponseDto<FactorMatchDto>> {
    return this.apiService.httpPost<ResponseDto<FactorMatchDto>>(`/finance/factor/matches/${id}/complete`, {})
  }

  breakFactorMatch(id: string): Observable<ResponseDto<FactorMatchDto>> {
    return this.apiService.httpPost<ResponseDto<FactorMatchDto>>(`/finance/factor/matches/${id}/broken`, {})
  }

  getUserApplicationOffers(id: string): Observable<ResponseDto<UserOfferDto[]>> {
    return this.apiService.httpGet<ResponseDto<UserOfferDto[]>>(`/finance/user/applications/${id}/offers`)
  }

  getUserOffer(id: string): Observable<ResponseDto<UserOfferDto>> {
    return this.apiService.httpGet<ResponseDto<UserOfferDto>>(`/finance/user/offers/${id}`)
  }

  acceptUserOffer(id: string): Observable<ResponseDto<UserOfferDto>> {
    return this.apiService.httpPost<ResponseDto<UserOfferDto>>(`/finance/user/offers/${id}/accept`, {})
  }

  getUserMatch(id: string): Observable<ResponseDto<UserMatchDto>> {
    return this.apiService.httpGet<ResponseDto<UserMatchDto>>(`/finance/user/matches/${id}`)
  }

  completeUserMatch(id: string): Observable<ResponseDto<UserMatchDto>> {
    return this.apiService.httpPost<ResponseDto<UserMatchDto>>(`/finance/user/matches/${id}/complete`, {})
  }

  breakUserMatch(id: string): Observable<ResponseDto<UserMatchDto>> {
    return this.apiService.httpPost<ResponseDto<UserMatchDto>>(`/finance/user/matches/${id}/broken`, {})
  }

  sendFactorOffer(id: string): Observable<ResponseDto<FactorOfferDto>> {
    return this.apiService.httpPost<ResponseDto<FactorOfferDto>>(`/finance/factor/offers/${id}/send`, {})
  }

  withdrawFactorOffer(id: string): Observable<ResponseDto<FactorOfferDto>> {
    return this.apiService.httpPost<ResponseDto<FactorOfferDto>>(`/finance/factor/offers/${id}/withdraw`, {})
  }
}
