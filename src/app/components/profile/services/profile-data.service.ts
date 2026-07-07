import { Injectable } from '@angular/core';
import {Observable} from "rxjs";
import {NewPasswordDto, ResponseDto, UserDataDto} from "../../../models/global.models";
import {ApiService} from "../../../services/api/api.service";

@Injectable({
  providedIn: 'root'
})
export class ProfileDataService {

  constructor(
    private apiService: ApiService,
  ) { }

  loadUserData(): Observable<ResponseDto<UserDataDto>> {
    const url = `/auth/edit/user/getUser`
    return this.apiService.httpGet<ResponseDto<UserDataDto>>(url)
  }

  saveUserData(data: UserDataDto) {
    const url = `/auth/edit/user/updateUser`
    return this.apiService.httpPost<ResponseDto<UserDataDto>>(url, data)
  }

  updatePassword(data: NewPasswordDto) {
    const url = `/auth/edit/user/changePassword`
    return this.apiService.httpPost<ResponseDto<UserDataDto>>(url, data)
  }
}
