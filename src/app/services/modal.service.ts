import {Injectable, Type} from '@angular/core';
import {BehaviorSubject, Subject} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  isOpenModal$ = new BehaviorSubject<boolean>(false)
  componentToRender$ = new BehaviorSubject<Type<any> | null>(null)
  closeModal$: Subject<void> = new Subject<void>()
  modalData$ = new BehaviorSubject<any>(null)

  constructor() {
    this.isOpenModal$.subscribe({
      next: (res) => {
        if (res) {
          document.documentElement.style.overflowY = 'hidden';
        } else {
          document.documentElement.style.removeProperty('overflow')
        }
      }
    })
  }

  openModal(component: Type<any>, data?: any): void {
    this.modalData$.next(data ?? null)
    this.componentToRender$.next(component)
    this.isOpenModal$.next(true)
  }

  closeModal() {
    this.isOpenModal$.next(false)
    this.componentToRender$.next(null)
    this.closeModal$.next()
    this.modalData$.next(null)
  }
}
