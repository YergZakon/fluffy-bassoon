import { Injectable } from '@angular/core';
import {HttpResponse} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class FileSaveService {

  constructor() { }

  fileSave(response: HttpResponse<Blob>, type: string) {
    const blob = response.body;
    if (!blob) return;

    let fileName = `legalexpert-file.${type}`;

    this.loadFile(blob, fileName);
  }

  FileSaveOriginalName(response: HttpResponse<Blob>) {
    const blob = response.body;
    if (!blob) return;

    const contentDisposition = response.headers.get('Content-Disposition');
    let fileName = 'file';

    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/i);
      if (match?.[1]) {
        fileName = match[1];
      }
    }

    this.loadFile(blob, fileName);
  }

  loadFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
}
