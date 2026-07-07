import {
  Component,
  ViewChild,
  ViewContainerRef,
  ComponentRef,
  Type,
  OnDestroy
} from '@angular/core';
import {ModalService} from '../../services/modal.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
})
export class ModalComponent implements OnDestroy {
  @ViewChild('modalContent', {read: ViewContainerRef, static: true})
  viewContainerRef!: ViewContainerRef;

  componentRef!: ComponentRef<any>;
  subscription: Subscription;

  constructor(public modalService: ModalService) {
    this.subscription = this.modalService.componentToRender$.subscribe((component) => {
      if (component) {
        this.loadComponent(component);
      } else {
        this.clearModal();
      }
    });
  }

  loadComponent(component: Type<any>) {
    this.viewContainerRef.clear();
    this.componentRef = this.viewContainerRef.createComponent(component);
  }

  closeModal() {
    this.modalService.closeModal();
    this.clearModal();
  }

  clearModal() {
    this.viewContainerRef?.clear();
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
