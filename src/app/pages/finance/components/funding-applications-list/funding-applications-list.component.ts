import { Component, OnInit } from '@angular/core';
import { FundingApplicationDto } from '../../models/finance.models';
import { FinanceDataService } from '../../services/finance-data.service';

@Component({
  selector: 'app-funding-applications-list',
  templateUrl: './funding-applications-list.component.html',
  styleUrls: ['./funding-applications-list.component.scss']
})
export class FundingApplicationsListComponent implements OnInit {
  applications: FundingApplicationDto[] = []
  isLoading = true
  hasError = false

  constructor(
    private financeDataService: FinanceDataService,
  ) {
  }

  ngOnInit() {
    this.financeDataService.getFundingApplications().subscribe({
      next: ({ content }) => {
        this.applications = content
        this.isLoading = false
      },
      error: () => {
        this.hasError = true
        this.isLoading = false
      }
    })
  }

  getStatusKey(status?: string): string {
    return `FINANCE_APPLICATION.STATUS_${status || 'DRAFT'}`
  }
}
