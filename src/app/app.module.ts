import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';

import {AppRoutingModule} from './app-routing.module';
import {AppComponent} from './app.component';
import {HTTP_INTERCEPTORS, HttpClient, HttpClientModule} from "@angular/common/http";
import {TranslateLoader, TranslateModule} from "@ngx-translate/core";
import {TranslateHttpLoader} from "@ngx-translate/http-loader";
import {IConfig, NgxMaskDirective, provideEnvironmentNgxMask} from "ngx-mask";
import {ToastrModule} from "ngx-toastr";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {environment} from "../environments/environment";
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";
import {HeaderComponent} from './components/header/header.component';
import {FooterComponent} from './components/footer/footer.component';
import {LoginComponent} from './pages/auth/login/login.component';
import {RegisterComponent} from './pages/auth/register/register.component';
import {CodeComponent} from './pages/auth/code/code.component';
import {SetPasswordComponent} from './pages/auth/set-password/set-password.component';
import {RecoveryPasswordComponent} from './pages/auth/recovery-password/recovery-password.component';
import {LocaleInterceptor} from "./interceptors/locale.interceptor";
import {TooltipComponent} from './components/tooltip/tooltip.component';
import {HttpErrorInterceptor} from "./interceptors/http-error.interceptor";
import {GlobalLoaderComponent} from './components/global-loader/global-loader.component';
import {GlobalLoaderInterceptor} from "./interceptors/global-loader.interceptor";
import {TokenInterceptor} from "./interceptors/token.interceptor";
import {NavigationComponent} from './components/navigation/navigation.component';
import {PlugComponent} from './components/plug/plug.component';
import {ThousandSeparatorPipe} from './pipes/thousand-separator.pipe';
import {ModalComponent} from './components/modal/modal.component';
import {CustomSearchAddressComponent} from './components/custom-search-address/custom-search-address.component';
import {BaseChartDirective} from "ng2-charts";
import { CustomSearchCategoryComponent } from './components/custom-search-category/custom-search-category.component';
import { RatingComponent } from './components/rating/rating.component';
import { RequestComponent } from './pages/request/request.component';
import { RequestPerDayComponent } from './pages/request/components/request-per-day/request-per-day.component';
import { RequestItemComponent } from './pages/request/components/request-item/request-item.component';
import {CustomSelectComponent} from "./components/custom-select/custom-select.component";
import { CustomTooltipComponent } from './components/custom-tooltip/custom-tooltip.component';
import { DeferredRegistrationComponent } from './pages/auth/deferred-registration/deferred-registration.component';
import { SetFontSizeComponent } from './pages/request/components/set-font-size/set-font-size.component';
import { ProfileComponent } from './components/profile/profile.component';
import { SetNewPasswordComponent } from './components/profile/components/set-new-password/set-new-password.component';
import { CustomCheckboxComponent } from './components/custom-checkbox/custom-checkbox.component';
import { UserAgreementComponent } from './pages/auth/register/components/user-agreement/user-agreement.component';
import { LangSelectComponent } from './components/lang-select/lang-select.component';
import { FileUploaderComponent } from './components/file-uploader/file-uploader.component';
import { FaqComponent } from './components/faq/faq.component';
import { ContactUsComponent } from './components/footer/components/contact-us/contact-us.component';
import { GenerateDocComponent } from './pages/request/components/generate-doc/generate-doc.component';
import { QuestionFormComponent } from './pages/request/components/question-form/question-form.component';
import { QuestionCustomInputComponent } from './pages/request/components/question-custom-input/question-custom-input.component';
import {AutoResizeDirective} from "./directives/auto-resize-textarea.directive";
import { DownloadFileModalComponent } from './pages/request/components/download-file-modal/download-file-modal.component';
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
import { FinancePlaceholderComponent } from './pages/finance/components/finance-placeholder/finance-placeholder.component';
import { AdminApplicationsListComponent } from './pages/finance/components/admin-applications-list/admin-applications-list.component';
import { AdminApplicationDetailComponent } from './pages/finance/components/admin-application-detail/admin-application-detail.component';
import { AdminMatchesListComponent } from './pages/finance/components/admin-matches-list/admin-matches-list.component';
import { AdminMatchDetailComponent } from './pages/finance/components/admin-match-detail/admin-match-detail.component';
import { AdminAuditListComponent } from './pages/finance/components/admin-audit-list/admin-audit-list.component';
import { AdminSettingsComponent } from './pages/finance/components/admin-settings/admin-settings.component';
import { AdminEmailDeliveriesComponent } from './pages/finance/components/admin-email-deliveries/admin-email-deliveries.component';

export function HttpLoaderFactory(http: HttpClient): TranslateLoader {
  return new TranslateHttpLoader(http, "./assets/locale/", ".json");
}

const maskConfig: Partial<IConfig> = {
  validation: false,
};

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    LoginComponent,
    RegisterComponent,
    CodeComponent,
    SetPasswordComponent,
    RecoveryPasswordComponent,
    TooltipComponent,
    GlobalLoaderComponent,
    NavigationComponent,
    PlugComponent,
    ThousandSeparatorPipe,
    ModalComponent,
    CustomSearchAddressComponent,
    CustomSearchCategoryComponent,
    RatingComponent,
    RequestComponent,
    RequestPerDayComponent,
    RequestItemComponent,
    CustomSelectComponent,
    CustomTooltipComponent,
    DeferredRegistrationComponent,
    SetFontSizeComponent,
    ProfileComponent,
    SetNewPasswordComponent,
    CustomCheckboxComponent,
    UserAgreementComponent,
    LangSelectComponent,
    FileUploaderComponent,
    FaqComponent,
    ContactUsComponent,
    GenerateDocComponent,
    QuestionFormComponent,
    QuestionCustomInputComponent,
    DownloadFileModalComponent,
    FactorVerificationStatusComponent,
    FactorMarketplaceStubComponent,
    AdminFactorsListComponent,
    AdminFactorDetailComponent,
    FundingEligibilityComponent,
    FundingApplicationFormComponent,
    FundingApplicationsListComponent,
    FactorMarketplaceComponent,
    FactorMarketplaceDetailComponent,
    FactorOfferFormComponent,
    FactorOffersListComponent,
    FactorOfferDetailComponent,
    FactorMatchDetailComponent,
    UserOffersComparisonComponent,
    UserOfferDetailComponent,
    UserMatchDetailComponent,
    NotificationCenterComponent,
    FinanceHubComponent,
    FinancePlaceholderComponent,
    AdminApplicationsListComponent,
    AdminApplicationDetailComponent,
    AdminMatchesListComponent,
    AdminMatchDetailComponent,
    AdminAuditListComponent,
    AdminSettingsComponent,
    AdminEmailDeliveriesComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient],
      },
      useDefaultLang: false,
    }),
    NgxMaskDirective,
    ToastrModule.forRoot(),
    BrowserAnimationsModule,
    BaseChartDirective,
    AutoResizeDirective,
  ],
  providers: [
    provideEnvironmentNgxMask(maskConfig),
    {provide: "BACKEND_API_URL", useValue: environment.baseUrl},
    {provide: HTTP_INTERCEPTORS, multi: true, useClass: TokenInterceptor},
    {provide: HTTP_INTERCEPTORS, multi: true, useClass: LocaleInterceptor},
    {provide: HTTP_INTERCEPTORS, multi: true, useClass: HttpErrorInterceptor},
    {provide: HTTP_INTERCEPTORS, useClass: GlobalLoaderInterceptor, multi: true},
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}
