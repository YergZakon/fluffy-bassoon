import {Component, ElementRef, EventEmitter, Output, ViewChild} from '@angular/core';
import {ToastrService} from "ngx-toastr";
import {TranslateService} from "@ngx-translate/core";

@Component({
  selector: 'app-file-uploader',
  templateUrl: './file-uploader.component.html',
  styleUrls: ['./file-uploader.component.scss']
})
export class FileUploaderComponent {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  @Output() uploadedFilesCount: EventEmitter<File[]> = new EventEmitter<File[]>();

  uploadedFiles: File[] = [];
  maxFiles = 5;
  maxFileSizeMB = 25;

  constructor(
    private toastr: ToastrService,
    private translateService: TranslateService,
  ) {
  }

  triggerFileDialog(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
        const headline = this.translateService.instant('FILE_UPLOADER.ERROR')
        const description = this.translateService.instant('FILE_UPLOADER.FORMAT_ERROR')
        this.toastr.error(description, headline)
        continue;
      }

      if (file.size > this.maxFileSizeMB * 1024 * 1024) {
        const headline = this.translateService.instant('FILE_UPLOADER.ERROR')
        const description = this.translateService.instant('FILE_UPLOADER.FILE_MAX_SIZE')
        this.toastr.error(description, headline)
        continue;
      }

      if (this.uploadedFiles.length >= this.maxFiles) {
        const headline = this.translateService.instant('FILE_UPLOADER.ERROR')
        const description = `${this.translateService.instant('FILE_UPLOADER.FILE_MORE')} ${this.maxFiles}`
        this.toastr.error(description, headline)
        break;
      }

      this.uploadedFiles.push(file);
      this.uploadedFilesCount.emit(this.uploadedFiles);
    }

    // сбрасываем input для повторной загрузки того же файла
    input.value = '';
  }

  removeFile(index: number): void {
    this.uploadedFiles.splice(index, 1);
    this.uploadedFilesCount.emit(this.uploadedFiles);
  }

  clearFileList() {
    this.uploadedFiles = []
  }

}
