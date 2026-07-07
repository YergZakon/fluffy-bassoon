import {Component, OnInit} from '@angular/core';
import {AuthService} from "../../../services/auth/auth.service";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {LoginCredentialsDto} from "../models/auth.model";
import {ActivatedRoute, Router} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {Observable} from "rxjs";
import {GetUserDataService} from "../../../services/get-user-data.service";
import {AuthAccessService} from "../../../services/auth/auth-access.service";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  errorTextMail = ''
  errorTextPassword = ''

  form!: FormGroup
  data = <LoginCredentialsDto>{}

  constructor(
    private authService: AuthService,
    private router: Router,
    private translateService: TranslateService,
    private activateRoute: ActivatedRoute,
    private getUserDataService: GetUserDataService,
    private authAccessService: AuthAccessService
  ) {
  }

  // Role-based landing: фактор → marketplace, админ → factors, иначе → request
  private redirectByRole() {
    this.authAccessService.getCurrentUserAccess(true).subscribe({
      next: (access) => {
        if (this.authAccessService.isVerifiedFactor(access)) {
          this.router.navigate(['/factor/marketplace'])
        } else if (this.authAccessService.hasAnyRole(access, ['ROLE_ADMIN'])) {
          this.router.navigate(['/admin/factors'])
        } else {
          this.router.navigate(['/request'])
        }
      },
      error: () => this.router.navigate(['/request'])
    })
  }

  ngOnInit() {
    this.initForm()
    if (this.activateRoute.snapshot.queryParamMap.get('code')) {
      this.googleAuth(this.activateRoute.snapshot.queryParamMap.get('code'))
    }
  }

  initForm() {
    this.form = new FormGroup({
      login: new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null, [Validators.required])
    })
  }

  sendFormData() {
    this.data = {
      ...this.form.getRawValue()
    }

    this.data.login = this.data.login.toLowerCase()

    this.authService.login(this.data).subscribe({
      next: (res) => {
        this.authService.setToken(res.content)

        if (this.getUserDataService.isActiveUser) {
          this.redirectByRole()
        } else {
          this.router.navigate(['/deferred-registration'])
          this.authService.clearLocalStorage()
        }
      }
    })
  }

  get errorMail(): string {
    if (this.form.controls['login'].touched && this.form.controls['login'].hasError('required')) {
      return this.errorTextMail = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }

    if (this.form.controls['login'].touched && this.form.controls['login'].hasError('email')) {
      return this.errorTextMail = this.translateService.instant('ERROR_FIELD.MAIL_FORMAT')
    }
    return this.errorTextMail = ''
  }

  get errorPassword(): string {
    if (this.form.controls['password'].touched && this.form.controls['password'].hasError('required')) {
      return this.errorTextPassword = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    return this.errorTextPassword = ''
  }

  getGoogleAuthUrl() {
    this.authService.getGoogleAuthUrl().subscribe({
      next: (res) => {
        window.location.href = res.content
      }
    })
  }

  googleAuth(code: string | null) {
    if (code) {
      this.authService.googleAuth(code).subscribe({
        next: (res) => {
          this.authService.setToken(res.content)

          this.redirectByRole()

          // if (this.getUserDataService.isActiveUser) {
          //   this.router.navigate(['/request'])
          // } else {
          //   this.router.navigate(['/deferred-registration'])
          //   this.authService.clearLocalStorage()
          // }
        }
      })
    }
  }
}
