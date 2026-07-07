import { Injectable } from '@angular/core';
import {FormGroup} from "@angular/forms";

@Injectable({
  providedIn: 'root'
})
export class ChangingStateAllFieldService {

  constructor() { }

  changeStateForm(form: FormGroup, state: boolean) {
    if (state) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].enable();
      });
    } else {
      Object.keys(form.controls).forEach(key => {
        form.controls[key].disable();
      });
    }
  }

  clearAllField(form: FormGroup) {
    Object.keys(form.controls).forEach(key => {
      form.controls[key].setValue(null)
      form.controls[key].setErrors(null);
    });
  }
}

