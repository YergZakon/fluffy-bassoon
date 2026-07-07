import {Injectable} from '@angular/core';
import jwt_decode from "jwt-decode";
import {ApiService} from "./api/api.service";
import {Observable} from "rxjs";
import {ResponseDto, SelectModelDto, UserDataDto} from "../models/global.models";

interface JwtPayload {
  username: string;
  email: string;
  is_active: boolean;
}

@Injectable({
  providedIn: 'root'
})

export class GetUserDataService {

  constructor(
  ) {
  }

  get token(): string | null {
    return localStorage.getItem('auth-token');
  }

  get userName(): string {
    if (this.token) {
      try {
        const decoded = jwt_decode<JwtPayload>(this.token);
        return decoded.username;
      } catch {
        return '';
      }
    } else {
      return '';
    }
  }

  get userMail(): string {
    if (this.token) {
      try {
        const decoded = jwt_decode<JwtPayload>(this.token);
        return decoded.email;
      } catch {
        return '';
      }
    } else {
      return '';
    }
  }

  get isActiveUser(): boolean {
    if (this.token) {
      try {
        const decoded = jwt_decode<JwtPayload>(this.token);
        return decoded.is_active;
      } catch {
        return false;
      }
    } else {
      return false;
    }
  }
}
