import {DictionaryDto, SelectModelDto} from "../../../models/global.models";

export interface LoginCredentialsDto {
  login: string
  password: string
}

export interface CreateUserDto {
  firstName: string
  lastName: string
  middleName: string
  email: string
  userCategory: SelectModelDto
}

export interface CheckCodeDto {
  token: string
  code: string
}

export interface SetPasswordDto {
  token: string
  password: string
}

export interface AuthResponseDto {
  success: boolean
  content: string
}
