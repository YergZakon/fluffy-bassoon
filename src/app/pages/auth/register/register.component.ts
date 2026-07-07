import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AuthService} from "../../../services/auth/auth.service";
import {TranslateService} from "@ngx-translate/core";
import {CreateUserDto} from "../models/auth.model";
import {Router} from "@angular/router";
import {SelectModelDto} from "../../../models/global.models";
import {DictionaryDataService} from "../../../services/dictionary-data.service";
import {ModalService} from "../../../services/modal.service";
import {UserAgreementComponent} from "./components/user-agreement/user-agreement.component";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {

  errorTextMail = ''
  errorTextFistName = ''
  errorTextMiddleName = ''
  data = <CreateUserDto>{}
  userCategoryList: SelectModelDto[] = []

  form!: FormGroup

  checkBox = new FormControl(false, [Validators.required])

  constructor(
    private authService: AuthService,
    private translateService: TranslateService,
    private router: Router,
    private dictionaryDataService: DictionaryDataService,
    private modalService: ModalService
  ) {
  }

  ngOnInit() {
    this.initForm()
    this.loadUserCategoryList()
  }

  loadUserCategoryList() {
    this.dictionaryDataService.getUserCategoryList().subscribe({
      next: (res) => {
        this.userCategoryList = res.content
      }
    })
  }

  initForm() {
    this.form = new FormGroup({
      email: new FormControl(null, [Validators.required, Validators.email]),
      firstName: new FormControl(null, [Validators.required]),
      middleName: new FormControl(null),
      lastName: new FormControl(null, [Validators.required]),
      userCategory: new FormControl(null, [Validators.required]),
    })
  }

  sendFormData() {
    this.data = {...this.form.getRawValue()}

    this.data.email = this.data.email.toLowerCase()

    this.authService.createNewUser(this.data).subscribe({
      next: (res) => {
        this.router.navigate([`/code/${res.content}`])
      }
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

  get errorFistName(): string {
    if (this.form.controls['lastName'].touched && this.form.controls['lastName'].hasError('required')) {
      return this.errorTextFistName = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    return this.errorTextFistName = ''
  }

  get errorMiddleName(): string {
    if (this.form.controls['firstName'].touched && this.form.controls['firstName'].hasError('required')) {
      return this.errorTextMiddleName = this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    return this.errorTextMiddleName = ''
  }

  get errorUserCategory(): string {
    if (this.form.controls['userCategory'].touched && this.form.controls['userCategory'].hasError('required')) {
      return this.translateService.instant('ERROR_FIELD.REQUIRED')
    }
    return ''
  }

  clickLink() {
    this.modalService.openModal(UserAgreementComponent)
  }
}



