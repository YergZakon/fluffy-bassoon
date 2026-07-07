import {Inject, Injectable} from "@angular/core";
import {HttpClient} from "@angular/common/http";
import {AuthResponseDto, CheckCodeDto, LoginCredentialsDto, SetPasswordDto} from "../../pages/auth/models/auth.model";
import {Router} from "@angular/router";
import {environment} from "../../../environments/environment";
import {Observable} from "rxjs";
import {ResponseDto} from "../../models/global.models";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private token: string | null = null;

  authApiUrl = environment.authApiUrl
  baseUrl = environment.baseUrl

  googleRedirectUrl = environment.googleRedirectUrl

  constructor(
    private router: Router,
    private http: HttpClient,
    @Inject("BACKEND_API_URL") private apiUrl: string
  ) {
  }

  login(body: LoginCredentialsDto): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/login`
    return this.http.post<AuthResponseDto>(url, body)
  }

  createNewUser(body: any): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/createNewUser`
    return this.http.post<AuthResponseDto>(url, body)
  }

  checkCode(body: CheckCodeDto): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/checkCode`
    return this.http.post<AuthResponseDto>(url, body)
  }

  setPassword(body: SetPasswordDto): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/setNewPassword`
    return this.http.post<AuthResponseDto>(url, body)
  }

  resetPassword(mail: string): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/resetPassword/${mail}`
    return this.http.get<AuthResponseDto>(url)
  }

  logout(): Observable<AuthResponseDto> {
    const url = `${this.baseUrl}/auth/user/logout`
    return this.http.get<AuthResponseDto>(url)
  }

  logoutRouteLogin() {
    this.router.navigate(["/login"]);
    this.clearLocalStorage()
  }

  refreshAccessToken(refreshToken: string): Observable<ResponseDto<string>> {
    const url = `${this.baseUrl}/auth/user/refreshJwtToken`
    return this.http.get<ResponseDto<string>>(url, {
      headers: {
        Authorization: `${refreshToken}`
      }
    })
  }

  // Google
  getGoogleAuthUrl(): Observable<ResponseDto<string>> {
    const url = `${this.baseUrl}/auth/user/googleAuth`
    return this.http.post<ResponseDto<string>>(url, {url: this.googleRedirectUrl})
  }

  googleAuth(code: string): Observable<ResponseDto<string>> {
    const url = `${this.baseUrl}/auth/user/googleCallback`
    return this.http.post<ResponseDto<string>>(url, {url: this.googleRedirectUrl, code: code})
  }
  // Google end

  setToken(token: string) {
    this.token = token;
    this.setLocalStorage(token);
  }

  getToken(): string | null {
    return localStorage.getItem("auth-token");
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem("auth-token");
  }

  setLocalStorage(token: string) {
    localStorage.setItem("auth-token", token);
  }

  clearLocalStorage() {
    localStorage.removeItem("auth-token");
  }
}
