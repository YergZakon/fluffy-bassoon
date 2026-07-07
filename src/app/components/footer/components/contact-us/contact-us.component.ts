import {Component, ElementRef, HostListener} from '@angular/core';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.component.html',
  styleUrls: ['./contact-us.component.scss']
})
export class ContactUsComponent {
  isOpenTooltip = false
  isOpenCall = false

  constructor(
    private elementRef: ElementRef,
  ) {
  }

  @HostListener('document:click', ['$event'])
  click(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeAll();
    }
  }

  openTooltip() {
    this.isOpenCall = false
    this.isOpenTooltip = true
  }

  openCall() {
    this.isOpenTooltip = false
    setTimeout(() => {
      this.isOpenCall = true
    }, 200)

  }

  closeAll() {
    this.isOpenCall = false
    this.isOpenTooltip = false
  }
}
