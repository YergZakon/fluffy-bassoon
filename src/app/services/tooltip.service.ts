import { Injectable } from '@angular/core';
import {Subject} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class TooltipService {

  tooltip: { x: number; y: number; text: string; position: string } | null = null;

  $tooltip: Subject<any> = new Subject();

  constructor() { }

  onHover(event: MouseEvent, text: string, position: string = 'center-right') {
    if (innerWidth <= 1440) {
      return;
    }

    const target = event.target as HTMLElement;
    const rect = target.getBoundingClientRect();

    this.tooltip = {
      x: rect.left + window.scrollX + rect.width,
      y: rect.top + window.scrollY + target.getBoundingClientRect().height / 2,
      text,
      position: position
    };

    this.$tooltip.next(this.tooltip);
  }

  hideTooltip() {
    this.tooltip = null;
    this.$tooltip.next(this.tooltip);
  }

}


