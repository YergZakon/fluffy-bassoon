import {Injectable} from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import {Observable} from 'rxjs';
import {LangService} from "../services/lang.service";

@Injectable()
export class LocaleInterceptor implements HttpInterceptor {

  constructor(
    private langService: LangService
  ) {
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const locale = this.langService.getCurrentLang()

    request = request.clone({
      setHeaders: {
        'Accept-Language': locale,
      }
    })

    return next.handle(request);
  }
}
