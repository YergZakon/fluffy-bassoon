import {Injectable} from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor, HttpErrorResponse
} from '@angular/common/http';
import {catchError, Observable, switchMap, take, throwError} from 'rxjs';
import {AuthService} from "../services/auth/auth.service";
import jwtDecode from "jwt-decode";
import {GetUserDataService} from "../services/get-user-data.service";

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  isRefresh = false

  constructor(
    private authService: AuthService,
    private getUserDataService: GetUserDataService
  ) {
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isAnonymousAuthRequest = this.isAnonymousAuthRequest(request.url)
    const currentToken = this.authService.getToken()

    if (currentToken && !this.isRefresh && !isAnonymousAuthRequest) {
      request = request.clone({
        setHeaders: {
          Authorization: `${currentToken}`
        }
      })
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 403 && !isAnonymousAuthRequest) {
          this.isRefresh = true
          const token = this.authService.getToken()
          if (!token) {
            this.isRefresh = false
            return throwError(() => error);
          }

          let refreshToken: string | null = null
          try {
            // @ts-ignore
            refreshToken = jwtDecode(token)['refresh'] || null
          } catch {
            this.authService.clearLocalStorage()
            this.isRefresh = false
            return throwError(() => error);
          }

          if (!refreshToken) {
            this.authService.clearLocalStorage()
            this.isRefresh = false
            return throwError(() => error);
          }

          return this.authService.refreshAccessToken(refreshToken).pipe(
            take(1),
            switchMap(newToken => {
              const newAuthReq = request.clone({
                setHeaders: { Authorization: `${newToken.content}` }
              });
              this.authService.setToken(newToken.content)
              this.isRefresh = false
              return next.handle(newAuthReq);
            })
          );
        } else {
          return throwError(() => error);
        }
      })
    )
  }

  private isAnonymousAuthRequest(url: string): boolean {
    return /\/auth\/user\/(login|createNewUser|checkCode|setNewPassword|resetPassword|googleAuth|googleCallback)/.test(url)
  }
}
