import {Component, ElementRef, forwardRef, HostListener, Input, OnInit} from '@angular/core';
import {SelectModelDto} from "../../models/global.models";
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";

@Component({
  selector: 'app-custom-select',
  templateUrl: './custom-select.component.html',
  styleUrls: ['./custom-select.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CustomSelectComponent),
    multi: true
  }]
})
export class CustomSelectComponent implements OnInit, ControlValueAccessor {
  @Input() placeholder = ''
  @Input() errorText = ''
  @Input() list: SelectModelDto[] = []

  selectedValue: SelectModelDto | undefined

  isOpen = false

  isDisable = true

  onChange = (value: any) => {}
  onTouched = (value: any) => {}

  constructor(
    private elementRef: ElementRef
  ) {
  }

  ngOnInit() {}

  writeValue(value: SelectModelDto) {
    this.selectedValue = value
  }

  registerOnChange(fn: any) {
    this.onChange = fn
  }

  registerOnTouched(fn: any) {
    this.onTouched = fn
  }

  setDisabledState(isEnabled: boolean): void {
    this.isDisable = !isEnabled;
  }

  @HostListener('document:click', ['$event'])
  click(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false
      this.onTouched(null)
    }
  }

  openSelect() {
    if (this.isDisable) {
      this.isOpen = true
    }
  }

  setValue(item: SelectModelDto) {
    this.selectedValue = item
    this.onChange(item)
    this.onTouched(null)
    this.isOpen = false
  }
}
