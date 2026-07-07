import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AuthAccessService } from '../services/auth/auth-access.service';
import { AuthService } from '../services/auth/auth.service';

export const roleGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService)
  const authAccessService = inject(AuthAccessService)
  const router = inject(Router)

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login'])
  }

  const requiredRoles = Array.isArray(route.data?.['requiredRoles'])
    ? route.data?.['requiredRoles'] as string[]
    : []
  const redirectTo = route.data?.['redirectUnauthorizedTo'] || '/request'

  if (!requiredRoles.length) {
    return true
  }

  return authAccessService.getCurrentUserAccess().pipe(
    map((access) => authAccessService.hasAnyRole(access, requiredRoles)
      ? true
      : router.createUrlTree([redirectTo]))
  )
}
