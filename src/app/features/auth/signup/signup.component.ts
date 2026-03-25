// src/app/features/auth/signup/signup.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../shared/models';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-bg">
        <div class="bg-shape shape-1"></div>
        <div class="bg-shape shape-2"></div>
      </div>
      <div class="auth-card">
        <div class="auth-header">
          <div class="logo">
            <span class="logo-icon">⬡</span>
            <span class="logo-text">ExitFlow</span>
          </div>
          <h1>Create account</h1>
          <p>Join the exit management system</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-row">
            <div class="field-group">
              <label>Full Name</label>
              <input type="text" formControlName="name" placeholder="John Doe">
            </div>
            <div class="field-group">
              <label>Role</label>
              <select formControlName="role">
                <option value="">Select role</option>
                <option value="EMPLOYEE">Employee</option>
                <option value="L1_MANAGER">L1 Manager</option>
                <option value="HR">HR</option>
                <option value="IT_OFFICE">IT Office</option>
              </select>
            </div>
          </div>

          <div class="field-group">
            <label>Email Address</label>
            <input type="email" formControlName="email" placeholder="you@company.com">
          </div>

          <div class="field-group">
            <label>Password</label>
            <input type="password" formControlName="password" placeholder="Min 8 characters">
          </div>

          <div class="form-row">
            <div class="field-group">
              <label>L1 Manager ID (Optional)</label>
              <input type="number" formControlName="l1ManagerId" placeholder="Manager ID">
            </div>
            <div class="field-group">
              <label>HR Manager ID (Optional)</label>
              <input type="number" formControlName="hrManagerId" placeholder="HR ID">
            </div>
          </div>

          @if (errorMsg()) {
            <div class="alert-error">{{ errorMsg() }}</div>
          }

          @if (successMsg()) {
            <div class="alert-success">{{ successMsg() }}</div>
          }

          <button type="submit" class="btn-primary" [disabled]="loading()">
            @if (loading()) { <span class="spinner"></span> Creating... }
            @else { Create Account }
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`

    :host { display: block; }
    .auth-wrapper {
      min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: #0a0a0f; position: relative; overflow: hidden;
      font-family: 'DM Sans', sans-serif;
    }
    .auth-bg { position: absolute; inset: 0; pointer-events: none; }
    .bg-shape { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.12; }
    .shape-1 { width: 500px; height: 500px; background: #8b5cf6; top: -150px; right: -100px; }
    .shape-2 { width: 400px; height: 400px; background: #6366f1; bottom: -100px; left: -80px; }
    .auth-card {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
      backdrop-filter: blur(24px); border-radius: 20px; padding: 44px 40px;
      width: 100%; max-width: 500px; position: relative; z-index: 1;
      animation: slideUp 0.5s ease;
    }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .logo { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 24px; }
    .logo-icon { font-size: 28px; background: linear-gradient(135deg, #6366f1, #8b5cf6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .logo-text { font-family: 'Syne', sans-serif; font-size: 22px; font-weight: 700; color: #fff; }
    h1 { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 6px; }
    p { color: rgba(255,255,255,0.4); font-size: 14px; margin: 0; }
    .auth-form { display: flex; flex-direction: column; gap: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .field-group { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.55); letter-spacing: 0.3px; text-transform: uppercase; }
    input, select {
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 11px 14px; color: #fff; font-size: 14px;
      font-family: 'DM Sans', sans-serif; outline: none; transition: border-color 0.2s;
      width: 100%; box-sizing: border-box;
    }
    select option { background: #1a1a2e; color: #fff; }
    input::placeholder { color: rgba(255,255,255,0.2); }
    input:focus, select:focus { border-color: #6366f1; }
    .alert-error { background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.2); border-radius: 10px; padding: 12px 14px; color: #fca5a5; font-size: 13px; }
    .alert-success { background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); border-radius: 10px; padding: 12px 14px; color: #6ee7b7; font-size: 13px; }
    .btn-primary {
      background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px;
      padding: 13px; color: #fff; font-size: 15px; font-weight: 600;
      font-family: 'DM Sans', sans-serif; cursor: pointer; transition: opacity 0.2s;
      display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 4px;
    }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .auth-footer { text-align: center; margin-top: 24px !important; color: rgba(255,255,255,0.4); font-size: 14px; }
    .auth-footer a { color: #818cf8; text-decoration: none; font-weight: 500; }
  `]
})
export class SignupComponent {
  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['', Validators.required],
    l1ManagerId: [null],
    hrManagerId: [null]
  });

  loading = signal(false);
  errorMsg = signal('');
  successMsg = signal('');

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.errorMsg.set('');
    const v = this.form.value;
    this.auth.signup({
      name: v.name!, email: v.email!, password: v.password!,
      role: v.role as Role, l1ManagerId: v.l1ManagerId ?? undefined, hrManagerId: v.hrManagerId ?? undefined
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('Account created! Redirecting to login...');
        setTimeout(() => this.router.navigate(['/auth/login']), 1500);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Registration failed. Please try again.');
      }
    });
  }
}
