import {Component, Input} from '@angular/core';
import {ModalService} from "../../../../services/modal.service";
import {QuestionFormComponent} from "../question-form/question-form.component";
import {RequestDataService} from "../../services/request-data.service";
import {GeneratedFile} from "../../models/request.models";
import {HttpResponse} from "@angular/common/http";
import {FileSaveService} from "../../../../services/file-save.service";

@Component({
  selector: 'app-generate-doc',
  templateUrl: './generate-doc.component.html',
  styleUrls: ['./generate-doc.component.scss']
})
export class GenerateDocComponent {
  @Input() template = ''
  @Input() generatedFile: GeneratedFile | undefined
  @Input() chatId: number |  null = null
  @Input() messageId: number |  null = null
  @Input() id = ''

  constructor(
    private modalService: ModalService,
    private requestDataService: RequestDataService,
    private fileSaveService: FileSaveService,
  ) {
  }

  openForm() {
    // Старая версия без заполнения ответа от ИИ
    // if (this.template)
    // this.requestDataService.getQuestionForm(this.template).subscribe({
    //   next: (res) => {
    //     if (!res.content.questions) return;
    //     const data: any = {}
    //     data.formQuestion = res.content
    //     data.chatId = this.chatId
    //     data.messageId = this.id
        // this.modalService.openModal(QuestionFormComponent, data);
      // }
    // })

    if (this.chatId && this.id)
    this.requestDataService.getQuestionFormWithAnswer(this.chatId, this.id, this.template).subscribe({
      next: (res) => {
        if (!res.content.questions) return;
        const data: any = {}
        data.formQuestion = res.content
        data.chatId = this.chatId
        data.messageId = this.id
        this.modalService.openModal(QuestionFormComponent, data);
      }
    })
  }

  downloadFile() {
    if (this.generatedFile) {
      this.requestDataService.downloadGenerateFile(this.generatedFile.fileName).subscribe({
        next: (response: HttpResponse<Blob>) => {
          this.fileSaveService.FileSaveOriginalName(response)
        }
      })
    }
  }
}
