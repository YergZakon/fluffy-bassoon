import { Injectable } from '@angular/core';
import {ApiService} from "../../../services/api/api.service";
import {filter, map, Observable} from "rxjs";
import {ResponseDto, SelectModelDto, UploadableFile} from "../../../models/global.models";
import {
  ChatListDto,
  CreateChatDto, CreateQuestionListDto, FundingEligibilityDto, NewRequestChatDto, QuestionListDto,
  RequestHistoryModelsDto,
  ResponseCreateChatDto,
  TitleAndUserCategoryDto
} from "../models/request.models";
import {HttpEventType, HttpResponse} from "@angular/common/http";
import {environment} from "../../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class RequestDataService {
  private http: any;

  constructor(
    private apiService: ApiService,
  ) {
  }

  getRequestHistoryList(): Observable<ResponseDto<RequestHistoryModelsDto[]>> {
    const url = `/chat/all`
    return this.apiService.httpGet<ResponseDto<RequestHistoryModelsDto[]>>(url)
  }

  getTitleAndUserDetail(id: number): Observable<ResponseDto<TitleAndUserCategoryDto>> {
    const url = `/chat/${id}`
    return this.apiService.httpGet<ResponseDto<TitleAndUserCategoryDto>>(url)
  }

  getChatDetail(id: number): Observable<ResponseDto<ChatListDto[]>> {
    const url = `/chat/${id}/messages`
    return this.apiService.httpGet<ResponseDto<ChatListDto[]>>(url)
  }

  getFundingEligibility(id: number): Observable<ResponseDto<FundingEligibilityDto>> {
    const url = `/chat/${id}/funding-eligibility`
    return this.apiService.httpGet<ResponseDto<FundingEligibilityDto>>(url)
  }

  rebuildAnalysisSnapshot(id: number): Observable<ResponseDto<any>> {
    const url = `/chat/${id}/analysis-snapshot/rebuild`
    return this.apiService.httpPost<ResponseDto<any>>(url)
  }

  createChat(data: CreateChatDto): Observable<ResponseDto<ResponseCreateChatDto>> {
    const url = `/chat/startChat`
    return this.apiService.httpPost<ResponseDto<ResponseCreateChatDto>>(url, data)
  }

  newRequestChat(data: NewRequestChatDto): Observable<ResponseDto<ChatListDto[]>> {
    const url = `/chat/continueChat`
    return this.apiService.httpPost<ResponseDto<ChatListDto[]>>(url, data)
  }

  getUserTypeList(): Observable<ResponseDto<SelectModelDto[]>> {
    const url = `/dict/userCategory`
    return this.apiService.httpGet<ResponseDto<SelectModelDto[]>>(url)
  }

  downloadFile(file: any): Observable<HttpResponse<Blob>> {
    const url = `/files/court_decision/download/${file}`
    return this.apiService.httpGetBlob(url)
  }

  downloadPdfFile(file: any): Observable<HttpResponse<Blob>> {
    const url = `/files/court_decision/download/pdf/${file}`
    return this.apiService.httpGetBlob(url)
  }

  downloadUserFile(file: any): Observable<HttpResponse<Blob>> {
    const url = `/files/chat/download/${file}`
    return this.apiService.httpGetBlob(url)
  }

  downloadZipFile(file: any): Observable<HttpResponse<Blob>> {
    const url = `/files/template/zip/download/${file}`
    return this.apiService.httpGetBlob(url)
  }

  getQuestionForm(id: string): Observable<ResponseDto<QuestionListDto>> {
    const url = `/files/template/questions/${id}`
    return this.apiService.httpGet<ResponseDto<QuestionListDto>>(url)
  }

  generateFile(data: CreateQuestionListDto): Observable<any> {
    const url = `/chat/generateFile`
    return this.apiService.httpPost<any>(url, data)
  }

  downloadGenerateFile(fileName: string): Observable<HttpResponse<Blob>> {
    const url = `/files/chat/download/${fileName}`
    return this.apiService.httpGetBlob(url)
  }

  getQuestionFormWithAnswer(chatId: number, messageId: string, templateName: string): Observable<ResponseDto<QuestionListDto>> {
    const url = `/files/template/questions/prefill/${chatId}/${messageId}/${templateName}`
    return this.apiService.httpGet<ResponseDto<QuestionListDto>>(url)
  }
}
