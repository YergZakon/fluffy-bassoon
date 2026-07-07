import {FileDataDto, SelectModelDto} from "../../../models/global.models";


export interface CaseCategoryDto {
  id: number
  code: string
  nameRu: string
  nameKz: string
  status: number
  textColor: string
  backgroundColor: string
}

export interface RequestHistoryModelsDto {
  id: number
  userId: number
  createdAt: string
  lastUpdatedAt: string
  content: string
  caseCategoryStr: string
  caseCategory: CaseCategoryDto
  userCategory: SelectModelDto
  lang: string | 'RU' | 'KK'
}

export interface RequestList {
  id: number
  title: string
  type: string
  colorSchema: CaseCategoryDto
}

export interface HistoryRequest {
  data: string
  requestList: RequestList[]
}

export interface CreateChatDto {
  userCategory: SelectModelDto
  content: string
}

export interface ResponseCreateChatDto {
  id: 7719
  userId: 16
  createdAt: string
  lastUpdatedAt: string
  content: string
  caseCategoryStr: string
  caseCategory: CaseCategoryDto
  userCategory: SelectModelDto
  lang: string
}

export interface TitleAndUserCategoryDto {
  id: number
  userId: number
  createdAt: string
  lastUpdatedAt: string
  content: string
  caseCategory: CaseCategoryDto
  userCategory: SelectModelDto
  lang: string
}

export interface GeneratedFile {
  fileId: number
  fileName: string
  originalFileName: string
}

export interface FundingEligibilityDto {
  chatId: number
  analysisStatus: 'READY' | 'INCOMPLETE' | 'FAILED'
  eligibilityStatus: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'INCOMPLETE' | 'FAILED'
  reasonCode?: string | null
  winProbability?: number | null
  eligible: boolean
}

export interface ChatListDto {
  id: string
  chatId: number | null
  createdAt: string
  role: string | 'ASSISTANT' | 'USER'
  content: string
  files?: string[]
  userDocuments: FileDataDto[]
  template?: string
  generatedFile?: GeneratedFile
}

export interface NewRequestChatDto {
  chatId: number | null
  content: string
  userDocuments: string[]
}

export type QuestionType = 'text' | 'phone' | 'email' | 'iin_bin' | 'number' | 'date_time'

export interface QuestionItem {
  id: number
  answer: string
  question: string
  type: QuestionType
  is_required: boolean
}

export interface QuestionListDto {
  fileName: string
  questions: QuestionItem[]
}

// Временно пока на бэкенеде не добавят поля

export interface QuestionItemLite {
  id: number
  answer: string
  question: string
}

export interface CreateQuestionListDto {
  chatId: number
  messageId: number
  questions: QuestionItemLite[]
}

