import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input, OnChanges, Self, SimpleChanges,
  ViewChild
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor, NgControl, Validators
} from '@angular/forms';
import {GlobalFormErrorCheckService} from "../../../../services/global-form-error-check.service";
import {QuestionType} from "../../models/request.models";

@Component({
  selector: 'app-question-custom-input',
  templateUrl: './question-custom-input.component.html',
  styleUrls: ['./question-custom-input.component.scss'],
})
export class QuestionCustomInputComponent implements AfterViewInit, ControlValueAccessor, OnChanges {
  @Input() question = ''
  @Input() type: QuestionType | undefined
  @Input() isRequired = false

  @ViewChild('ta') private taRef!: ElementRef<HTMLTextAreaElement>;

  isOpen = false
  value: string = ''

  mask = ''

  isTouched =  false

  private onChange: (val: string) => void = () => {
  };
  private onTouched: () => void = () => {
  };

  constructor(
    @Self() public ngControl: NgControl,
    private formErrorService: GlobalFormErrorCheckService
  ) {
    this.ngControl.valueAccessor = this;

  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes['type']) {
      this.initMask()
    }
  }

  initMask() {
    if (this.type === 'phone') {
      this.mask = '+0 (000) 000-00-00'
    }

    if (this.type === 'iin_bin') {
      this.mask = '000000000000'
    }

    if (this.type === 'number') {
      this.mask = 'separator.2'
    }

    if (this.type === 'date_time') {
      this.mask = '00.00.0000'
    }
  }

  get errorMessage(): string {
    return this.formErrorService.getErrorMessage(this.ngControl.control as AbstractControl);
  }

  writeValue(value: string): void {
    this.value = value || '';
    setTimeout(() => {
      this.adjustHeight();
    })

  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (this.taRef) {
      this.taRef.nativeElement.disabled = !!isDisabled;
    }
  }

  ngAfterViewInit(): void {
    this.adjustHeight();
  }

  @HostListener('input')
  onInput(): void {
    this.adjustHeight();
  }

  private adjustHeight(): void {
    const ta = this.taRef?.nativeElement;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
  }

  public onAnswerInput(val: string): void {
    this.value = val;
    this.onChange(this.value);
  }

  public markTouched(): void {
    this.onTouched();
    this.isTouched = true;
  }
}
