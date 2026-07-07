import {Component} from '@angular/core';
import {GetUserDataService} from "../../services/get-user-data.service";
import {ProfileComponent} from "../profile/profile.component"
import {ModalService} from "../../services/modal.service";

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent{

  constructor(
    private modalService: ModalService,
    public getUserDataService: GetUserDataService
  ) {
  }

  openModalProfile() {
    this.modalService.openModal(ProfileComponent)
  }
}
