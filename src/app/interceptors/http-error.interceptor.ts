import {Injectable} from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {HttpErrorService} from "../services/http-error.service";

const SESSION_OUT_ERROR_MESSAGE =
  'The connection to the server was lost. Please log in again.';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(
    private httpError: HttpErrorService,
  ) {
  }

  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      tap<HttpEvent<any>>({
        next: (event: any) => {

        },
        error: (error) => {
          this.httpError.showError(error);
        },
      })
    );
  }
}
