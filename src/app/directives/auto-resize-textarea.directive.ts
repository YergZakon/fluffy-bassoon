import {Directive, HostListener, ElementRef, AfterViewInit} from '@angular/core';

@Directive({
  selector: 'textarea[autoResize]',
  standalone: true
})
export class AutoResizeDirective implements AfterViewInit {

  constructor(private el: ElementRef<HTMLTextAreaElement>) {}

  ngAfterViewInit(): void {
    this.adjustHeight(); // подгоняем при инициализации, если поле уже с текстом
  }

  @HostListener('input')
  onInput(): void {
    this.adjustHeight();
  }

  private adjustHeight(): void {
    const textarea = this.el.nativeElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }
}
