// src/app/features/exit-request/my-exit.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ExitRequestService } from '../../core/services/exit-request.service';
import { ItChecklistService } from '../../core/services/it-checklist.service';
import { ExitRequest, ItChecklist } from '../../shared/models';

@Component({
  selector: 'app-my-exit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SidebarComponent, StatusBadgeComponent],
  template: `
    <div class="layout">
      <app-sidebar />
      <main class="main">
        <div class="page-header">
          <div>
            <h1>My Exit Request</h1>
            <p>Submit and track your offboarding request</p>
          </div>
        </div>

        <!-- Submit form -->
        @if (!hasActiveRequest()) {
          <div class="card form-card">
            <div class="card-header">
              <h2>Submit Exit Request</h2>
              <p>Fill in the details below to initiate your exit process</p>
            </div>
            <form [formGroup]="form" (ngSubmit)="onSubmit()">
              <div class="form-grid">
                <div class="field-group">
                  <label>Date of Leaving</label>
                  <input type="date" formControlName="dateOfLeaving" [min]="minDate">
                  @if (form.get('dateOfLeaving')?.invalid && form.get('dateOfLeaving')?.touched) {
                    <span class="field-error">Please select a date</span>
                  }
                </div>
                <div class="field-group" style="grid-column: 1 / -1;">
                  <label>Reason for Leaving</label>
                  <textarea formControlName="reason" rows="4" placeholder="Please provide a detailed reason for your exit..."></textarea>
                  @if (form.get('reason')?.invalid && form.get('reason')?.touched) {
                    <span class="field-error">Reason is required (min 20 characters)</span>
                  }
                </div>
              </div>

              @if (submitError()) {
                <div class="alert-error">{{ submitError() }}</div>
              }

              <div class="form-actions">
                <button type="submit" class="btn-primary" [disabled]="submitting()">
                  @if (submitting()) { <span class="spinner"></span> Submitting... }
                  @else { Submit Exit Request }
                </button>
              </div>
            </form>
          </div>
        }

        <!-- Existing requests -->
        @if (requests().length > 0) {
          <div class="section">
            <div class="section-header"><h2>My Requests</h2></div>
            <div class="requests-list">
              @for (req of requests(); track req.requestId) {
                <div class="request-card" [class.expanded]="expandedId() === req.requestId">
                  <div class="request-header" (click)="toggleExpand(req.requestId)">
                    <div class="request-meta">
                      <span class="req-id">#{{ req.requestId }}</span>
                      <app-status-badge [status]="req.status" />
                    </div>
                    <div class="request-info">
                      <span>Leaving: <strong>{{ req.dateOfLeaving | date:'mediumDate' }}</strong></span>
                      <span class="dot">·</span>
                      <span class="muted">Submitted {{ req.createdAt | date:'shortDate' }}</span>
                    </div>
                    <svg class="chevron" [class.rotated]="expandedId() === req.requestId" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5"/></svg>
                  </div>

                  @if (expandedId() === req.requestId) {
                    <div class="request-details">
                      <div class="detail-row">
                        <span class="detail-label">Reason</span>
                        <span class="detail-value">{{ req.reason }}</span>
                      </div>
                      @if (req.rejectionReason) {
                        <div class="detail-row">
                          <span class="detail-label">Rejection Reason</span>
                          <span class="detail-value rejection">{{ req.rejectionReason }}</span>
                        </div>
                      }

                      <!-- IT Clearance upload -->
                      @if (req.status === 'PENDING_IT_CLEARANCE') {
                        <div class="it-clearance-section">
                          <h3>IT Clearance Required</h3>
                          <p>Please upload your clearance documents to proceed.</p>
                          <div class="upload-area" (click)="fileInput.click()" (dragover)="$event.preventDefault()" (drop)="onDrop($event, req.requestId)">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
                            <span>{{ selectedFile()?.name || 'Click or drag to upload document' }}</span>
                            <span class="upload-hint">PDF, PNG, JPG up to 10MB</span>
                            <input #fileInput type="file" accept=".pdf,.png,.jpg,.jpeg" (change)="onFileSelect($event)" style="display:none">
                          </div>
                          @if (selectedFile()) {
                            <button class="btn-primary btn-sm" (click)="uploadDoc(req.requestId)" [disabled]="uploading()">
                              @if (uploading()) { <span class="spinner"></span> Uploading... }
                              @else { Upload Document }
                            </button>
                          }
                          @if (uploadSuccess()) {
                            <div class="alert-success">Document uploaded successfully!</div>
                          }
                          @if (uploadError()) {
                            <div class="field-error" style="margin-top:8px">{{ uploadError() }}</div>
                          }
                        </div>
                      }

                      <!-- Timeline -->
                      <div class="timeline">
                        <div class="timeline-step" [class.done]="true">
                          <div class="step-dot green"></div>
                          <span>Submitted</span>
                        </div>
                        <div class="timeline-step" [class.done]="!['PENDING_L1'].includes(req.status)">
                          <div class="step-dot" [class.green]="!['PENDING_L1'].includes(req.status)" [class.amber]="req.status === 'PENDING_L1'"></div>
                          <span>L1 Approval</span>
                        </div>
                        <div class="timeline-step" [class.done]="['PENDING_IT_CLEARANCE','SUCCESS'].includes(req.status)">
                          <div class="step-dot" [class.green]="['PENDING_IT_CLEARANCE','SUCCESS'].includes(req.status)" [class.amber]="req.status === 'PENDING_HR'"></div>
                          <span>HR Approval</span>
                        </div>
                        <div class="timeline-step" [class.done]="req.status === 'SUCCESS'">
                          <div class="step-dot" [class.green]="req.status === 'SUCCESS'" [class.amber]="req.status === 'PENDING_IT_CLEARANCE'"></div>
                          <span>IT Clearance</span>
                        </div>
                      </div>
                    </div>
                  }
                </div>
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
    .main { margin-left: 240px; flex: 1; padding: 36px 40px; max-width: 900px; }
    .page-header { margin-bottom: 32px; }
    h1 { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 700; color: #fff; margin: 0 0 4px; }
    .page-header p { color: rgba(255,255,255,0.4); font-size: 14px; margin: 0; }
    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; margin-bottom: 28px; }
    .card-header { padding: 24px 28px 0; margin-bottom: 24px; }
    .card-header h2 { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 600; color: #fff; margin: 0 0 4px; }
    .card-header p { color: rgba(255,255,255,0.35); font-size: 13px; margin: 0; }
    form { padding: 0 28px 28px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 20px; }
    .field-group { display: flex; flex-direction: column; gap: 7px; }
    label { font-size: 12px; font-weight: 500; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.3px; }
    input[type=date], textarea {
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 11px 14px; color: #fff; font-size: 14px;
      font-family: 'DM Sans', sans-serif; outline: none; resize: vertical;
      transition: border-color 0.2s; width: 100%; box-sizing: border-box;
    }
    input[type=date]:focus, textarea:focus { border-color: #6366f1; }
    textarea::placeholder { color: rgba(255,255,255,0.2); }
    .field-error { font-size: 12px; color: #f87171; }
    .alert-error { background: rgba(248,113,113,0.1); border: 1px solid rgba(248,113,113,0.2); border-radius: 10px; padding: 12px 14px; color: #fca5a5; font-size: 13px; margin-bottom: 16px; }
    .alert-success { background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.2); border-radius: 10px; padding: 12px 14px; color: #6ee7b7; font-size: 13px; margin-top: 12px; }
    .form-actions { display: flex; justify-content: flex-end; }
    .btn-primary {
      background: linear-gradient(135deg, #6366f1, #8b5cf6); border: none; border-radius: 10px;
      padding: 12px 24px; color: #fff; font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif;
      cursor: pointer; transition: opacity 0.2s; display: inline-flex; align-items: center; gap: 8px;
    }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-sm { padding: 9px 18px; font-size: 13px; margin-top: 12px; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .section { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden; }
    .section-header { padding: 20px 24px; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .section-header h2 { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 600; color: #fff; margin: 0; }
    .requests-list { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
    .request-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; overflow: hidden; transition: border-color 0.2s; }
    .request-card:hover { border-color: rgba(255,255,255,0.12); }
    .request-header { display: flex; align-items: center; gap: 16px; padding: 16px 20px; cursor: pointer; }
    .request-meta { display: flex; align-items: center; gap: 10px; min-width: 180px; }
    .req-id { font-size: 13px; font-weight: 600; color: #818cf8; }
    .request-info { flex: 1; font-size: 13px; color: rgba(255,255,255,0.6); display: flex; align-items: center; gap: 8px; }
    .request-info strong { color: rgba(255,255,255,0.85); }
    .dot { color: rgba(255,255,255,0.2); }
    .muted { color: rgba(255,255,255,0.35); }
    .chevron { width: 16px; height: 16px; color: rgba(255,255,255,0.3); transition: transform 0.2s; }
    .chevron.rotated { transform: rotate(180deg); }
    .request-details { padding: 0 20px 20px; border-top: 1px solid rgba(255,255,255,0.05); margin-top: 0; padding-top: 16px; }
    .detail-row { display: flex; gap: 16px; margin-bottom: 12px; }
    .detail-label { font-size: 12px; color: rgba(255,255,255,0.35); text-transform: uppercase; letter-spacing: 0.3px; min-width: 130px; padding-top: 1px; }
    .detail-value { font-size: 14px; color: rgba(255,255,255,0.7); }
    .detail-value.rejection { color: #fca5a5; }
    .it-clearance-section { background: rgba(6,182,212,0.05); border: 1px solid rgba(6,182,212,0.15); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .it-clearance-section h3 { font-family: 'Syne', sans-serif; font-size: 14px; font-weight: 600; color: #22d3ee; margin: 0 0 6px; }
    .it-clearance-section > p { font-size: 13px; color: rgba(255,255,255,0.4); margin: 0 0 12px; }
    .upload-area {
      border: 2px dashed rgba(255,255,255,0.1); border-radius: 10px; padding: 24px;
      display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer;
      transition: border-color 0.2s; color: rgba(255,255,255,0.4); font-size: 13px;
    }
    .upload-area:hover { border-color: rgba(99,102,241,0.4); background: rgba(99,102,241,0.04); }
    .upload-area svg { width: 28px; height: 28px; color: rgba(255,255,255,0.2); }
    .upload-hint { font-size: 11px; color: rgba(255,255,255,0.2); }
    .timeline { display: flex; align-items: center; gap: 0; margin-top: 16px; }
    .timeline-step { display: flex; align-items: center; gap: 8px; flex: 1; }
    .timeline-step:not(:last-child)::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.1); margin: 0 8px; }
    .step-dot { width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,0.12); flex-shrink: 0; }
    .step-dot.green { background: #34d399; box-shadow: 0 0 8px rgba(52,211,153,0.4); }
    .step-dot.amber { background: #fbbf24; box-shadow: 0 0 8px rgba(251,191,36,0.4); }
    .timeline-step span { font-size: 11px; color: rgba(255,255,255,0.4); white-space: nowrap; }
  `]
})
export class MyExitComponent implements OnInit {
  form = this.fb.group({
    dateOfLeaving: ['', Validators.required],
    reason: ['', [Validators.required, Validators.minLength(20)]]
  });

  requests = signal<ExitRequest[]>([]);
  submitting = signal(false);
  submitError = signal('');
  expandedId = signal<number | null>(null);
  selectedFile = signal<File | null>(null);
  uploading = signal(false);
  uploadSuccess = signal(false);
  uploadError = signal('');

  minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  hasActiveRequest = () => this.requests().some(r => !['SUCCESS','REJECTED'].includes(r.status));

  constructor(private fb: FormBuilder, private exitSvc: ExitRequestService, private itSvc: ItChecklistService) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.exitSvc.getMyRequests().subscribe({ next: d => this.requests.set(d), error: () => {} });
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.submitError.set('');
    this.exitSvc.applyForExit(this.form.value as any).subscribe({
      next: () => { this.submitting.set(false); this.form.reset(); this.loadRequests(); },
      error: (err) => { this.submitting.set(false); this.submitError.set(err?.error?.message || 'Failed to submit request'); }
    });
  }

  toggleExpand(id: number): void {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.handleFile(file);
  }

  onDrop(event: DragEvent, reqId: number): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    this.handleFile(file);
  }

  private handleFile(file: File | undefined): void {
    this.uploadError.set('');
    if (!file) return;
    
    // Validate max file size (10MB) based on backend config
    if (file.size > 10 * 1024 * 1024) {
      this.uploadError.set('File size cannot exceed 10MB');
      this.selectedFile.set(null);
      return;
    }
    
    this.selectedFile.set(file);
  }

  uploadDoc(requestId: number): void {
    const file = this.selectedFile();
    if (!file) return;
    this.uploading.set(true);
    this.itSvc.uploadDocs(requestId, file).subscribe({
      next: () => { this.uploading.set(false); this.uploadSuccess.set(true); this.selectedFile.set(null); this.loadRequests(); },
      error: (err) => { this.uploading.set(false); }
    });
  }
}
