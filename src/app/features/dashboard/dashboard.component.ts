// src/app/features/dashboard/dashboard.component.ts
import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { RequestHistoryComponent } from '../../shared/components/request-history/request-history.component';
import { AuthService } from '../../core/services/auth.service';
import { ExitRequestService } from '../../core/services/exit-request.service';
import { ItChecklistService } from '../../core/services/it-checklist.service';
import { ExitRequest, ItChecklist } from '../../shared/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SidebarComponent, StatusBadgeComponent, RequestHistoryComponent],
  template: `
    <div class="layout">
      <app-sidebar />
      <main class="main">
        @if (selectedHistoryId()) {
          <app-request-history [requestId]="selectedHistoryId()!" (close)="selectedHistoryId.set(null)" />
        }
        <div class="page-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, {{ auth.currentUser()?.name }}</p>
          </div>
          <span class="date-badge">{{ today }}</span>
        </div>

        <!-- Employee view -->
        @if (auth.hasRole('EMPLOYEE')) {
          @if (cooldownDaysRemaining() > 0) {
            <div class="alert-cooldown">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              <div>
                <strong>Cooldown Active:</strong> Your exit request was recently rejected. You must wait <strong>{{ cooldownDaysRemaining() }} more days</strong> before submitting a new request.
              </div>
            </div>
          }

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon icon-blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ myRequests().length }}</span>
                <span class="stat-label">Total Requests</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon icon-amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ activeRequests() }}</span>
                <span class="stat-label">Active</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon icon-green">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ completedRequests() }}</span>
                <span class="stat-label">Completed</span>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header">
              <h2>Recent Requests</h2>
              <a routerLink="/my-exit" class="view-all">View all →</a>
            </div>
            @if (myRequests().length === 0) {
              <div class="empty-state">
                <p>No active exit requests.</p>
                <a routerLink="/my-exit" class="btn-outline" [class.disabled]="cooldownDaysRemaining() > 0">
                  Submit Exit Request
                </a>
              </div>
            } @else {
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Request ID</th><th>Date of Leaving</th><th>Status</th><th>Created</th></tr></thead>
                  <tbody>
                    @for (req of myRequests().slice(0,5); track req.requestId) {
                      <tr class="clickable-row" (click)="viewHistory(req.requestId)">
                        <td class="id-cell">#{{ req.requestId }}</td>
                        <td>{{ req.dateOfLeaving | date:'mediumDate' }}</td>
                        <td><app-status-badge [status]="req.status" /></td>
                        <td class="muted">{{ req.createdAt | date:'shortDate' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

        <!-- L1 Manager view -->
        @if (auth.hasRole('L1_MANAGER')) {
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon icon-amber">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ pendingL1().length }}</span>
                <span class="stat-label">Pending Approvals</span>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="section-header"><h2>Pending L1 Requests</h2><a routerLink="/l1-manager" class="view-all">Review all →</a></div>
            <div class="table-wrap">
              @if (pendingL1().length === 0) {
                <div class="empty-state"><p>No pending requests.</p></div>
              } @else {
                <table>
                  <thead><tr><th>Employee</th><th>Leaving Date</th><th>Status</th><th>Submitted</th></tr></thead>
                  <tbody>
                    @for (req of pendingL1().slice(0,5); track req.requestId) {
                      <tr class="clickable-row" (click)="viewHistory(req.requestId)">
                        <td class="id-cell">{{ req.empName || 'Emp #' + req.empId }}</td>
                        <td>{{ req.dateOfLeaving | date:'mediumDate' }}</td>
                        <td><app-status-badge [status]="req.status" /></td>
                        <td class="muted">{{ req.createdAt | date:'shortDate' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        }

        <!-- HR Manager view -->
        @if (auth.hasRole('HR')) {
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon icon-indigo">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ pendingHR().length }}</span>
                <span class="stat-label">Awaiting HR Review</span>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="section-header"><h2>Pending HR Requests</h2><a routerLink="/hr-manager" class="view-all">Review all →</a></div>
            <div class="table-wrap">
              @if (pendingHR().length === 0) {
                <div class="empty-state"><p>No pending requests.</p></div>
              } @else {
                <table>
                  <thead><tr><th>Employee</th><th>Leaving Date</th><th>Status</th><th>Submitted</th></tr></thead>
                  <tbody>
                    @for (req of pendingHR().slice(0,5); track req.requestId) {
                      <tr class="clickable-row" (click)="viewHistory(req.requestId)">
                        <td class="id-cell">{{ req.empName || 'Emp #' + req.empId }}</td>
                        <td>{{ req.dateOfLeaving | date:'mediumDate' }}</td>
                        <td><app-status-badge [status]="req.status" /></td>
                        <td class="muted">{{ req.createdAt | date:'shortDate' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        }

        <!-- IT Admin view -->
        @if (auth.hasRole('IT_OFFICE')) {
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon icon-cyan">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3"/></svg>
              </div>
              <div class="stat-body">
                <span class="stat-value">{{ pendingIT().length }}</span>
                <span class="stat-label">Pending IT Clearances</span>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="section-header"><h2>Pending IT Checklists</h2><a routerLink="/it-admin" class="view-all">Manage all →</a></div>
            <div class="table-wrap">
              @if (pendingIT().length === 0) {
                <div class="empty-state"><p>No pending checklists.</p></div>
              } @else {
                <table>
                  <thead><tr><th>Request ID</th><th>Employee</th><th>Iteration</th><th>Status</th></tr></thead>
                  <tbody>
                    @for (cl of pendingIT().slice(0,5); track cl.checklistId) {
                      <tr class="clickable-row" (click)="viewHistory(cl.requestId)">
                        <td class="id-cell">#{{ cl.requestId }}</td>
                        <td>{{ cl.empName || 'Employee' }}</td>
                        <td><span class="iter-badge">v{{ cl.iteration }}</span></td>
                        <td><app-status-badge [status]="cl.status" /></td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .layout { display: flex; min-height: 100vh; background: #080810; font-family: 'DM Sans', sans-serif; }
    .main { margin-left: 240px; flex: 1; padding: 36px 40px; max-width: 1100px; }
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; }
    h1 { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
    .page-header > div > p { color: rgba(255,255,255,0.4); font-size: 14px; margin: 0; }
    .date-badge { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 6px 14px; color: rgba(255,255,255,0.5); font-size: 13px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-bottom: 32px; }
    .stat-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 20px; display: flex; align-items: center; gap: 16px; transition: border-color 0.2s; }
    .stat-card:hover { border-color: rgba(255,255,255,0.12); }
    .stat-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .stat-icon svg { width: 20px; height: 20px; }
    .icon-blue  { background: rgba(59,130,246,0.15); color: #60a5fa; }
    .icon-amber { background: rgba(251,191,36,0.12); color: #fbbf24; }
    .icon-green { background: rgba(52,211,153,0.12); color: #34d399; }
    .icon-indigo{ background: rgba(99,102,241,0.15); color: #818cf8; }
    .icon-cyan  { background: rgba(6,182,212,0.12);  color: #22d3ee; }
    .stat-body { display: flex; flex-direction: column; gap: 2px; }
    .stat-value { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 700; color: #fff; line-height: 1; }
    .stat-label { font-size: 12px; color: rgba(255,255,255,0.4); }
    .section { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden; }
    .section-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid rgba(255,255,255,0.05); }
    h2 { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 600; color: #fff; margin: 0; }
    .view-all { font-size: 13px; color: #818cf8; text-decoration: none; }
    .view-all:hover { text-decoration: underline; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { border-bottom: 1px solid rgba(255,255,255,0.05); }
    th { padding: 12px 24px; text-align: left; font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 14px 24px; font-size: 14px; color: rgba(255,255,255,0.75); border-bottom: 1px solid rgba(255,255,255,0.04); }
    tr:last-child td { border-bottom: none; }
    tr:hover td { background: rgba(255,255,255,0.02); }
    .clickable-row { cursor: pointer; transition: background 0.2s; }
    .clickable-row:hover td { background: rgba(255,255,255,0.04); }
    .clickable-row .id-cell { text-decoration: underline dotted rgba(129,140,248,0.5); text-underline-offset: 4px; }
    .id-cell { color: #818cf8; font-weight: 500; }
    .muted { color: rgba(255,255,255,0.35); }
    .iter-badge { background: rgba(99,102,241,0.15); color: #818cf8; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .empty-state { padding: 48px 24px; text-align: center; }
    .empty-state p { color: rgba(255,255,255,0.3); font-size: 14px; margin: 0 0 16px; }
    .btn-outline { display: inline-block; padding: 10px 20px; border: 1px solid rgba(99,102,241,0.4); border-radius: 8px; color: #818cf8; font-size: 14px; text-decoration: none; transition: background 0.2s; }
    .btn-outline:hover { background: rgba(99,102,241,0.1); }
    .btn-outline.disabled { opacity: 0.5; pointer-events: none; border-color: rgba(255,255,255,0.1); color: rgba(255,255,255,0.3); }
    .alert-cooldown { display: flex; align-items: flex-start; gap: 12px; background: rgba(245,158,11,0.1); border: 1px solid rgba(245,158,11,0.25); border-radius: 12px; padding: 16px 20px; color: #fcd34d; font-size: 14px; margin-bottom: 24px; line-height: 1.5; }
    .alert-cooldown svg { width: 22px; height: 22px; flex-shrink: 0; margin-top: 2px; }
    .alert-cooldown strong { color: #fef3c7; font-weight: 600; }
  `]
})
export class DashboardComponent implements OnInit {
  myRequests = signal<ExitRequest[]>([]);
  pendingL1 = signal<ExitRequest[]>([]);
  pendingHR = signal<ExitRequest[]>([]);
  pendingIT = signal<ItChecklist[]>([]);
  selectedHistoryId = signal<number | null>(null);

  viewHistory(id: number) {
    this.selectedHistoryId.set(id);
  }

  today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  activeRequests = computed(() => this.myRequests().filter(r => !['SUCCESS', 'REJECTED'].includes(r.status)).length);
  completedRequests = computed(() => this.myRequests().filter(r => r.status === 'SUCCESS').length);

  cooldownDaysRemaining = computed(() => {
    // Determine if there is a rejected request recently
    const sorted = [...this.myRequests()].sort((a, b) => new Date(b.lastUpdated || b.createdAt).getTime() - new Date(a.lastUpdated || a.createdAt).getTime());
    const rejectedReq = sorted.find(r => r.status === 'REJECTED');
    if (!rejectedReq || !(rejectedReq.lastUpdated || rejectedReq.createdAt)) return 0;
    
    const cooldownPeriod = 30; // Configured to 30 days
    const lastUpdateDate = new Date(rejectedReq.lastUpdated || rejectedReq.createdAt).getTime();
    const currentDate = new Date().getTime();
    const daysPassed = Math.floor((currentDate - lastUpdateDate) / (1000 * 3600 * 24));
    
    return Math.max(0, cooldownPeriod - daysPassed);
  });

  constructor(
    public auth: AuthService,
    private exitSvc: ExitRequestService,
    private itSvc: ItChecklistService
  ) { }

  ngOnInit(): void {
    const role = this.auth.currentUser()?.role;
    if (role === 'EMPLOYEE') this.exitSvc.getMyRequests().subscribe({ next: d => this.myRequests.set(d), error: () => { } });
    if (role === 'L1_MANAGER') this.exitSvc.getL1Requests().subscribe({ next: d => this.pendingL1.set(d), error: () => { } });
    if (role === 'HR') this.exitSvc.getHrRequests().subscribe({ next: d => this.pendingHR.set(d), error: () => { } });
    if (role === 'IT_OFFICE') this.itSvc.getPendingChecklists().subscribe({ next: d => this.pendingIT.set(d), error: () => { } });
  }
}
