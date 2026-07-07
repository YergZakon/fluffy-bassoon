export type FinanceZone = 'USER' | 'FACTOR' | 'ADMIN'
export type FactorMarketplaceSort = 'NEWEST' | 'EXPIRING_SOON' | 'REQUESTED_AMOUNT_DESC'
export type AdminEmailDeliverySort = 'NEWEST' | 'OLDEST' | 'LAST_UPDATED' | 'FAILURE_REASON'
export type NotificationRecipientRole = 'USER' | 'FACTOR' | 'ADMIN'
export type AdditionalAnalysisStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'

export interface ReferenceOptionDto {
  code: string
  labelRu: string
  labelKk: string
}

export interface FactorDirectoryDto {
  factorProfileId: string
  companyName?: string
}

export interface FinanceReferenceConfigDto {
  minWinProbability: number
  mrpValue?: number
  claimLimitIndividual?: number
  claimLimitLegal?: number
  publicationDurationBusinessDays: number
  additionalAnalysisLimitPerFactor: number
  offerValidityMinDays: number
  offerValidityMaxDays: number
  factorStatuses: string[]
  applicationStatuses: string[]
  offerStatuses: string[]
  matchStatuses: string[]
  purposes?: ReferenceOptionDto[]
  coverageTypes?: ReferenceOptionDto[]
  caseStages?: ReferenceOptionDto[]
  regions?: ReferenceOptionDto[]
  defendantTypes?: ReferenceOptionDto[]
  visibilityScopes?: ReferenceOptionDto[]
  applicantTypes?: ReferenceOptionDto[]
}

export interface FactorDocumentDto {
  id: number
  factorProfileId: number
  fileId: number
  storageFileName: string
  originalFileName: string
  mimeType?: string
  documentCategory: string
  status: string
  createdAt?: string
  updatedAt?: string
}

export interface FactorProfileDto {
  id: number
  authUserId: number
  companyName?: string
  bin?: string
  legalAddress?: string
  website?: string
  contactPersonName?: string
  contactPersonPhone?: string
  companyEmail?: string
  status: string
  adminComment?: string
  submittedAt?: string
  verifiedAt?: string
  createdAt?: string
  updatedAt?: string
  editable: boolean
  canSubmit: boolean
  verified: boolean
}

export interface UpdateFactorProfileDto {
  companyName?: string
  bin?: string
  legalAddress?: string
  website?: string
  contactPersonName?: string
  contactPersonPhone?: string
  companyEmail?: string
}

export interface AttachFactorDocumentDto {
  fileId: number
  storageFileName: string
  originalFileName: string
  mimeType?: string
  documentCategory: string
}

export interface AdminFactorProfileCardDto {
  id: number
  authUserId: number
  companyName?: string
  bin?: string
  companyEmail?: string
  contactPersonName?: string
  contactPersonPhone?: string
  status: string
  adminComment?: string
  submittedAt?: string
  verifiedAt?: string
  updatedAt?: string
}

export interface AdminFactorProfileDetailDto {
  id: number
  authUserId: number
  companyName?: string
  bin?: string
  legalAddress?: string
  website?: string
  contactPersonName?: string
  contactPersonPhone?: string
  companyEmail?: string
  status: string
  adminComment?: string
  submittedAt?: string
  verifiedAt?: string
  createdAt?: string
  updatedAt?: string
  canApprove: boolean
  canRequestRevision: boolean
  canReject: boolean
  canBlock: boolean
  canUnblock: boolean
  documents?: FactorDocumentDto[]
}

export interface AdminFactorDecisionDto {
  adminComment?: string
}

export interface AdminFundingApplicationCardDto {
  id: string
  applicantUserId: number
  chatId: number
  title?: string
  claimAmount?: number
  requestedAmount?: number
  caseStage?: string
  regionCode?: string
  status: string
  acceptedOfferId?: string
  publicationExpiresAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface AdminFundingApplicationOfferDto {
  id: string
  factorProfileId?: string
  factorCompanyName?: string
  offeredAmount?: number
  commissionPercent?: number
  status?: string
  validUntil?: string
  sentAt?: string
  acceptedAt?: string
  matchId?: string
  contractStorageFileName?: string
  contractOriginalFileName?: string
  contractMimeType?: string
}

export interface AdminFundingApplicationMatchDto {
  id: string
  offerId?: string
  factorProfileId?: string
  factorCompanyName?: string
  status?: string
  matchedAt?: string
  contactSharedAt?: string
  completedAt?: string
  brokenAt?: string
}

export interface AdminAdditionalAnalysisSummaryDto {
  id: string
  factorProfileId?: string
  factorCompanyName?: string
  query: string
  status?: string
  resultRecommendation?: string
  failureReasonCode?: string
  archiveFileId?: number
  requestedAt?: string
  completedAt?: string
}

export interface AdminFundingApplicationDetailDto {
  id: string
  applicantUserId: number
  chatId: number
  analysisSnapshotId?: number
  title?: string
  caseSummary?: string
  claimAmount?: number
  requestedAmount?: number
  caseStage?: string
  regionCode?: string
  courtName?: string
  status: string
  consentAccepted: boolean
  consentAcceptedAt?: string
  publicationStartedAt?: string
  publicationExpiresAt?: string
  acceptedOfferId?: string
  analysisSummary?: string
  analysisWinProbability?: number
  analysisRisks?: string[]
  analysisRelevantCases?: string[]
  createdAt?: string
  updatedAt?: string
  documents?: FundingApplicationDocumentDto[]
  offers?: AdminFundingApplicationOfferDto[]
  matches?: AdminFundingApplicationMatchDto[]
  additionalAnalyses?: AdminAdditionalAnalysisSummaryDto[]
  timeline?: AuditLogDto[]
}

export interface AdminMatchCardDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  applicantUserId?: number
  offerId: string
  offerStatus?: string
  offeredAmount?: number
  commissionPercent?: number
  factorProfileId?: string
  factorCompanyName?: string
  status: string
  matchedAt?: string
  completedAt?: string
  brokenAt?: string
  updatedAt?: string
}

export interface AdminMatchDetailDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  applicantUserId?: number
  applicationCaseStage?: string
  applicationRegionCode?: string
  applicationRequestedAmount?: number
  applicationClaimAmount?: number
  offerId: string
  offerStatus?: string
  offeredAmount?: number
  commissionPercent?: number
  offerConditionsText?: string
  offerValidUntil?: string
  offerAcceptedAt?: string
  factorProfileId?: string
  factorCompanyName?: string
  status: string
  matchedAt?: string
  contactSharedAt?: string
  completedAt?: string
  brokenAt?: string
  updatedAt?: string
  timeline?: AuditLogDto[]
}

export interface SystemSettingDto {
  id: string
  key: string
  value: string
  valueType: string
  description: string
  editable: boolean
  updatedBy?: string
  updatedAt?: string
}

export interface AuditLogDto {
  id: string
  actorUserId?: number
  actorEmail?: string
  actorRole?: string
  entityType: string
  entityId?: string
  action: string
  payload?: Record<string, any>
  createdAt?: string
}

export interface AdminEmailDeliveryDto {
  id: string
  recipientRole?: NotificationRecipientRole
  recipientEmail?: string
  factorProfileId?: string
  factorCompanyName?: string
  channel?: string
  type?: string
  status?: string
  titleKey?: string
  bodyKey?: string
  deepLink?: string
  staleProcessing?: boolean
  failureReasonCode?: string
  failureReasonDetail?: string
  idempotencyKey?: string
  params?: Record<string, any>
  applicationId?: string
  offerId?: string
  matchId?: string
  createdAt?: string
  updatedAt?: string
  sentAt?: string
}

export interface AdminEmailDeliverySummaryDto {
  recentWindowHours: number
  totalCount: number
  queuedCount: number
  processingCount: number
  staleProcessingCount: number
  deliveredCount: number
  failedCount: number
  suppressedCount: number
  recoverableCount: number
  recentUpdatedCount: number
  recentFailedCount: number
  recentSuppressedCount: number
  recentStaleProcessingCount: number
  recentRecoverableCount: number
}

export interface BulkEmailRetryResultDto {
  requestedCount: number
  requeuedCount: number
  skippedCount: number
  requeuedIds?: string[]
  skippedIds?: string[]
}

export interface NotificationDto {
  id: string
  recipientRole?: NotificationRecipientRole
  channel?: string
  type?: string
  status?: string
  titleKey?: string
  bodyKey?: string
  deepLink?: string
  params?: Record<string, any>
  read: boolean
  readAt?: string
  applicationId?: string
  offerId?: string
  matchId?: string
  factorProfileId?: string
  createdAt?: string
  sentAt?: string
}

export interface UnreadNotificationCountDto {
  unreadCount: number
}

export interface UpdateSystemSettingDto {
  value: string
}

export interface FinancePlaceholderRouteData {
  zone: FinanceZone
  titleKey: string
  descriptionKey: string
}

export interface FundingApplicationDto {
  id: string
  applicantUserId: number
  chatId: number
  analysisSnapshotId?: number
  referenceCode?: string
  title?: string
  caseSummary?: string
  claimAmount?: number
  requestedAmount?: number
  caseStage?: string
  applicantType?: string
  regionCode?: string
  courtName?: string
  purposes?: string[]
  coverageType?: string
  totalCostAmount?: number
  existingFundingAmount?: number
  expectedRecoveryAmount?: number
  hasCounterClaim?: boolean
  hasInterimMeasures?: boolean
  expectedDurationMonths?: number
  estimatedAdditionalCosts?: number
  defendantName?: string
  defendantType?: string
  defendantSolvencyInfo?: string
  defendantHasProperty?: boolean
  defendantBankruptcyInfo?: string
  defendantEnforcementInfo?: string
  visibilityScope?: string
  targetFactors?: FactorDirectoryDto[]
  status: string
  consentAccepted?: boolean
  consentAcceptedAt?: string
  publicationStartedAt?: string
  publicationExpiresAt?: string
  acceptedOfferId?: string
  analysisStatus?: string
  analysisEligibilityStatus?: string
  winProbability?: number
  reasonCode?: string
  snapshotSummary?: string
  risks?: string[]
  relevantCases?: string[]
}

export interface FundingApplicationDocumentDto {
  id: string
  applicationId: string
  fileId: number
  storageFileName: string
  originalFileName: string
  mimeType?: string
  documentCategory: string
  createdAt?: string
}

export interface FactorMarketplaceApplicationCardDto {
  id: string
  publicTitle: string
  summaryTeaser?: string
  claimAmount?: number
  requestedAmount?: number
  caseStage?: string
  regionCode?: string
  status: string
  winProbability?: number
  publicationStartedAt?: string
  publicationExpiresAt?: string
}

export interface FactorMarketplaceDocumentDto {
  id: string
  label?: string
  mimeType?: string
  createdAt?: string
}

export interface FactorMarketplaceApplicationDetailDto {
  id: string
  publicTitle: string
  anonymizedSummary?: string
  claimAmount?: number
  requestedAmount?: number
  caseStage?: string
  regionCode?: string
  status: string
  winProbability?: number
  publicationStartedAt?: string
  publicationExpiresAt?: string
  risks?: string[]
  relevantCases?: string[]
  documents?: FactorMarketplaceDocumentDto[]
}

export interface AdditionalAnalysisRequestDto {
  id: string
  applicationId: string
  factorProfileId: string
  query: string
  status: AdditionalAnalysisStatus
  resultSummary?: string
  resultDetailedText?: string
  resultRecommendation?: string
  resultRisks?: string[]
  relevantCases?: string[]
  resultLimitations?: string[]
  resultNpaItems?: string[]
  providerCategory?: string
  providerLanguage?: string
  archiveFileId?: number
  failureReasonCode?: string
  failureReasonDetail?: string
  requestedAt?: string
  completedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface FactorApplicationAdditionalAnalysisDto {
  applicationId: string
  limitPerFactor: number
  totalCount: number
  remainingCount: number
  hasUnfinishedRequest: boolean
  items?: AdditionalAnalysisRequestDto[]
}

export interface CreateAdditionalAnalysisDto {
  query: string
}

export interface FactorOfferDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  applicationRequestedAmount?: number
  applicationRegionCode?: string
  applicationCaseStage?: string
  offeredAmount?: number
  commissionPercent?: number
  conditionsText?: string
  validUntil?: string
  contractFileId?: number
  contractStorageFileName?: string
  contractOriginalFileName?: string
  contractMimeType?: string
  status: string
  sentAt?: string
  acceptedAt?: string
  matchId?: string
  contactSharedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface UserOfferDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  label?: string
  offeredAmount?: number
  commissionPercent?: number
  conditionsText?: string
  validUntil?: string
  contractStorageFileName?: string
  contractOriginalFileName?: string
  contractMimeType?: string
  status: string
  sentAt?: string
  acceptedAt?: string
  matchId?: string
  contactSharedAt?: string
  disclosedFactorCompanyName?: string
  disclosedFactorEmail?: string
  disclosedFactorContactPersonName?: string
  disclosedFactorContactPersonPhone?: string
}

export interface MatchTimelineEventDto {
  code: string
  occurredAt?: string
}

export interface UserMatchDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  offerId: string
  offerStatus?: string
  offeredAmount?: number
  commissionPercent?: number
  conditionsText?: string
  offerAcceptedAt?: string
  factorCompanyName?: string
  factorEmail?: string
  factorContactPersonName?: string
  factorContactPersonPhone?: string
  status: string
  matchedAt?: string
  contactSharedAt?: string
  completedAt?: string
  brokenAt?: string
  canMarkCompleted?: boolean
  canMarkBroken?: boolean
  timeline?: MatchTimelineEventDto[]
}

export interface FactorMatchDto {
  id: string
  applicationId: string
  applicationTitle?: string
  applicationStatus?: string
  offerId: string
  offerStatus?: string
  offeredAmount?: number
  commissionPercent?: number
  conditionsText?: string
  offerAcceptedAt?: string
  applicantFullName?: string
  applicantEmail?: string
  applicantPhone?: string
  status: string
  matchedAt?: string
  contactSharedAt?: string
  completedAt?: string
  brokenAt?: string
  canMarkCompleted?: boolean
  canMarkBroken?: boolean
  timeline?: MatchTimelineEventDto[]
}

export interface CreateFundingApplicationDto {
  chatId: number
}

export interface UpdateFundingApplicationDto {
  title?: string
  caseSummary?: string
  claimAmount?: number | null
  requestedAmount?: number | null
  caseStage?: string
  applicantType?: string | null
  regionCode?: string
  courtName?: string
  purposes?: string[]
  coverageType?: string | null
  totalCostAmount?: number | null
  existingFundingAmount?: number | null
  expectedRecoveryAmount?: number | null
  hasCounterClaim?: boolean | null
  hasInterimMeasures?: boolean | null
  expectedDurationMonths?: number | null
  estimatedAdditionalCosts?: number | null
  defendantName?: string
  defendantType?: string | null
  defendantSolvencyInfo?: string
  defendantHasProperty?: boolean | null
  defendantBankruptcyInfo?: string
  defendantEnforcementInfo?: string
  visibilityScope?: string | null
  targetFactorIds?: string[]
}

export interface PublishFundingApplicationDto {
  consentAccepted: boolean
}

export interface AttachFundingApplicationDocumentDto {
  fileId: number
  storageFileName: string
  originalFileName: string
  mimeType?: string
}

export interface CreateFactorOfferDto {
  applicationId: string
  offeredAmount: number
  commissionPercent: number
  validUntil: string
  conditionsText: string
  contractFileId: number
  contractStorageFileName: string
  contractOriginalFileName: string
  contractMimeType?: string
}
