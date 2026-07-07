import {NgModule} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {LoginComponent} from "./pages/auth/login/login.component";
import {RegisterComponent} from "./pages/auth/register/register.component";
import {CodeComponent} from "./pages/auth/code/code.component";
import {SetPasswordComponent} from "./pages/auth/set-password/set-password.component";
import {RecoveryPasswordComponent} from "./pages/auth/recovery-password/recovery-password.component";
import {RequestComponent} from "./pages/request/request.component";
import {authGuard} from "./security/auth.guard";
import {DeferredRegistrationComponent} from "./pages/auth/deferred-registration/deferred-registration.component";
import { roleGuard } from './security/role.guard';
import { factorVerifiedGuard } from './security/factor-verified.guard';
import { FactorVerificationStatusComponent } from './pages/finance/components/factor-verification-status/factor-verification-status.component';
import { FactorMarketplaceStubComponent } from './pages/finance/components/factor-marketplace-stub/factor-marketplace-stub.component';
import { AdminFactorsListComponent } from './pages/finance/components/admin-factors-list/admin-factors-list.component';
import { AdminFactorDetailComponent } from './pages/finance/components/admin-factor-detail/admin-factor-detail.component';
import { FundingEligibilityComponent } from './pages/finance/components/funding-eligibility/funding-eligibility.component';
import { FundingApplicationFormComponent } from './pages/finance/components/funding-application-form/funding-application-form.component';
import { FundingApplicationsListComponent } from './pages/finance/components/funding-applications-list/funding-applications-list.component';
import { FactorMarketplaceComponent } from './pages/finance/components/factor-marketplace/factor-marketplace.component';
import { FactorMarketplaceDetailComponent } from './pages/finance/components/factor-marketplace-detail/factor-marketplace-detail.component';
import { FactorOfferFormComponent } from './pages/finance/components/factor-offer-form/factor-offer-form.component';
import { FactorOffersListComponent } from './pages/finance/components/factor-offers-list/factor-offers-list.component';
import { FactorOfferDetailComponent } from './pages/finance/components/factor-offer-detail/factor-offer-detail.component';
import { FactorMatchDetailComponent } from './pages/finance/components/factor-match-detail/factor-match-detail.component';
import { UserOffersComparisonComponent } from './pages/finance/components/user-offers-comparison/user-offers-comparison.component';
import { UserOfferDetailComponent } from './pages/finance/components/user-offer-detail/user-offer-detail.component';
import { UserMatchDetailComponent } from './pages/finance/components/user-match-detail/user-match-detail.component';
import { NotificationCenterComponent } from './pages/finance/components/notification-center/notification-center.component';
import { FinanceHubComponent } from './pages/finance/components/finance-hub/finance-hub.component';
import { AdminApplicationsListComponent } from './pages/finance/components/admin-applications-list/admin-applications-list.component';
import { AdminApplicationDetailComponent } from './pages/finance/components/admin-application-detail/admin-application-detail.component';
import { AdminMatchesListComponent } from './pages/finance/components/admin-matches-list/admin-matches-list.component';
import { AdminMatchDetailComponent } from './pages/finance/components/admin-match-detail/admin-match-detail.component';
import { AdminAuditListComponent } from './pages/finance/components/admin-audit-list/admin-audit-list.component';
import { AdminSettingsComponent } from './pages/finance/components/admin-settings/admin-settings.component';
import { AdminEmailDeliveriesComponent } from './pages/finance/components/admin-email-deliveries/admin-email-deliveries.component';

const routes: Routes = [
  {
    path: "login",
    component: LoginComponent,
    data: {
      clearLocalStorage: true,
      headerHide: true,
    },
  },
  {
    path: "deferred-registration",
    component: DeferredRegistrationComponent,
    data: {
    },
  },
  {
    path: "register",
    component: RegisterComponent,
    data: {
      clearLocalStorage: true,
      headerHide: true,
    },
  },
  {
    path: "code/:id",
    component: CodeComponent,
    data: {
      clearLocalStorage: true,
      headerHide: true,
    },
  },
  {
    path: "set-password/:id",
    component: SetPasswordComponent,
    data: {
      clearLocalStorage: true,
      headerHide: true,
    },
  },
  {
    path: "recovery-password",
    component: RecoveryPasswordComponent,
    data: {
      clearLocalStorage: true,
      headerHide: true,
    },
  },
  {
    path: 'request',
    component: RequestComponent,
    canActivate: [authGuard]
  },
  {
    path: 'request/:id',
    component: RequestComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/eligibility/:chatId',
    component: FundingEligibilityComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/applications',
    component: FundingApplicationsListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/applications/create/:chatId',
    component: FundingApplicationFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/applications/:id',
    component: FundingApplicationFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/applications/:id/offers',
    component: UserOffersComparisonComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/offers/:id',
    component: UserOfferDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'funding/matches/:id',
    component: UserMatchDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'finance',
    component: FinanceHubComponent,
    canActivate: [authGuard]
  },
  {
    path: 'notifications',
    component: NotificationCenterComponent,
    canActivate: [authGuard]
  },
  {
    path: 'factor/verification-status',
    component: FactorVerificationStatusComponent,
    canActivate: [roleGuard]
  },
  {
    path: 'factor/marketplace',
    component: FactorMarketplaceComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'factor/applications/:id',
    component: FactorMarketplaceDetailComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'factor/offers',
    component: FactorOffersListComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'factor/offers/new/:applicationId',
    component: FactorOfferFormComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'factor/offers/:id',
    component: FactorOfferDetailComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'factor/matches/:id',
    component: FactorMatchDetailComponent,
    canActivate: [factorVerifiedGuard]
  },
  {
    path: 'admin/factors',
    component: AdminFactorsListComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/factors/:id',
    component: AdminFactorDetailComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/applications',
    component: AdminApplicationsListComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/applications/:id',
    component: AdminApplicationDetailComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/matches',
    component: AdminMatchesListComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/matches/:id',
    component: AdminMatchDetailComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/audit',
    component: AdminAuditListComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/settings',
    component: AdminSettingsComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {
    path: 'admin/email-deliveries',
    component: AdminEmailDeliveriesComponent,
    canActivate: [roleGuard],
    data: {
      requiredRoles: ['ROLE_ADMIN'],
      redirectUnauthorizedTo: '/request',
    }
  },
  {path: "**", redirectTo: "login"},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {
}
