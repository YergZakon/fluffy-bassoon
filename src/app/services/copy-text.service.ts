import { Injectable } from '@angular/core';
import {ToastrService} from "ngx-toastr";
import {TranslateService} from "@ngx-translate/core";

@Injectable({
  providedIn: 'root'
})
export class CopyTextService {

  constructor(
    private toastr: ToastrService,
    private translateService: TranslateService,
  ) {}

  copyText(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      const headline = this.translateService.instant('TOAST.SUCCESS')
      const description = this.translateService.instant('TOAST.FILE_COPY')
      this.toastr.success(description, headline)
    }).catch(err => {
      const headline = this.translateService.instant('TOAST.ERROR')
      const description = this.translateService.instant('TOAST.FILE_COPY_ERROR')
      this.toastr.error(description, headline)
    });
  }
}
