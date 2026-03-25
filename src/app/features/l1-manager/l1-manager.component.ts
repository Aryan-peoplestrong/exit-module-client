// src/app/features/l1-manager/l1-manager.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ExitRequestService } from '../../core/services/exit-request.service';
import { ExitRequest } from '../../shared/models';

@Component({
  selector: 'app-l1-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SidebarComponent, StatusBadgeComponent],
  template: `
    <div class="layout">
      <app-sidebar />
      <main class="main">
        <div class="page-header">
          <div>
            <h1>L1 Approvals</h1>
            <p>Review and action exit requests from your reportees</p>
          </div>
          <div class="count-badge">{{ requests().length }} pending</div>
        </div>

        @if (requests().length === 0) {
          <div class="empty-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <h3>All caught up!</h3>
            <p>No pending exit requests to review at this time.</p>
          </div>
        }

        <div class="requests-grid">
          @for (req of requests(); track req.requestId) {
            <div class="req-card">
              <div class="req-card-header">
                <div class="employee-info">
                  <div class="emp-avatar">{{ (req.empName || 'E')[0].toUpperCase() }}</div>
                  <div>
                    <div class="emp-name">{{ req.empName || 'Employee #' + req.empId }}</div>
                    <div class="emp-meta">Request #{{ req.requestId }}</div>
                  </div>
                </div>
                <app-status-badge [status]="req.status" />
              </div>

              <div class="req-details">
                <div class="detail-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/></svg>
                  <span>Leaving: <strong>{{ req.dateOfLeaving | date:'mediumDate' }}</strong></span>
                </div>
                <div class="detail-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <span>Submitted: {{ req.createdAt | date:'shortDate' }}</span>
                </div>
              </div>

              <div class="req-reason">
                <span class="reason-label">Reason</span>
                <p>{{ req.reason }}</p>
              </div>

              @if (req.status === 'PENDING_L1') {
                @if (rejectingId() === req.requestId) {
                  <div class="reject-form">
                    <textarea [formControl]="rejectForm.controls['comments']" rows="3" placeholder="Provide a reason for rejection..."></textarea>
                    <div class="reject-actions">
                      <button class="btn-ghost" (click)="rejectingId.set(null)">Cancel</button>
                      <button class="btn-danger" (click)="confirmReject(req.requestId)" [disabled]="actionLoading() === req.requestId">
                        @if (actionLoading() === req.requestId) { <span class="spinner"></span> }
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                } @else {
                  <div class="action-row">
                    <button class="btn-reject" (click)="rejectingId.set(req.requestId)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                      Reject
                    </button>
                    <button class="btn-approve" (click)="approve(req.requestId)" [disabled]="actionLoading() === req.requestId">
                      @if (actionLoading() === req.requestId) { <span class="spinner"></span> }
                      @else { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg> }
                      Approve
                    </button>
                  </div>
                }
              }

              @if (successId() === req.requestId) {
                <div class="inline-success">✓ Action completed successfully</div>
              }
            </div>
          }
        </div>
      </main>
    </div>
  `,
  styles: [`

    :host { display: block; }
    .layout { display: flex; min-height: 100vh; background: #080810; font-family: 'DM Sans', sans-serif; }
    .main { margin-left: 240px; flex: 1; padding: 36px 40px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    h1 { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
    .page-header > div > p { color: rgba(255,255,255,0.4); font-size: 14px; margin: 0; }
    .count-badge { background: rgba(251,191,36,0.12); border: 1px solid rgba(251,191,36,0.2); color: #fbbf24; padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; }
    .empty-card { text-align: center; padding: 80px 40px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; }
    .empty-card svg { width: 48px; height: 48px; color: rgba(52,211,153,0.4); margin-bottom: 16px; }
    .empty-card h3 { font-family: 'Syne', sans-serif; color: #fff; margin: 0 0 8px; font-size: 18px; }
    .empty-card p { color: rgba(255,255,255,0.35); margin: 0; font-size: 14px; }
    .requests-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 18px; }
    .req-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 16px; transition: border-color 0.2s; }
    .req-card:hover { border-color: rgba(255,255,255,0.12); }
    .req-card-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .employee-info { display: flex; align-items: center; gap: 12px; }
    .emp-avatar { width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 700; color: #fff; }
    .emp-name { font-size: 15px; font-weight: 600; color: #fff; }
    .emp-meta { font-size: 12px; color: rgba(255,255,255,0.35); margin-top: 2px; }
    .req-details { display: flex; flex-direction: column; gap: 8px; }
    .detail-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: rgba(255,255,255,0.5); }
    .detail-item svg { width: 14px; height: 14px; flex-shrink: 0; }
    .detail-item strong { color: rgba(255,255,255,0.8); }
    .req-reason { background: rgba(255,255,255,0.03); border-radius: 8px; padding: 12px 14px; }
    .reason-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: rgba(255,255,255,0.25); display: block; margin-bottom: 6px; }
    .req-reason p { font-size: 13px; color: rgba(255,255,255,0.55); margin: 0; line-height: 1.6; }
    .action-row { display: flex; gap: 10px; }
    .btn-approve {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.25);
      border-radius: 10px; padding: 10px; color: #34d399; font-size: 14px; font-weight: 600;
      font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s;
    }
    .btn-approve:hover:not(:disabled) { background: rgba(52,211,153,0.2); }
    .btn-approve:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-approve svg { width: 15px; height: 15px; }
    .btn-reject {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
      background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.2);
      border-radius: 10px; padding: 10px; color: #f87171; font-size: 14px; font-weight: 600;
      font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s;
    }
    .btn-reject:hover { background: rgba(248,113,113,0.18); }
    .btn-reject svg { width: 15px; height: 15px; }
    .reject-form { display: flex; flex-direction: column; gap: 10px; }
    textarea { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 11px 14px; color: #fff; font-size: 13px; font-family: 'DM Sans', sans-serif; outline: none; resize: vertical; width: 100%; box-sizing: border-box; }
    textarea:focus { border-color: #6366f1; }
    textarea::placeholder { color: rgba(255,255,255,0.2); }
    .reject-actions { display: flex; gap: 10px; justify-content: flex-end; }
    .btn-ghost { background: none; border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 8px 16px; color: rgba(255,255,255,0.5); font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
    .btn-ghost:hover { border-color: rgba(255,255,255,0.2); color: rgba(255,255,255,0.8); }
    .btn-danger { background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.3); border-radius: 8px; padding: 8px 16px; color: #f87171; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
    .btn-danger:hover { background: rgba(248,113,113,0.25); }
    .btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }
    .inline-success { background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); border-radius: 8px; padding: 10px 14px; color: #34d399; font-size: 13px; text-align: center; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class L1ManagerComponent implements OnInit {
  requests = signal<ExitRequest[]>([]);
  rejectingId = signal<number | null>(null);
  actionLoading = signal<number | null>(null);
  successId = signal<number | null>(null);

  rejectForm = this.fb.group({ comments: ['', Validators.required] });

  constructor(private exitSvc: ExitRequestService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.exitSvc.getL1Requests().subscribe({ next: d => this.requests.set(d), error: () => {} });
  }

  approve(id: number): void {
    this.actionLoading.set(id);
    this.exitSvc.l1Approve(id).subscribe({
      next: () => { this.actionLoading.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }

  confirmReject(id: number): void {
    if (this.rejectForm.invalid) return;
    this.actionLoading.set(id);
    this.exitSvc.l1Reject(id, this.rejectForm.value.comments!).subscribe({
      next: () => { this.actionLoading.set(null); this.rejectingId.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }
}
