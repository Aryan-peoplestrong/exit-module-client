// src/app/features/hr-manager/hr-manager.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ExitRequestService } from '../../core/services/exit-request.service';
import { ExitRequest } from '../../shared/models';

@Component({
  selector: 'app-hr-manager',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SidebarComponent, StatusBadgeComponent],
  template: `
    <div class="layout">
      <app-sidebar />
      <main class="main">
        <div class="page-header">
          <div>
            <h1>HR Approvals</h1>
            <p>Review exit requests that have passed L1 approval</p>
          </div>
          <div class="count-badge indigo">{{ requests().length }} pending</div>
        </div>

        @if (requests().length === 0) {
          <div class="empty-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
            <h3>No pending reviews</h3>
            <p>All HR-level exit requests have been processed.</p>
          </div>
        }

        <div class="table-card">
          @if (requests().length > 0) {
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Request ID</th>
                  <th>Date of Leaving</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (req of requests(); track req.requestId) {
                  <tr>
                    <td>
                      <div class="emp-cell">
                        <div class="emp-avatar">{{ (req.empName || 'E')[0].toUpperCase() }}</div>
                        <span>{{ req.empName || 'Employee #' + req.empId }}</span>
                      </div>
                    </td>
                    <td class="id-cell">#{{ req.requestId }}</td>
                    <td>{{ req.dateOfLeaving | date:'mediumDate' }}</td>
                    <td class="muted">{{ req.createdAt | date:'shortDate' }}</td>
                    <td><app-status-badge [status]="req.status" /></td>
                    <td>
                      @if (req.status === 'PENDING_HR') {
                        @if (rejectingId() === req.requestId) {
                          <div class="inline-reject">
                            <textarea [formControl]="rejectForm.controls['comments']" rows="2" placeholder="Rejection reason..."></textarea>
                            <div class="reject-actions">
                              <button class="btn-ghost" (click)="rejectingId.set(null)">Cancel</button>
                              <button class="btn-danger" (click)="confirmReject(req.requestId)" [disabled]="actionLoading() === req.requestId">Confirm</button>
                            </div>
                          </div>
                        } @else {
                          <div class="action-btns">
                            <button class="btn-approve" (click)="approve(req.requestId)" [disabled]="actionLoading() === req.requestId">
                              @if (actionLoading() === req.requestId) { <span class="spinner"></span> }
                              @else { ✓ } Approve
                            </button>
                            <button class="btn-reject" (click)="rejectingId.set(req.requestId)">✕ Reject</button>
                          </div>
                        }
                      }
                      @if (successId() === req.requestId) {
                        <span class="success-tag">✓ Done</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>

        <!-- Reason panel -->
        @if (selectedReq()) {
          <div class="reason-panel">
            <h3>Exit Reason — #{{ selectedReq()!.requestId }}</h3>
            <p>{{ selectedReq()!.reason }}</p>
          </div>
        }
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
    .count-badge { padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; }
    .count-badge.indigo { background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.2); color: #818cf8; }
    .empty-card { text-align: center; padding: 80px 40px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; }
    .empty-card svg { width: 48px; height: 48px; color: rgba(99,102,241,0.4); margin-bottom: 16px; }
    .empty-card h3 { font-family: 'Syne', sans-serif; color: #fff; margin: 0 0 8px; font-size: 18px; }
    .empty-card p { color: rgba(255,255,255,0.35); margin: 0; font-size: 14px; }
    .table-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { border-bottom: 1px solid rgba(255,255,255,0.06); }
    th { padding: 14px 20px; text-align: left; font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 14px 20px; font-size: 13px; color: rgba(255,255,255,0.7); border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle; }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: rgba(255,255,255,0.02); }
    .emp-cell { display: flex; align-items: center; gap: 10px; }
    .emp-avatar { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #fff; flex-shrink: 0; }
    .id-cell { color: #818cf8; font-weight: 500; }
    .muted { color: rgba(255,255,255,0.35); }
    .action-btns { display: flex; gap: 8px; }
    .btn-approve { display: flex; align-items: center; gap: 6px; background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); border-radius: 8px; padding: 7px 14px; color: #34d399; font-size: 12px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
    .btn-approve:hover:not(:disabled) { background: rgba(52,211,153,0.18); }
    .btn-approve:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-reject { display: flex; align-items: center; gap: 6px; background: rgba(248,113,113,0.08); border: 1px solid rgba(248,113,113,0.18); border-radius: 8px; padding: 7px 14px; color: #f87171; font-size: 12px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
    .btn-reject:hover { background: rgba(248,113,113,0.15); }
    .inline-reject { display: flex; flex-direction: column; gap: 8px; min-width: 220px; }
    textarea { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 8px 12px; color: #fff; font-size: 12px; font-family: 'DM Sans', sans-serif; outline: none; resize: vertical; width: 100%; box-sizing: border-box; }
    textarea::placeholder { color: rgba(255,255,255,0.2); }
    .reject-actions { display: flex; gap: 6px; }
    .btn-ghost { background: none; border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; padding: 6px 12px; color: rgba(255,255,255,0.5); font-size: 12px; font-family: 'DM Sans', sans-serif; cursor: pointer; }
    .btn-danger { background: rgba(248,113,113,0.12); border: 1px solid rgba(248,113,113,0.25); border-radius: 6px; padding: 6px 12px; color: #f87171; font-size: 12px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; }
    .btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }
    .success-tag { color: #34d399; font-size: 12px; font-weight: 600; }
    .spinner { width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .reason-panel { margin-top: 24px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 20px 24px; }
    .reason-panel h3 { font-family: 'Syne', sans-serif; color: #fff; font-size: 14px; margin: 0 0 10px; }
    .reason-panel p { color: rgba(255,255,255,0.5); font-size: 14px; line-height: 1.6; margin: 0; }
  `]
})
export class HrManagerComponent implements OnInit {
  requests = signal<ExitRequest[]>([]);
  rejectingId = signal<number | null>(null);
  actionLoading = signal<number | null>(null);
  successId = signal<number | null>(null);
  selectedReq = signal<ExitRequest | null>(null);

  rejectForm = this.fb.group({ comments: ['', Validators.required] });

  constructor(private exitSvc: ExitRequestService, private fb: FormBuilder) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.exitSvc.getHrRequests().subscribe({ next: d => this.requests.set(d), error: () => {} });
  }

  approve(id: number): void {
    this.actionLoading.set(id);
    this.exitSvc.hrApprove(id).subscribe({
      next: () => { this.actionLoading.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }

  confirmReject(id: number): void {
    if (this.rejectForm.invalid) return;
    this.actionLoading.set(id);
    this.exitSvc.hrReject(id, this.rejectForm.value.comments!).subscribe({
      next: () => { this.actionLoading.set(null); this.rejectingId.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }
}
