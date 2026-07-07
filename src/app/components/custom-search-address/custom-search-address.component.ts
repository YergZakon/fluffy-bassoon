import {Component, ElementRef, forwardRef, HostListener, Input, OnChanges, SimpleChanges} from '@angular/core';
import {DictionaryDto} from "../../models/global.models";
import {ControlValueAccessor, NG_VALUE_ACCESSOR} from "@angular/forms";

@Component({
  selector: 'app-custom-search-address',
  templateUrl: './custom-search-address.component.html',
  styleUrls: ['./custom-search-address.component.scss'],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => CustomSearchAddressComponent),
    multi: true
  }]
})
export class CustomSearchAddressComponent implements OnChanges, ControlValueAccessor {
  @Input() placeholder = ''
  @Input() dictionaryList: DictionaryDto[] = []
  @Input() resultList: DictionaryDto[] = []

  selectedValue: DictionaryDto | undefined

  isDisable = false
  searchWord = ''

  isOpen = false

  onChange = (value: any) => {}
  onTouched = (value: any) => {}

  constructor(
    private elementRef: ElementRef
  ) {
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dictionaryList']) {
      this.resultList = this.dictionaryList
    }
  }

  writeValue(value:  DictionaryDto) {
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
    }
  }

  openSelect() {
    if (this.isDisable) {
      this.isOpen = true
    }
  }

  setValue(item: DictionaryDto) {
    this.onChange(item)
    this.writeValue(item)
    this.closeSelect()
  }

  search() {
    this.resultList = this.dictionaryList.filter(item => item.displayValue.toLowerCase().includes(this.searchWord.toLowerCase().trim()))
  }

  closeSelect() {
    this.isOpen = false
    this.onTouched(null)
    setTimeout(() => {
      this.searchWord = ''
      this.resultList = this.dictionaryList
    }, 300)
  }
}
