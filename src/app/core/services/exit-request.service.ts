import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ExitRequest, AuditLog } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExitRequestService {
  private base = `${environment.apiUrl}/exit`;

  constructor(private http: HttpClient) {}

  private extractArray = (res: any) => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    return res.data || res.content || Object.values(res).find(v => Array.isArray(v)) || [];
  };

  applyForExit(data: { dateOfLeaving: string; reason: string }): Observable<ExitRequest> {
    return this.http.post<any>(`${this.base}/apply`, data).pipe(map(res => res.data || res));
  }

  getMyRequests(): Observable<ExitRequest[]> {
    return this.http.get<any>(`${this.base}/my-request`).pipe(map(this.extractArray));
  }

  // L1 Manager
  getL1Requests(): Observable<ExitRequest[]> {
    return this.http.get<any>(`${this.base}/l1/requests`).pipe(map(this.extractArray));
  }

  l1Approve(id: number): Observable<ExitRequest> {
    return this.http.post<any>(`${this.base}/l1/approve/${id}`, {}).pipe(map(res => res.data || res));
  }

  l1Reject(id: number, comments: string): Observable<ExitRequest> {
    return this.http.post<any>(`${this.base}/l1/reject/${id}`, { comments }).pipe(map(res => res.data || res));
  }

  // HR Manager
  getHrRequests(): Observable<ExitRequest[]> {
    return this.http.get<any>(`${this.base}/hr/requests`).pipe(map(this.extractArray));
  }

  hrApprove(id: number): Observable<ExitRequest> {
    return this.http.post<any>(`${this.base}/hr/approve/${id}`, {}).pipe(map(res => res.data || res));
  }

  hrReject(id: number, comments: string): Observable<ExitRequest> {
    return this.http.post<any>(`${this.base}/hr/reject/${id}`, { comments }).pipe(map(res => res.data || res));
  }

  getAuditHistory(id: number): Observable<AuditLog[]> {
    return this.http.get<any>(`${this.base}/${id}/audit-history`).pipe(map(this.extractArray));
  }
}
