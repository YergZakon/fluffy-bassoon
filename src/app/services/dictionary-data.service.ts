import { Injectable } from '@angular/core';
import {ApiService} from "./api/api.service";
import {Observable} from "rxjs";
import {ResponseDto, SelectModelDto} from "../models/global.models";

@Injectable({
  providedIn: 'root'
})
export class DictionaryDataService {

  constructor(
    private apiService: ApiService,
  ) {
  }

  getUserCategoryList(): Observable<ResponseDto<SelectModelDto[]>> {
    const url = `/dict/userCategory`
    return this.apiService.httpGet<ResponseDto<SelectModelDto[]>>(url)
  }
}
