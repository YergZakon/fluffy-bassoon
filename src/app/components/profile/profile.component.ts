import {Component, OnInit} from '@angular/core';
import {AuthService} from "../../services/auth/auth.service";
import {ModalService} from "../../services/modal.service";
import {DictionaryDataService} from "../../services/dictionary-data.service";
import {SelectModelDto, UserDataDto} from "../../models/global.models";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {ProfileDataService} from "./services/profile-data.service";
import {ToastrService} from "ngx-toastr";
import {SetNewPasswordComponent} from "./components/set-new-password/set-new-password.component";
import {TranslateService} from "@ngx-translate/core";

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss']
})
export class ProfileComponent implements OnInit {

  userList: SelectModelDto[] = []

  form!: FormGroup

  userData: UserDataDto | undefined

  constructor(
    private authService: AuthService,
    private modalService: ModalService,
    private dictionaryDataService: DictionaryDataService,
    private profileDataService: ProfileDataService,
    private toastr: ToastrService,
    private translateService: TranslateService,
  ) {
  }

  ngOnInit() {
    this.initForm()
    this.loadUserData()
    this.loadUserCategoryList()
  }

  initForm() {
    this.form = new FormGroup({
      email: new FormControl({value: null, disabled: true}, [Validators.required]),
      userCategory: new FormControl(null, [Validators.required]),
      fullName: new FormControl(null, [Validators.required]),
      phone: new FormControl(null),
    })
  }

  loadUserData() {
    this.profileDataService.loadUserData().subscribe({
      next: (res) => {
        this.userData = res.content
        this.setForm(this.userData)
      }
    })
  }

  loadUserCategoryList() {
    this.dictionaryDataService.getUserCategoryList().subscribe({
      next: (res) => {
        this.userList = res.content
      }
    })
  }

  setForm(userData: UserDataDto) {
    this.form.controls['email'].setValue(userData.email)
    this.form.controls['userCategory'].setValue(userData.userCategory)
    this.form.controls['phone'].setValue(userData.phone)
    this.form.controls['fullName'].setValue(`${userData.lastName} ${userData.firstName} ${userData.middleName}`)
  }

  logout() {
    this.authService.logoutRouteLogin()
    this.modalService.closeModal()
  }

  saveUserData() {
    const lastName = this.form.controls['fullName']?.value.split(' ')[0]
    const firstName = this.form.controls['fullName']?.value.split(' ')[1]
    const middleName = this.form.controls['fullName']?.value.split(' ')[2]
    const data: UserDataDto = {
      lastName: lastName,
      firstName: firstName,
      middleName: middleName,
      email: this.form.controls['email']?.value,
      phone: this.form.controls['phone']?.value,
      userCategory: this.form.controls['userCategory']?.value,
    }

    this.profileDataService.saveUserData(data).subscribe({
      next: (res) => {
        this.setForm(res.content)
        this.modalService.closeModal()

        const headline = this.translateService.instant('PROFILE.USER_DATA_SAVE')
        const description = this.translateService.instant('SET_PASSWORD.SUCCESSFUL')
        this.toastr.success(description, headline)

      }
    })
  }

  openSetNewPassword() {
    this.modalService.closeModal()
    this.modalService.openModal(SetNewPasswordComponent)
  }
}
