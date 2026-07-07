import {Component, EventEmitter, Input, Output} from '@angular/core';
import {HistoryRequest} from "../../models/request.models";

@Component({
  selector: 'app-request-per-day',
  templateUrl: './request-per-day.component.html',
  styleUrls: ['./request-per-day.component.scss']
})
export class RequestPerDayComponent {
  @Input() item: HistoryRequest | undefined

  @Output() selectRequestEvent: EventEmitter<void> = new EventEmitter<void>();

  selectRequest() {
    this.selectRequestEvent.next()
  }
}
