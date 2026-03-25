// src/app/features/it-admin/it-admin.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ItChecklistService } from '../../core/services/it-checklist.service';
import { ItChecklist } from '../../shared/models';

@Component({
  selector: 'app-it-admin',
  standalone: true,
  imports: [CommonModule, SidebarComponent, StatusBadgeComponent],
  template: `
    <div class="layout">
      <app-sidebar />
      <main class="main">
        <div class="page-header">
          <div>
            <h1>IT Clearance</h1>
            <p>Manage asset recovery and clearance checklists</p>
          </div>
          <div class="count-badge cyan">{{ checklists().length }} pending</div>
        </div>

        @if (checklists().length === 0) {
          <div class="empty-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3"/></svg>
            <h3>No pending clearances</h3>
            <p>All IT checklists have been processed.</p>
          </div>
        }

        <div class="checklists-grid">
          @for (cl of checklists(); track cl.checklistId) {
            <div class="cl-card">
              <div class="cl-header">
                <div class="cl-title">
                  <span class="req-label">Request #{{ cl.requestId }}</span>
                  <span class="iter-badge">Iteration {{ cl.iteration }}</span>
                </div>
                <app-status-badge [status]="cl.status" />
              </div>

              <div class="employee-row">
                <div class="emp-avatar">{{ (cl.empName || 'E')[0].toUpperCase() }}</div>
                <span class="emp-name">{{ cl.empName || 'Employee' }}</span>
              </div>

              <div class="assets-section">
                <div class="assets-label">Assets Status</div>
                <div class="assets-grid">
                  <div class="asset-item" [class.received]="cl.idCardReceived" (click)="cl.idCardReceived = !cl.idCardReceived">
                    <div class="asset-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z"/></svg>
                    </div>
                    <span>ID Card</span>
                    <div class="asset-status">{{ cl.idCardReceived ? '✓' : '○' }}</div>
                  </div>
                  <div class="asset-item" [class.received]="cl.accessCardReceived" (click)="cl.accessCardReceived = !cl.accessCardReceived">
                    <div class="asset-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"/></svg>
                    </div>
                    <span>Access Card</span>
                    <div class="asset-status">{{ cl.accessCardReceived ? '✓' : '○' }}</div>
                  </div>
                  <div class="asset-item" [class.received]="cl.laptopReceived" (click)="cl.laptopReceived = !cl.laptopReceived">
                    <div class="asset-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3"/></svg>
                    </div>
                    <span>Laptop</span>
                    <div class="asset-status">{{ cl.laptopReceived ? '✓' : '○' }}</div>
                  </div>
                </div>
              </div>

              @if (cl.documentPath) {
                <div class="doc-row">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13"/></svg>
                  <span>Document uploaded</span>
                  <span class="doc-path">{{ cl.documentPath }}</span>
                </div>
              }

              @if (cl.status === 'PENDING') {
                <div class="action-row">
                  <button class="btn-reject" (click)="reject(cl.checklistId)" [disabled]="actionLoading() === cl.checklistId">
                    @if (actionLoading() === cl.checklistId) { <span class="spinner"></span> }
                    @else { ✕ }
                    Reject & Re-iterate
                  </button>
                  <button class="btn-Approve" [class.btn-approve]="cl.idCardReceived && cl.accessCardReceived && cl.laptopReceived" [class.btn-disabled]="!(cl.idCardReceived && cl.accessCardReceived && cl.laptopReceived)" (click)="approve(cl.checklistId)" [disabled]="actionLoading() === cl.checklistId || !cl.idCardReceived || !cl.accessCardReceived || !cl.laptopReceived">
                    @if (actionLoading() === cl.checklistId) { <span class="spinner"></span> }
                    @else { ✓ }
                    Approve Clearance
                  </button>
                </div>
              }

              @if (successId() === cl.checklistId) {
                <div class="inline-success">✓ Checklist updated successfully</div>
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
    .count-badge { padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600; }
    .count-badge.cyan { background: rgba(6,182,212,0.1); border: 1px solid rgba(6,182,212,0.2); color: #22d3ee; }
    .empty-card { text-align: center; padding: 80px 40px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; }
    .empty-card svg { width: 48px; height: 48px; color: rgba(6,182,212,0.4); margin-bottom: 16px; }
    .empty-card h3 { font-family: 'Syne', sans-serif; color: #fff; margin: 0 0 8px; font-size: 18px; }
    .empty-card p { color: rgba(255,255,255,0.35); margin: 0; font-size: 14px; }
    .checklists-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 18px; }
    .cl-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 16px; }
    .cl-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .cl-title { display: flex; flex-direction: column; gap: 6px; }
    .req-label { font-size: 15px; font-weight: 600; color: #fff; }
    .iter-badge { display: inline-block; background: rgba(99,102,241,0.15); color: #818cf8; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; width: fit-content; }
    .employee-row { display: flex; align-items: center; gap: 10px; }
    .emp-avatar { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, #06b6d4, #0284c7); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; color: #fff; }
    .emp-name { font-size: 14px; color: rgba(255,255,255,0.75); }
    .assets-section { background: rgba(255,255,255,0.03); border-radius: 10px; padding: 14px; }
    .assets-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: rgba(255,255,255,0.25); margin-bottom: 12px; }
    .assets-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    .asset-item { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; transition: all 0.2s; cursor: pointer; user-select: none; }
    .asset-item:hover { border-color: rgba(255,255,255,0.15); background: rgba(255,255,255,0.05); }
    .asset-item.received { background: rgba(52,211,153,0.08); border-color: rgba(52,211,153,0.2); }
    .asset-icon { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; }
    .asset-icon svg { width: 22px; height: 22px; color: rgba(255,255,255,0.3); }
    .asset-item.received .asset-icon svg { color: #34d399; }
    .asset-item span { font-size: 11px; color: rgba(255,255,255,0.4); text-align: center; }
    .asset-item.received span { color: rgba(52,211,153,0.8); }
    .asset-status { font-size: 16px; color: rgba(255,255,255,0.15); }
    .asset-item.received .asset-status { color: #34d399; }
    .doc-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(6,182,212,0.7); background: rgba(6,182,212,0.06); border: 1px solid rgba(6,182,212,0.15); border-radius: 8px; padding: 8px 12px; }
    .doc-row svg { width: 14px; height: 14px; flex-shrink: 0; }
    .doc-path { color: rgba(255,255,255,0.3); font-size: 11px; margin-left: auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 120px; }
    .action-row { display: flex; gap: 10px; }
    .btn-approve { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; background: rgba(52,211,153,0.12); border: 1px solid rgba(52,211,153,0.25); border-radius: 10px; padding: 11px; color: #34d399; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
    .btn-approve:hover:not(:disabled) { background: rgba(52,211,153,0.2); }
    .btn-disabled { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 11px; color: rgba(255,255,255,0.3); font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: not-allowed; }
    .btn-Approve:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-reject { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.2); border-radius: 10px; padding: 11px; color: #f87171; font-size: 13px; font-weight: 600; font-family: 'DM Sans', sans-serif; cursor: pointer; transition: all 0.2s; }
    .btn-reject:hover:not(:disabled) { background: rgba(248,113,113,0.18); }
    .btn-reject:disabled { opacity: 0.6; cursor: not-allowed; }
    .inline-success { background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); border-radius: 8px; padding: 10px 14px; color: #34d399; font-size: 13px; text-align: center; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ItAdminComponent implements OnInit {
  checklists = signal<ItChecklist[]>([]);
  actionLoading = signal<number | null>(null);
  successId = signal<number | null>(null);

  constructor(private itSvc: ItChecklistService) { }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.itSvc.getPendingChecklists().subscribe({ next: d => this.checklists.set(d), error: () => { } });
  }

  approve(id: number): void {
    this.actionLoading.set(id);
    this.itSvc.approveChecklist(id).subscribe({
      next: () => { this.actionLoading.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }

  reject(id: number): void {
    this.actionLoading.set(id);
    this.itSvc.rejectChecklist(id).subscribe({
      next: () => { this.actionLoading.set(null); this.successId.set(id); setTimeout(() => this.load(), 1200); },
      error: () => this.actionLoading.set(null)
    });
  }
}
