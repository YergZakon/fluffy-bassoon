import {Component, EventEmitter, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {RequestList} from "../../models/request.models";
import {ActivatedRoute} from "@angular/router";
import {Subscription} from "rxjs";
import {TooltipService} from "../../../../services/tooltip.service";

@Component({
  selector: 'app-request-item',
  templateUrl: './request-item.component.html',
  styleUrls: ['./request-item.component.scss']
})
export class RequestItemComponent implements OnInit, OnDestroy {
  @Input() item: RequestList | undefined

  @Output() selectRequestEvent: EventEmitter<void> = new EventEmitter<void>();

  routeId = ''

  subs: Subscription[] = []

  constructor(
    private route: ActivatedRoute,
    public tooltipService: TooltipService
  ) {
  }

  ngOnInit() {
    this.initSubscribe();
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe());
  }

  initSubscribe() {
    this.subs.push(
      this.route.params.subscribe(params => {
        this.routeId = params['id'];
      })
    )
  }

  selectRequest() {
    this.selectRequestEvent.next()
  }
}
