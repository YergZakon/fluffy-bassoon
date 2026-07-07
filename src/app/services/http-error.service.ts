import {Injectable} from "@angular/core";
import {ToastrService} from "ngx-toastr";
import {AuthService} from "./auth/auth.service";
import jwtDecode from "jwt-decode";
import {first, take} from "rxjs";
import {ModalService} from "./modal.service";

@Injectable({
  providedIn: "root",
})
export class HttpErrorService {
  constructor(
    private toastrService: ToastrService,
    private authService: AuthService,
    private modalService: ModalService
  ) {
  }

  showError(error: any) {
    this.modalService.closeModal()

    let errorHeadline = "Ошибка!";
    if (localStorage.getItem("locale") === "kk") {
      errorHeadline = "Қате!";
    }

    if (error.status === 401) {
      this.authService.logoutRouteLogin()
    }

    if (error.status === 403) {
      return
    }

    if (error.error.localizedMessage) {
      this.toastrService.error(error.error.localizedMessage, errorHeadline);
    } else {
      this.toastrService.error(error.message, errorHeadline);
    }
  }
}
