import {Component, OnInit} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AuthService} from "../../../services/auth/auth.service";
import {ActivatedRoute, Router} from "@angular/router";
import {CheckCodeDto} from "../models/auth.model";

@Component({
  selector: 'app-code',
  templateUrl: './code.component.html',
  styleUrls: ['./code.component.scss']
})
export class CodeComponent implements OnInit {

  form!: FormGroup

  constructor(
    private authService: AuthService,
    private activateRoute: ActivatedRoute,
    private router: Router
  ) {
  }

  ngOnInit() {
    this.initForm()
  }

  initForm() {
    this.form = new FormGroup({
      input1: new FormControl(null, [Validators.required]),
      input2: new FormControl(null, [Validators.required]),
      input3: new FormControl(null, [Validators.required]),
      input4: new FormControl(null, [Validators.required]),
    })
  }

  onInput(currentInput: HTMLInputElement, nextInput?: HTMLInputElement) {
    if (currentInput.value.length === currentInput.maxLength) {
      nextInput?.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, currentInput: HTMLInputElement, previousInput?: HTMLInputElement) {
    if (event.key === 'Backspace' && currentInput.value.length === 0) {
      if (previousInput) {
        previousInput.focus();
      }
    }
  }

  sendFormData() {
    const code = `${this.form.controls['input1'].value}${this.form.controls['input2'].value}${this.form.controls['input3'].value}${this.form.controls['input4'].value}`
    const token = this.activateRoute.snapshot.params['id']

    const data: CheckCodeDto = {
      token: token,
      code: code
    }

    this.authService.checkCode(data).subscribe({
      next: (res) => {
        this.router.navigate([`/set-password/${res.content}`])
      }
    })
  }
}
