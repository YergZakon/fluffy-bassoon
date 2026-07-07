import {Component, EventEmitter, forwardRef, Input, Output} from '@angular/core';
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";
import {SelectModelDto} from "../../models/global.models";

@Component({
  selector: 'app-custom-checkbox',
  templateUrl: './custom-checkbox.component.html',
  styleUrls: ['./custom-checkbox.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CustomCheckboxComponent),
    multi: true
  }]
})
export class CustomCheckboxComponent implements ControlValueAccessor {
  @Input() title = ''
  @Input() link = ''
  @Input() titleEnd = ''

  @Output() clickLinkEvent: EventEmitter<void> = new EventEmitter<void>()

  isChecked = false
  isDisable = false

  onChange = (value: any) => {}
  onTouched = (value: any) => {}


  writeValue(value: any) {
    this.isChecked = !!value
  }

  registerOnChange(fn: any) {
    this.onChange = fn
  }

  registerOnTouched(fn: any) {
    this.onTouched = fn
  }

  setDisabledState(isEnabled: boolean): void {
    this.isDisable = isEnabled;
  }

  toggleCheckbox() {
    if (!this.isDisable) {
      this.isChecked = !this.isChecked
      this.onChange(this.isChecked)
    }
  }

  clickLink(event: MouseEvent) {
    event.stopPropagation()
    this.clickLinkEvent.emit()
  }

}
