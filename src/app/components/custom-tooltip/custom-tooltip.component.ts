import {Component, OnDestroy, OnInit} from '@angular/core';
import {TooltipService} from "../../services/tooltip.service";
import {Subscription} from "rxjs";

@Component({
  selector: 'app-custom-tooltip',
  templateUrl: './custom-tooltip.component.html',
  styleUrls: ['./custom-tooltip.component.scss']
})
export class CustomTooltipComponent implements OnInit, OnDestroy {

  subs: Subscription[] = []

  tooltip: { x: number; y: number; text: string; position: string } | null = null;


constructor(
    private tooltipService: TooltipService
  ) {
  }

  ngOnInit() {
    this.initSubscribe();
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe())
  }

  initSubscribe() {
    this.subs.push(
      this.tooltipService.$tooltip.subscribe({
        next: (res) => {
          this.tooltip = res
        }
      })
    )
  }
}
