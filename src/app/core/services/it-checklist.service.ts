import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ItChecklist } from '../../shared/models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ItChecklistService {
  private base = `${environment.apiUrl}/checklist`;

  constructor(private http: HttpClient) {}

  private extractArray = (res: any) => {
    if (!res) return [];
    if (Array.isArray(res)) return res;
    return res.data || res.content || Object.values(res).find(v => Array.isArray(v)) || [];
  };

  uploadDocs(requestId: number, file: File): Observable<ItChecklist> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.base}/upload-docs/${requestId}`, formData).pipe(map(res => res.data || res));
  }

  getPendingChecklists(): Observable<ItChecklist[]> {
    return this.http.get<any>(`${this.base}/pending/it`).pipe(map(this.extractArray));
  }

  approveChecklist(checklistId: number): Observable<ItChecklist> {
    return this.http.post<any>(`${this.base}/it/approve/${checklistId}`, {}).pipe(map(res => res.data || res));
  }

  rejectChecklist(checklistId: number): Observable<ItChecklist> {
    return this.http.post<any>(`${this.base}/it/reject/${checklistId}`, {}).pipe(map(res => res.data || res));
  }
}
