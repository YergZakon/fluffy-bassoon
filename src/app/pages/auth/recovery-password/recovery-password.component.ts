import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AuthService} from "../../../services/auth/auth.service";
import {Router} from "@angular/router";
import {TranslateService} from "@ngx-translate/core";
import {ToastrService} from "ngx-toastr";

@Component({
  selector: 'app-recovery-password',
  templateUrl: './recovery-password.component.html',
  styleUrls: ['./recovery-password.component.scss']
})
export class RecoveryPasswordComponent implements OnInit {
  errorTextMail = ''
  form!: FormGroup

  constructor(
    private authService: AuthService,
    private router: Router,
    private translateService: TranslateService,
    private toastr: ToastrService,
  ) {
  }

  ngOnInit() {
    this.initForm()
  }

  initForm() {
    this.form = new FormGroup({
      email: new FormControl(null, [Validators.required, Validators.email]),
    })
  }

  get errorMail(): string {
    if (this.form.controls['email'].touched && this.form.controls['email'].hasError('required')) {
      return this.errorTextMail = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }

    if (this.form.controls['email'].touched && this.form.controls['email'].hasError('email')) {
      return this.errorTextMail = this.translateService.instant('ERROR_FIELD.MAIL_FORMAT')
    }
    return this.errorTextMail = ''
  }

  sendFormData() {
    const email = this.form.controls['email'].value.toLowerCase();
    this.authService.resetPassword(email).subscribe({
      next: () => {
        const headline = this.translateService.instant('RECOVERY_PASSWORD.HEADLINE_MESSAGE')
        const description = this.translateService.instant('RECOVERY_PASSWORD.DESCRIPTION_MESSAGE')
        this.toastr.success(description, headline)
        this.authService.logout()
      }
    })
  }
}
