import {Component, OnDestroy, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {TranslateService} from "@ngx-translate/core";
import {SetPasswordDto} from "../models/auth.model";
import {ActivatedRoute, Router} from "@angular/router";
import {AuthService} from "../../../services/auth/auth.service";
import {ToastrService} from "ngx-toastr";
import {passwordMatchValidator} from "../../../validators/password-match.validators";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-set-password',
  templateUrl: './set-password.component.html',
  styleUrls: ['./set-password.component.scss']
})
export class SetPasswordComponent implements OnInit, OnDestroy {

  errorTextPassword = ''
  errorTextPasswordRepeat = ''

  form!: FormGroup

  subs: Subscription[] = []

  constructor(
    private translateService: TranslateService,
    private activateRoute: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService,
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
      password: new FormControl(null, [Validators.required, Validators.minLength(8)]),
      passwordRepeat: new FormControl(null, [Validators.required])
    }, { validators: passwordMatchValidator('password', 'passwordRepeat') });

    this.subs.push(
      this.form.statusChanges.subscribe(() => {
        this.updateErrorMessages();
      })
    )
  }

  get errorPassword(): string {
    if (this.form.controls['password'].touched && this.form.controls['password'].hasError('required')) {
      return this.errorTextPassword = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    if (this.form.controls['password'].touched && this.form.controls['password'].hasError('minlength')) {
      return this.errorTextPassword = this.translateService.instant('ERROR_FIELD.PASSWORD_MIN')
    }
    return this.errorTextPassword = ''
  }

  updateErrorMessages(): void {
    const passwordRepeatControl = this.form.controls['passwordRepeat']

    if (passwordRepeatControl.touched && passwordRepeatControl.hasError('required')) {
      this.errorTextPasswordRepeat = this.translateService.instant('ERROR_FIELD.REQUIRED');
    } else if (passwordRepeatControl.touched && passwordRepeatControl.hasError('notMatch')) {
      this.errorTextPasswordRepeat = this.translateService.instant('ERROR_FIELD.NOT_COMPARE');
    } else {
      this.errorTextPasswordRepeat = '';
    }
  }

  sendFormData() {
    const password = this.form.controls['password'].value
    const token = this.activateRoute.snapshot.params['id']

    const data: SetPasswordDto = {
      token: token,
      password: password
    }

    this.authService.setPassword(data).subscribe({
      next: () => {
        const headline = this.translateService.instant('SET_PASSWORD.HEADLINE_MESSAGE')
        const description = this.translateService.instant('SET_PASSWORD.DESCRIPTION_MESSAGE')
        this.toastr.success(description, headline)
        this.router.navigate([`/login`])
      }
    })
  }
}
