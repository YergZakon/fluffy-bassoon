import {Injectable, NgZone} from '@angular/core';
import {filter, fromEvent, map, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ScrollService {

  private threshold = 150;

  constructor(
    private ngZone: NgZone
  ) {
  }

  onScroll(): Observable<void> {
    return new Observable<void>((observer) => {
      this.ngZone.runOutsideAngular(() => {
        fromEvent(window, 'scroll').pipe(
          map(() => window.innerHeight + window.scrollY),
          filter((position) => position >= document.body.offsetHeight - this.threshold)
        ).subscribe(() => {
          this.ngZone.run(() => observer.next());
        });
      });
    });
  }
}
