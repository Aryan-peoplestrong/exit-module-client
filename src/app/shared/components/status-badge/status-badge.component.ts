// src/app/shared/components/status-badge/status-badge.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `<span class="badge" [class]="statusClass">{{ label }}</span>`,
  styles: [`
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.3px;
      text-transform: uppercase;
    }
    .pending-l1  { background: rgba(251,191,36,0.12); color: #fbbf24; border: 1px solid rgba(251,191,36,0.2); }
    .pending-hr  { background: rgba(99,102,241,0.12);  color: #818cf8; border: 1px solid rgba(99,102,241,0.2); }
    .pending-it  { background: rgba(6,182,212,0.12);   color: #22d3ee; border: 1px solid rgba(6,182,212,0.2); }
    .success     { background: rgba(52,211,153,0.12);  color: #34d399; border: 1px solid rgba(52,211,153,0.2); }
    .rejected    { background: rgba(248,113,113,0.12); color: #f87171; border: 1px solid rgba(248,113,113,0.2); }
    .pending     { background: rgba(251,191,36,0.12);  color: #fbbf24; border: 1px solid rgba(251,191,36,0.2); }
    .approved    { background: rgba(52,211,153,0.12);  color: #34d399; border: 1px solid rgba(52,211,153,0.2); }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  get statusClass(): string {
    const map: Record<string, string> = {
      PENDING_L1: 'pending-l1', PENDING_HR: 'pending-hr',
      PENDING_IT_CLEARANCE: 'pending-it', SUCCESS: 'success',
      REJECTED: 'rejected', PENDING: 'pending', APPROVED: 'approved'
    };
    return map[this.status] || 'pending';
  }

  get label(): string {
    const map: Record<string, string> = {
      PENDING_L1: 'Pending L1', PENDING_HR: 'Pending HR',
      PENDING_IT_CLEARANCE: 'IT Clearance', SUCCESS: 'Completed',
      REJECTED: 'Rejected', PENDING: 'Pending', APPROVED: 'Approved'
    };
    return map[this.status] || this.status;
  }
}
