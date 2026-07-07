import {Component, OnInit} from '@angular/core';
import {environment} from "../environments/environment";
import {TranslateService} from "@ngx-translate/core";
import {ActivatedRoute, NavigationEnd, Router} from "@angular/router";
import {filter, map, mergeMap} from "rxjs";
import {AuthService} from "./services/auth/auth.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  currentLang: string | undefined
  hideHeader: string | undefined
  headerTitle: string | undefined

  constructor(
    private translateService: TranslateService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
  ) {
  }

  ngOnInit() {
    this.setRouteData()
    this.setCurrentLang()
  }

  setCurrentLang() {
    this.currentLang = localStorage.getItem('locale') || environment.defaultLocale
    this.translateService.use(this.currentLang)
    localStorage.setItem('locale', this.currentLang)
  }

  setRouteData(): void {
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.activatedRoute),
      map((route) => {
        while (route.firstChild) route = route.firstChild;
        return route;
      }),
      filter((route) => route.outlet === 'primary'),
      mergeMap((route) => route.data)
    )
      .subscribe((event) => {

        // Set hide header
        if (event['headerHide']) {
          this.hideHeader = event['headerHide']
        } else {
          this.hideHeader = event['headerHide']
        }

        // Clear LocalStorage
        if (event['clearLocalStorage']) {
          this.authService.clearLocalStorage()
        }

        // Set title in header
        if (event['titlePage']) {
          this.headerTitle = event['titlePage']
        }
      });
  }
}
