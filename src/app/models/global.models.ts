
export interface PageableModelDto {
  totalPages: number
  totalElements: number
  page: number
  numberOfElements: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface ResponseDto<T = any> {
  content: T
  success: boolean
  pageable?: PageableModelDto
}

export interface DictionaryDto {
  value: number
  displayValue: string
  code: string
}

export interface SelectModelDto {
  id: number
  code: string
  nameRu: string
  nameKz: string
  status: number
}

export interface DictionaryLocalized {
  id: string
  nameRu: string
  nameKk: string
  nameQq: string
  status: number
  code?: string
}

export interface UserDataDto {
  firstName: string
  lastName: string
  middleName: string
  email: string
  phone: string
  userCategory: DictionaryDto
}

export interface NewPasswordDto {
  oldPassword: string
  newPassword: string
}

export interface UploadProgress {
  fileName: string;
  percent: string;
  isUploading: boolean;
}

export interface UploadableFile {
  file: File
  progress: number
}

export interface FileDataDto {
  fileId: number
  fileName: string
  originalFileName: string
}
