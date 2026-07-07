import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, finalize, map, shareReplay, tap } from 'rxjs/operators';
import jwtDecode from 'jwt-decode';
import { ResponseDto } from '../../models/global.models';
import { ApiService } from '../api/api.service';
import { AuthService } from './auth.service';

export interface CurrentUserAccessDto {
  authUserId?: number
  email?: string
  roles: string[]
  verifiedFactor: boolean
}

interface JwtAccessPayload {
  email?: string
  authorities?: string[]
}

@Injectable({
  providedIn: 'root'
})
export class AuthAccessService {
  private cachedToken: string | null = null
  private cachedAccess: CurrentUserAccessDto | null = null
  private inflightRequest$: Observable<CurrentUserAccessDto | null> | null = null

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
  ) {
  }

  getCurrentUserAccess(force = false): Observable<CurrentUserAccessDto | null> {
    const token = this.authService.getToken()
    if (!token) {
      this.resetCache()
      return of(null)
    }

    if (this.cachedToken !== token) {
      this.cachedToken = token
      this.cachedAccess = null
      this.inflightRequest$ = null
    }

    if (!force && this.cachedAccess) {
      return of(this.cachedAccess)
    }

    if (!force && this.inflightRequest$) {
      return this.inflightRequest$
    }

    const fallbackAccess = this.decodeTokenAccess(token)
    const request$ = this.apiService.httpGet<ResponseDto<CurrentUserAccessDto>>('/auth/internal/current-user/roles').pipe(
      map((response) => this.normalizeAccess(response?.content, fallbackAccess)),
      catchError(() => of(fallbackAccess)),
      tap((access) => {
        this.cachedAccess = access
      }),
      finalize(() => {
        this.inflightRequest$ = null
      }),
      shareReplay(1)
    )

    this.inflightRequest$ = request$
    return request$
  }

  hasAnyRole(access: CurrentUserAccessDto | null, requiredRoles: string[]): boolean {
    if (!access || !requiredRoles.length) {
      return false
    }

    const currentRoles = access.roles || []
    return requiredRoles.some((role) => currentRoles.includes(role))
  }

  isVerifiedFactor(access: CurrentUserAccessDto | null): boolean {
    return !!access?.verifiedFactor
  }

  private normalizeAccess(
    access: CurrentUserAccessDto | null | undefined,
    fallbackAccess: CurrentUserAccessDto | null,
  ): CurrentUserAccessDto | null {
    if (!access) {
      return fallbackAccess
    }

    const roles = Array.isArray(access.roles)
      ? Array.from(new Set(access.roles.filter(Boolean)))
      : (fallbackAccess?.roles || [])

    return {
      authUserId: access.authUserId ?? fallbackAccess?.authUserId,
      email: access.email || fallbackAccess?.email,
      roles,
      verifiedFactor: access.verifiedFactor ?? roles.includes('ROLE_FACTOR'),
    }
  }

  private decodeTokenAccess(token: string): CurrentUserAccessDto | null {
    try {
      const decoded = jwtDecode<JwtAccessPayload>(token)
      const roles = Array.isArray(decoded.authorities)
        ? Array.from(new Set(decoded.authorities.filter(Boolean)))
        : []

      return {
        email: decoded.email,
        roles,
        verifiedFactor: roles.includes('ROLE_FACTOR'),
      }
    }
    catch {
      return null
    }
  }

  private resetCache() {
    this.cachedToken = null
    this.cachedAccess = null
    this.inflightRequest$ = null
  }
}
