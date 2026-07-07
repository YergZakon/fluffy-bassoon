import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {concatMap, from, Subscription, tap, toArray} from "rxjs";
import {RequestDataService} from "./services/request-data.service";
import {
  CaseCategoryDto,
  ChatListDto,
  FundingEligibilityDto,
  HistoryRequest, NewRequestChatDto,
  RequestHistoryModelsDto,
  RequestList
} from "./models/request.models";
import {DatePipe} from "@angular/common";
import {SelectModelDto, UploadableFile} from "../../models/global.models";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {GlobalLoaderService} from "../../services/global-loader.service";
import {TooltipService} from "../../services/tooltip.service";
import {ModalService} from "../../services/modal.service";
import { SetFontSizeComponent } from './components/set-font-size/set-font-size.component';
import {FileSaveService} from "../../services/file-save.service";
import {HttpResponse} from "@angular/common/http";
import {FileUploaderComponent} from "../../components/file-uploader/file-uploader.component";
import {ApiService} from "../../services/api/api.service";
import {CopyTextService} from "../../services/copy-text.service";
import {GlobalFormErrorCheckService} from "../../services/global-form-error-check.service";
import {minWordsValidator} from "../../validators/min-words.validators";
import {FaqComponent} from "../../components/faq/faq.component";
import {DownloadFileModalComponent} from "./components/download-file-modal/download-file-modal.component";

@Component({
  selector: 'app-request',
  templateUrl: './request.component.html',
  styleUrls: ['./request.component.scss'],
  providers: [
    DatePipe
  ]
})
export class RequestComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  @ViewChild(FileUploaderComponent) uploader!: FileUploaderComponent;

  form!: FormGroup

  subs: Subscription[] = []

  userTypeList: SelectModelDto[] = []
  chatList: ChatListDto[] = []

  title = ''
  userCategory: SelectModelDto | undefined
  type: CaseCategoryDto | undefined

  requestHistoryList: HistoryRequest[] = []
  fundingEligibility: FundingEligibilityDto | null = null

  isNewRequest = true
  chatId: number | null = null
  fundingEligibilityError = false
  isFundingEligibilityLoading = false

  isViewButtonScroll = false

  isOpen = false

  filesCount = 0
  files: File[] = []
  uploadedFileIds: string[] = []
  uploadingFiles: UploadableFile[] = [];

  protected readonly localStorage = localStorage

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private requestDataService: RequestDataService,
    private datePipe: DatePipe,
    private globalLoaderService: GlobalLoaderService,
    private fileSaveService: FileSaveService,
    public tooltipService: TooltipService,
    private apiService: ApiService,
    private copyTextService: CopyTextService,
    public modalService: ModalService,
    public globalFormErrorCheckService: GlobalFormErrorCheckService
  ) {
  }

  ngOnInit() {
    this.initDefaultTextSize()
    this.initForm();
    // this.initSubscribe()
    this.loadUserTypeList()
  }

  ngAfterViewInit() {
    this.scrollToBottom();
    this.checkIfScrolledToBottom();
  }

  ngOnDestroy() {
    this.subs.forEach(item => item.unsubscribe())
  }

  get userCategoryLang(): string {
    return localStorage.getItem('locale') === 'kk' ? this.userCategory?.nameKz ?? '' : this.userCategory?.nameRu ?? ''
  }

  onScroll(): void {
    this.checkIfScrolledToBottom();
  }

  checkIfScrolledToBottom(): void {
    if (!this.isNewRequest) {
      const el = this.scrollContainer.nativeElement;
      const threshold = 80;
      const isAtBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + threshold;

      this.isViewButtonScroll = !isAtBottom;
    }
  }

  initForm() {
    this.form = new FormGroup({
      content: new FormControl(null, [Validators.required]),
      userCategory: new FormControl(null),
    })

    this.initSubscribe()
  }

  loadUserTypeList() {
    this.requestDataService.getUserTypeList().subscribe({
      next: (res) => {
        this.userTypeList = res.content
      }
    })
  }

  loadRequestHistoryList(){
    this.requestDataService.getRequestHistoryList().subscribe({
      next: (res) => {
        this.requestHistoryList = this.mapperHistoryList(res.content)
      }
    })
  }

  mapperHistoryList(data: RequestHistoryModelsDto[]): HistoryRequest[] {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    // Сортируем по убыванию даты обновления
    const sorted = [...data].sort((a, b) =>
      new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime()
    );

    const grouped = new Map<string, RequestList[]>();

    for (const item of sorted) {

      const parsedDate = this.parseCustomDate(item.lastUpdatedAt);
      let dateKey = '';

      const isToday = item.lastUpdatedAt.split(' ')[0] === this.datePipe.transform(new Date(), 'dd.MM.yyyy');

      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const isYesterday = item.lastUpdatedAt.split(' ')[0] === this.datePipe.transform(yesterday, 'dd.MM.yyyy');

      if (isToday) {
        dateKey = localStorage.getItem('locale') === 'kk' ? 'Бүгін' : 'Сегодня';
      } else if (isYesterday) {
        dateKey = localStorage.getItem('locale') === 'kk' ? 'Кеше' : 'Вчера';
      } else {
        dateKey = this.datePipe.transform(parsedDate, 'dd.MM.yyyy') ?? ''
      }

      const requestItem: RequestList = {
        id: item.id,
        title: item.content,
        type: item.caseCategory ? localStorage.getItem('locale') === 'ru' ? item.caseCategory.nameRu : item.caseCategory.nameKz : '',
        colorSchema: item.caseCategory
      };

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(requestItem);
    }

    const result: HistoryRequest[] = [];
    grouped.forEach((requestList, date) => {
      result.push({ data: date, requestList });
    });

    return result;
  }

  parseCustomDate(dateStr: string): Date | null {
    const [day, month, yearAndTime] = dateStr.split('.');
    if (!yearAndTime || !day || !month) return null;

    const [year, time] = yearAndTime.split(' ');
    return new Date(`${year}-${month}-${day}T${time}`);
  }

  scrollToBottom(): void {
    if (this.scrollContainer) {
      try {
        const el = this.scrollContainer.nativeElement;
        el.scrollTop = el.scrollHeight;
      } catch (err) {
        console.error('Scroll error:', err);
      }
    }
  }

  initSubscribe() {
    this.subs.push(
      this.route.params.subscribe(params => {
        this.form.reset()
        const id = params['id'];
        if (id) {
          // Загрузка деталей диалога
          this.loadDataForItem(id)
          this.initValidateForm(false)
        } else {
          // Создание нового диалога
          this.newChatPreparation()
          this.initValidateForm(true)
        }
      })
    )
  }

  initValidateForm(isNewRequest: boolean) {
    const contentControl = this.form.get('content');
    if (!contentControl) return;

    const baseValidators = [Validators.required];

    if (isNewRequest) {
      contentControl.setValidators([
        ...baseValidators,
        minWordsValidator(10),
      ]);
    } else {
      contentControl.setValidators(baseValidators);
    }

    contentControl.updateValueAndValidity();
  }

  newChatPreparation() {
    this.isNewRequest = true
    this.title = ''
    this.type = undefined
    this.fundingEligibility = null
    this.fundingEligibilityError = false
    this.isFundingEligibilityLoading = false
    this.loadRequestHistoryList()
    this.form.controls['userCategory'].enable()
  }

  loadDataForItem(id: number) {
    this.isNewRequest = false
    this.title = ''
    this.type = undefined
    this.requestHistoryList = []
    this.chatId = id
    this.loadRequestHistoryList()
    this.loadFundingEligibility(id)

    this.requestDataService.getTitleAndUserDetail(id).subscribe({
      next: (res) => {
        this.title = res.content.content
        this.type = res.content.caseCategory
        this.userCategory = res.content.userCategory
        this.form.controls['userCategory'].setValue(res.content.userCategory)
        this.form.controls['userCategory'].disable()
      }
    })

    this.requestDataService.getChatDetail(id).subscribe({
      next: (res) => {
        this.chatList = res.content.reverse()

        setTimeout(() => {
          this.scrollToBottom()
        }, 0)
      }
    })
  }

  loadFundingEligibility(id: number) {
    this.isFundingEligibilityLoading = true
    this.fundingEligibilityError = false
    this.fundingEligibility = null

    this.requestDataService.getFundingEligibility(id).subscribe({
      next: (res) => {
        this.fundingEligibility = res.content
        this.isFundingEligibilityLoading = false
      },
      error: () => {
        this.fundingEligibilityError = true
        this.isFundingEligibilityLoading = false
      }
    })
  }

  getFundingBannerClass(): string {
    if (this.isFundingEligibilityLoading) {
      return 'is-loading'
    }

    if (this.fundingEligibilityError || this.fundingEligibility?.eligibilityStatus === 'FAILED') {
      return 'is-danger'
    }

    switch (this.fundingEligibility?.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'is-success'
      case 'NOT_ELIGIBLE':
        return 'is-warning'
      default:
        return 'is-neutral'
    }
  }

  getFundingTitleKey(): string {
    if (this.isFundingEligibilityLoading) {
      return 'FINANCE.STATUS_LOADING_TITLE'
    }

    if (this.fundingEligibilityError || !this.fundingEligibility) {
      return 'FINANCE.STATUS_ERROR_TITLE'
    }

    switch (this.fundingEligibility.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'FINANCE.STATUS_ELIGIBLE_TITLE'
      case 'NOT_ELIGIBLE':
        return 'FINANCE.STATUS_NOT_ELIGIBLE_TITLE'
      case 'INCOMPLETE':
        return 'FINANCE.STATUS_INCOMPLETE_TITLE'
      default:
        return 'FINANCE.STATUS_ERROR_TITLE'
    }
  }

  getFundingDescriptionKey(): string {
    if (this.isFundingEligibilityLoading) {
      return 'FINANCE.STATUS_LOADING_DESCRIPTION'
    }

    if (this.fundingEligibilityError || !this.fundingEligibility) {
      return 'FINANCE.STATUS_ERROR_DESCRIPTION'
    }

    switch (this.fundingEligibility.eligibilityStatus) {
      case 'ELIGIBLE':
        return 'FINANCE.STATUS_ELIGIBLE_DESCRIPTION'
      case 'NOT_ELIGIBLE':
        return 'FINANCE.STATUS_NOT_ELIGIBLE_DESCRIPTION'
      case 'INCOMPLETE':
        return 'FINANCE.STATUS_INCOMPLETE_DESCRIPTION'
      default:
        return 'FINANCE.STATUS_ERROR_DESCRIPTION'
    }
  }

  openFinanceModule() {
    if (!this.chatId) return
    this.router.navigate(['/funding/eligibility', this.chatId])
  }

  // Кнопка финансирования в баннере чата видна только когда вероятность выигрыша
  // прошла минимальный порог (eligibilityStatus === ELIGIBLE).
  canGetFunding(): boolean {
    return this.fundingEligibility?.eligibilityStatus === 'ELIGIBLE'
  }

  sendMessageChat() {
    if (this.form.invalid) return;

    this.uploadedFileIds = [];

    if (!this.files.length) {
      this.sendData();
      return;
    }

    this.uploadingFiles = this.files.map(file => ({ file, progress: 0 }));

    from(this.uploadingFiles).pipe(
      concatMap(fileObj =>
        this.apiService.uploadFile(fileObj)
      ),
      tap((res) => {
        if (res.fileData) {
          this.uploadedFileIds.push(res.fileData.fileName);
        }
      }),
      toArray()
    ).subscribe({
      next: () => {
        this.sendData();
      },
      error: (err) => {
        console.error('Остановка загрузки. Ошибка:', err);
      }
    });
  }

  sendData() {
    this.globalLoaderService.isProgressSubject$.next(true)
    if (this.isNewRequest) {
      const data = this.form.getRawValue()
      data.userDocuments = this.uploadedFileIds
      this.requestDataService.createChat(data).subscribe({
        next: (res) => {
          this.clearFormRequest()
          this.router.navigate(['request/' + res.content.id])
        }
      })
    } else {
      const data: NewRequestChatDto = {
        chatId: this.chatId,
        content: this.form.controls['content'].value,
        userDocuments: this.uploadedFileIds
      }

      this.requestDataService.newRequestChat(data).subscribe({
        next: (res) => {
          this.chatList.push(...res.content)
          this.clearFormRequest()
        }
      })
    }
  }

  clearFormRequest() {
    this.form.controls['content'].reset()
    this.globalLoaderService.isProgressSubject$.next(false)
    this.uploadedFileIds = []
    this.uploader.clearFileList()

    setTimeout(() => {
      this.scrollToBottom()
    }, 0)
  }

  crateNewRequest() {
    this.router.navigate(['/request']);
  }

  goToMyApplications() {
    this.router.navigate(['/funding/applications']);
  }

  initDefaultTextSize() {
    if (!localStorage.getItem('currentFontSize')) {
      localStorage.setItem('currentFontSize', '14')
    }
  }

  openModalFontSize() {
    this.modalService.openModal(SetFontSizeComponent)
  }

  autoGrow(textarea: HTMLTextAreaElement) {
    if (!this.isNewRequest) {
      textarea.style.overflowY = 'auto';
      return;
    }

    textarea.style.overflowY = 'hidden';
    textarea.style.height = 'auto';

    const maxHeight = 300;
    const scrollHeight = textarea.scrollHeight;

    if (scrollHeight <= maxHeight) {
      textarea.style.height = scrollHeight + 'px';
    } else {
      textarea.style.height = maxHeight + 'px';
      textarea.style.overflowY = 'auto';
    }
  }

  openPreviewFile(file: string) {
    this.modalService.openModal(DownloadFileModalComponent)
    this.modalService.modalData$.next(file)
  }

  attachFile() {
    this.uploader.triggerFileDialog();
  }

  uploadedFilesCount(files: File[]) {
    this.filesCount = files.length
    this.files = [...files]
  }

  copyText(content: string) {
    this.copyTextService.copyText(content)
  }

  downloadUserFile(fileName: string) {
    this.requestDataService.downloadUserFile(fileName).subscribe({
      next: (response: HttpResponse<Blob>) => {
        this.fileSaveService.FileSaveOriginalName(response)
      }
    })
  }

  downloadZipFile(fileName: string | undefined) {
    if (!fileName) return
    this.requestDataService.downloadZipFile(fileName).subscribe({
      next: (response: HttpResponse<Blob>) => {
        this.fileSaveService.FileSaveOriginalName(response)
      }
    })
  }

  openModalFaq() {
    this.modalService.openModal(FaqComponent)
  }


  openModalDownloadFiles(data: string[] | undefined) {
    this.modalService.openModal(DownloadFileModalComponent)
    this.modalService.modalData$.next(data)
  }
}
