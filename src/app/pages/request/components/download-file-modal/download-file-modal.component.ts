import {Component, OnDestroy, OnInit} from '@angular/core';
import {ModalService} from "../../../../services/modal.service";
import {Subscription} from "rxjs";
import {HttpResponse} from "@angular/common/http";
import {RequestDataService} from "../../services/request-data.service";
import {FileSaveService} from "../../../../services/file-save.service";
import {DomSanitizer, SafeResourceUrl} from "@angular/platform-browser";

@Component({
  selector: 'app-download-file-modal',
  templateUrl: './download-file-modal.component.html',
  styleUrls: ['./download-file-modal.component.scss']
})
export class DownloadFileModalComponent implements OnInit, OnDestroy {

  files: string | undefined = undefined;

  subs: Subscription[] = []

  text: any

  constructor(
    private modalService: ModalService,
    private requestDataService: RequestDataService,
    private fileSaveService: FileSaveService,
    private sanitizer: DomSanitizer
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
      this.modalService.modalData$.subscribe({
        next: data => {
          this.files = data

          this.requestDataService.downloadFile(data).subscribe({
            next: (response: HttpResponse<Blob>) => {
              response.body!.text().then(t => {
                this.text = t.trim()
              });
            }
          })

        },
      })
    );
  }

  downloadPdfFile(file: string) {
    this.requestDataService.downloadPdfFile(file).subscribe({
      next: (response: HttpResponse<Blob>) => {
        this.fileSaveService.fileSave(response, 'pdf')
      }
    })
  }

  downloadTxtFile(file: string) {
    this.requestDataService.downloadFile(file).subscribe({
      next: (response: HttpResponse<Blob>) => {
        this.fileSaveService.fileSave(response, 'txt')
      }
    })
  }
}
