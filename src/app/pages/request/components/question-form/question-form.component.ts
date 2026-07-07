import {Component, OnDestroy, OnInit} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import {CreateQuestionListDto, QuestionItem, QuestionItemLite} from '../../models/request.models';
import {Subscription} from 'rxjs';
import {ModalService} from '../../../../services/modal.service';
import {iinValidator} from "../../../../validators/iin.validator";
import {dateValidator} from "../../../../validators/dateValidator.validator";
import {RequestDataService} from "../../services/request-data.service";

@Component({
  selector: 'app-question-form',
  templateUrl: './question-form.component.html',
  styleUrls: ['./question-form.component.scss'],
})
export class QuestionFormComponent implements OnInit, OnDestroy {
  form!: FormGroup
  fields: QuestionItem[] = []
  chatId: number | null = null
  messageId: number | null = null

  private subs: Subscription[] = [];

  constructor(
    private modalService: ModalService,
    private requestDataService: RequestDataService,
  ) {
  }

  ngOnInit(): void {
    this.initSubscribe()
  }

  ngOnDestroy(): void {
    this.subs.forEach(item => item.unsubscribe());
  }

  initSubscribe() {
    this.subs.push(
      this.modalService.modalData$.subscribe({
        next: data => {
          if (data?.formQuestion.questions) {
            this.initForm(data.formQuestion.questions as QuestionItem[]);
            this.chatId = data.chatId
            this.messageId = data.messageId
          }
        },
      })
    );
  }

  private initForm(formField: QuestionItem[]): void {
    this.fields = formField;

    const controls: Record<string, FormControl<string>> = {};

    for (const item of formField) {
      controls[item.id.toString()] = new FormControl<string>(
        item.answer ?? '',
        {
          validators: this.composeValidators(item),
          nonNullable: true
        }
      );
    }

    this.form = new FormGroup(controls);

    console.log('FORM VALUE AFTER INIT', this.form.value);
  }

  /** Собираем массив обратно в исходном формате */
  getPayload(): QuestionItem[] {
    return this.fields.map(f => ({
      ...f,
      answer: (this.form.get(f.id.toString())?.value ?? '').trim(),
    }));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = this.getPayload();
    const data = <CreateQuestionListDto>{}

    data.questions = payload.map(({type, is_required, ...rest}) => rest)
    if (this.chatId) {
      data.chatId =  this.chatId
    }
    if (this.messageId) {
      data.messageId =  this.messageId;
    }

    this.requestDataService.generateFile(data).subscribe({
      next: (res) => {
        this.modalService.closeModal()
        window.location.reload()
      }
    })
  }

  private composeValidators(item: QuestionItem): ValidatorFn[] {
    const v: ValidatorFn[] = [];
    if (item.is_required) v.push(Validators.required);

    switch (item.type) {
      case 'email':
        v.push(Validators.email);
        break;
      case 'phone':
        v.push(Validators.minLength(18));
        break;
      case 'iin_bin':
        v.push(iinValidator());
        break;
      case 'date_time':
        v.push(dateValidator());
        break;
      // 'text' — без доп. валидатора
    }
    return v;
  }

  /** Обёртка под произвольный RegExp для string-контрола */
  private pattern(re: RegExp): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const val = (control.value ?? '').toString().trim();
      if (!val) return null; // пустоту проверяет required при необходимости
      return re.test(val) ? null : {pattern: true};
    };
  }
}
