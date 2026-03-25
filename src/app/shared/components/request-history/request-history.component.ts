import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ExitRequestService } from '../../../core/services/exit-request.service';
import { AuditLog } from '../../models';

@Component({
  selector: 'app-request-history',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="overlay" (click)="close.emit()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Request Timeline (#{{ requestId }})</h3>
          <button class="close-btn" (click)="close.emit()">×</button>
        </div>
        
        <div class="modal-body">
          @if (loading()) {
            <div class="state-msg">Loading history...</div>
          } @else if (history().length === 0) {
            <div class="state-msg empty">No history found for this request.</div>
          } @else {
            <div class="timeline">
              @for (log of history(); track log.timestamp) {
                <div class="timeline-item">
                  <div class="timeline-marker"></div>
                  <div class="timeline-content">
                    <div class="timeline-header">
                      <span class="actor-name">{{ log.actorName }}</span>
                      @if (log.actorId) {
                        <span class="actor-id"> (Emp #{{ log.actorId }})</span>
                      }
                      <span class="timestamp">{{ log.timestamp | date:'medium' }}</span>
                    </div>
                    <div class="action-badge" [ngClass]="log.action.toLowerCase()">
                      {{ log.action.replace('_', ' ') }}
                    </div>
                    @if (log.comments) {
                      <div class="comments">{{ log.comments }}</div>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
    .modal { background: #11111a; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; width: 100%; max-width: 500px; max-height: 85vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.4); animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    .modal-header { padding: 20px 24px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center; }
    h3 { margin: 0; color: #fff; font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 600; }
    .close-btn { background: none; border: none; color: rgba(255,255,255,0.5); font-size: 24px; cursor: pointer; padding: 0; line-height: 1; transition: color 0.2s; }
    .close-btn:hover { color: #fff; }
    .modal-body { padding: 24px; overflow-y: auto; flex: 1; }
    .state-msg { text-align: center; color: rgba(255,255,255,0.5); font-size: 14px; padding: 40px 0; }
    
    .timeline { position: relative; padding-left: 20px; }
    .timeline::before { content: ''; position: absolute; left: 0; top: 8px; bottom: 0; width: 2px; background: rgba(255,255,255,0.1); }
    .timeline-item { position: relative; padding-bottom: 24px; }
    .timeline-item:last-child { padding-bottom: 0; }
    .timeline-item:last-child::before { display: none; }
    
    .timeline-marker { position: absolute; left: -25px; top: 4px; width: 12px; height: 12px; border-radius: 50%; background: #818cf8; border: 3px solid #11111a; box-sizing: content-box; }
    .timeline-content { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 16px; transition: transform 0.2s, background 0.2s; }
    .timeline-content:hover { background: rgba(255,255,255,0.05); transform: translateX(2px); }
    .timeline-header { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; margin-bottom: 10px; }
    .actor-name { color: #fff; font-weight: 600; font-size: 14px; }
    .actor-id { color: rgba(255,255,255,0.4); font-size: 12px; }
    .timestamp { margin-left: auto; color: rgba(255,255,255,0.35); font-size: 11px; }
    
    .action-badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; background: rgba(255,255,255,0.1); color: #fff; margin-bottom: 12px; }
    .action-badge.submitted { background: rgba(59,130,246,0.15); color: #60a5fa; }
    
    .action-badge.approved_l1, 
    .action-badge.approved_hr, 
    .action-badge.approved_it, 
    .action-badge.approved { background: rgba(52,211,153,0.15); color: #34d399; }
    
    .action-badge.rejected { background: rgba(248,113,113,0.15); color: #f87171; }
    
    .comments { color: rgba(255,255,255,0.7); font-size: 13px; line-height: 1.5; padding-top: 12px; border-top: 1px dashed rgba(255,255,255,0.1); }
  `]
})
export class RequestHistoryComponent implements OnInit {
  @Input() requestId!: number;
  @Output() close = new EventEmitter<void>();

  history = signal<AuditLog[]>([]);
  loading = signal<boolean>(true);

  constructor(private exitReqSvc: ExitRequestService) {}

  ngOnInit() {
    this.exitReqSvc.getAuditHistory(this.requestId).subscribe({
      next: (data: AuditLog[]) => {
        // Backend returns in vertical order, but if not we could sort by timestamp here.
        this.history.set(data || []);
        this.loading.set(false);
      },
      error: () => {
        this.history.set([]);
        this.loading.set(false);
      }
    });
  }
}
