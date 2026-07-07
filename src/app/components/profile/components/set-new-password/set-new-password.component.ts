import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {passwordMatchValidator} from "../../../../validators/password-match.validators";
import {Subscription} from "rxjs";
import {TranslateService} from "@ngx-translate/core";
import {AuthService} from "../../../../services/auth/auth.service";
import {ToastrService} from "ngx-toastr";
import {ProfileDataService} from "../../services/profile-data.service";
import {NewPasswordDto} from "../../../../models/global.models";
import {ModalService} from "../../../../services/modal.service";

@Component({
  selector: 'app-set-new-password',
  templateUrl: './set-new-password.component.html',
  styleUrls: ['./set-new-password.component.scss']
})
export class SetNewPasswordComponent implements OnInit, OnDestroy {
  form!: FormGroup

  subs: Subscription[] = []

  constructor(
    private translateService: TranslateService,
    private authService: AuthService,
    private toastr: ToastrService,
    private profileDataService: ProfileDataService,
    private modalService: ModalService
  ) {
  }

  ngOnInit() {
    this.initForm()
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe())
  }

  initForm() {
    this.form = new FormGroup({
      oldPassword: new FormControl(null, [Validators.required]),
      newPassword: new FormControl(null, [Validators.required, Validators.minLength(8)]),
    }, { validators: passwordMatchValidator('password', 'passwordRepeat') });
  }

  get errorPassword(): string {
    if (this.form.controls['oldPassword'].touched && this.form.controls['oldPassword'].hasError('required')) {
      return this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    return ''
  }

  get errorNewPassword(): string {
    if (this.form.controls['newPassword'].touched && this.form.controls['newPassword'].hasError('required')) {
      return this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    if (this.form.controls['newPassword'].touched && this.form.controls['newPassword'].hasError('minlength')) {
      return this.translateService.instant('ERROR_FIELD.PASSWORD_MIN')
    }
    return ''
  }

  sendFormData() {
    const data = this.form.getRawValue() as NewPasswordDto
    this.profileDataService.updatePassword(data).subscribe({
      next: () => {
        this.authService.logoutRouteLogin()
        this.modalService.closeModal()

        const headline = this.translateService.instant('SET_PASSWORD.MESSAGE_UPDATE')
        const description = this.translateService.instant('SET_PASSWORD.SUCCESSFUL')
        this.toastr.success(description, headline)

      }
    })
  }
}
