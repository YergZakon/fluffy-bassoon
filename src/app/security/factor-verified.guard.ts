import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map } from 'rxjs/operators';
import { AuthAccessService } from '../services/auth/auth-access.service';
import { AuthService } from '../services/auth/auth.service';
import { of } from 'rxjs';
import { FinanceDataService } from '../pages/finance/services/finance-data.service';

export const factorVerifiedGuard: CanActivateFn = () => {
  const authService = inject(AuthService)
  const authAccessService = inject(AuthAccessService)
  const financeDataService = inject(FinanceDataService)
  const router = inject(Router)

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login'])
  }

  return financeDataService.getMyFactorProfile().pipe(
    map(({ content }) => {
      const isVerified = !!content?.verified || String(content?.status || '').toLowerCase() === 'verified'
      if (isVerified) {
        return true
      }

      return router.createUrlTree(['/factor/verification-status'])
    }),
    catchError(() => authAccessService.getCurrentUserAccess().pipe(
      map((access) => authAccessService.isVerifiedFactor(access)
        ? true
        : router.createUrlTree(['/factor/verification-status'])),
      catchError(() => of(router.createUrlTree(['/factor/verification-status'])))
    ))
  )
}
