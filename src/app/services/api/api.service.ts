import {Inject, Injectable} from '@angular/core';
import {HttpClient, HttpEventType, HttpParams, HttpResponse} from "@angular/common/http";
import {filter, map, Observable, Subject} from "rxjs";
import {FileDataDto, UploadableFile, UploadProgress} from "../../models/global.models";
import {environment} from "../../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  uploadFile$: Subject<UploadProgress> = new Subject<UploadProgress>()

  constructor(
    private http: HttpClient,
    @Inject('BACKEND_API_URL') private apiUrl: string
  ) {
  }

  httpGet<T>(url: string, parameters?: HttpParams | { [param: string]: string | string[]; }): Observable<T> {
    return this.responseProceed(this.http.get(this.apiUrl + url, {params: parameters}));
  }

  httpPatch<T>(url: string, parameters?: HttpParams | { [param: string]: string | string[] | any[]; }): Observable<T> {
    return this.responseProceed(this.http.patch(this.apiUrl + url, {params: parameters}));
  }

  httpPatchGroup<T>(url: string, body: any | null = null): Observable<T> {
    return this.responseProceed(this.http.patch(this.apiUrl + url, body));
  }

  httpGetBlob(url: string): Observable<HttpResponse<Blob>> {
    return this.http.get(this.apiUrl + url, {responseType: 'blob', observe: 'response'});
  }

  httpPostBlob(url: string, body: any | null): Observable<Blob> {
    return this.http.post(this.apiUrl + url, body, {responseType: 'blob'});
  }

  httpPost<T>(url: string, body: any | null = null): Observable<T> {
    return this.responseProceed(this.http.post(this.apiUrl + url, body));
  }

  httpPostTest<T>(url: string, body: any | null = null): Observable<T> {
    return this.responseProceed(this.http.post(url, body));
  }

  httpPut<T>(url: string, body: any | null = null): Observable<T> {
    return this.responseProceed(this.http.put(this.apiUrl + url, body));
  }

  httpDelete<T>(url: string): Observable<T> {
    return this.responseProceed(this.http.delete(this.apiUrl + url));
  }

  httpDeleteGroup<T>(url: string, body: any | null = null): Observable<T> {
    return this.responseProceed(this.http.delete(this.apiUrl + url, body));
  }

  private responseProceed(response: Observable<any>): Observable<any> {
    return response.pipe(
      map((res: any) => {
        return this.unwrapResponse(res);
      })
    );
  }

  private unwrapResponse(responseBody: any) {
    return responseBody;
  }

  uploadFile(fileObj: UploadableFile): Observable<{ percent: number; fileData?: FileDataDto }> {
    const baseUrl = environment.baseUrl;

    const formData = new FormData();
    formData.append('uploadFile', fileObj.file);

    return this.http.post(`${baseUrl}/files/chat/upload`, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      filter(event => event.type === HttpEventType.UploadProgress || event instanceof HttpResponse),
      map(event => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          const percent = Math.round((event.loaded / event.total) * 100);
          this.uploadFile$.next({
            fileName: fileObj.file.name,
            percent: percent.toString(),
            isUploading: true
          });
          fileObj.progress = percent;
          return {percent};
        } else if (event instanceof HttpResponse) {
          fileObj.progress = 100;
          const fileData = (event.body as { success: boolean; content: FileDataDto })?.content;
          this.uploadFile$.next({
            fileName: '',
            percent: '100',
            isUploading: false
          });
          return {percent: 100, fileData};
        } else {
          return {percent: 100};
        }
      })
    );
  }
}
