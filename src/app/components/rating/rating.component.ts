import {Component, EventEmitter, Input, Output} from '@angular/core';

@Component({
  selector: 'app-rating',
  templateUrl: './rating.component.html',
  styleUrls: ['./rating.component.scss']
})
export class RatingComponent {
  @Input() rating: number = 0
  @Input() isDisable = false
  @Input() isComment = false
  @Input() isReadOnly = false
  @Input() isSmall = false
  @Input() isSentComment = false

  @Output() openCommentEvent: EventEmitter<number>  = new EventEmitter<number>()
  @Output() openReadCommentEvent: EventEmitter<void>  = new EventEmitter<void>()
  @Output() sendOnlyRatingEvent: EventEmitter<number>  = new EventEmitter<number>()

  countStar = [1, 2, 3, 4, 5]
  countHover = 0

  mouseEnter(item: number) {
    if (!this.isDisable) {
      this.countHover = item
    }
  }

  mouseOut() {
    if (!this.isDisable) {
      this.countHover = 0
    }
  }

  setRating(item: number) {
    if (!this.isDisable) {
      this.rating = item
    }
  }

  openCommentDialog() {
    this.openCommentEvent.emit(this.rating)
  }

  openReadComment() {
    this.openReadCommentEvent.emit()
  }

  sendRating() {
    this.sendOnlyRatingEvent.emit(this.rating)
  }
}
