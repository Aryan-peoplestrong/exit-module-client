// src/app/core/services/auth.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Employee, AuthResponse, LoginRequest, SignupRequest } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'exit_mgmt_token';
  private readonly USER_KEY = 'exit_mgmt_user';

  currentUser = signal<Employee | null>(this.loadUser());
  isAuthenticated = signal<boolean>(!!this.loadToken());

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<any>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((res: any) => {
        console.log('--- BACKEND LOGIN RESPONSE ---', res);
        // Handle potential backend wrapper or different property names
        const data = res.data ? res.data : res;
        const employee = data.employee || data.user || data;
        const token = data.token || res.token || res.jwt;
        console.log('--- MAP TO EMPLOYEE ---', employee);

        localStorage.setItem(this.TOKEN_KEY, token);
        localStorage.setItem(this.USER_KEY, JSON.stringify(employee));
        this.currentUser.set(employee);
        this.isAuthenticated.set(true);
      })
    );
  }

  signup(data: SignupRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/signup`, data);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private loadUser(): Employee | null {
    const raw = localStorage.getItem(this.USER_KEY);
    console.log('--- LOCALSTORAGE USER_KEY ---', raw);
    if (!raw || raw === 'undefined') return null;
    
    try {
      const parsedUser = JSON.parse(raw);
      console.log('--- LOADED USER FROM STORAGE ---', parsedUser);
      return parsedUser;
    } catch (e) {
      console.warn('Failed to parse user from localStorage', e);
      return null;
    }
  }

  hasRole(role: string): boolean {
    return this.currentUser()?.role === role;
  }
}
