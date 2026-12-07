import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateMasterDetailRequest,
  LookupResponse,
  MasterDetailItem,
  MasterItem,
  SaveMasterRequest,
  UpdateMasterDetailRequest,
} from '../models/lookup.models';

@Injectable({
  providedIn: 'root',
})
export class LookupService {
  private readonly http = inject(HttpClient);
  private readonly apiBase = 'http://localhost:5010/api';

  getMasters(search?: string, activeOnly?: boolean): Observable<MasterItem[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    if (activeOnly) {
      params = params.set('activeOnly', 'true');
    }
    return this.http.get<MasterItem[]>(`${this.apiBase}/masters`, { params });
  }

  createMaster(payload: SaveMasterRequest): Observable<MasterItem> {
    return this.http.post<MasterItem>(`${this.apiBase}/masters`, payload);
  }

  updateMaster(id: number, payload: SaveMasterRequest): Observable<MasterItem> {
    return this.http.put<MasterItem>(`${this.apiBase}/masters/${id}`, payload);
  }

  deleteMaster(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/masters/${id}`);
  }

  getMasterDetails(
    masterId: number,
    search?: string,
    activeOnly?: boolean
  ): Observable<MasterDetailItem[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    if (activeOnly) {
      params = params.set('activeOnly', 'true');
    }
    return this.http.get<MasterDetailItem[]>(`${this.apiBase}/masters/${masterId}/details`, {
      params,
    });
  }

  createDetail(payload: CreateMasterDetailRequest): Observable<MasterDetailItem> {
    return this.http.post<MasterDetailItem>(`${this.apiBase}/master-details`, payload);
  }

  updateDetail(id: number, payload: UpdateMasterDetailRequest): Observable<MasterDetailItem> {
    return this.http.put<MasterDetailItem>(`${this.apiBase}/master-details/${id}`, payload);
  }

  deleteDetail(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBase}/master-details/${id}`);
  }

  getLookupByCode(masterCode: string): Observable<LookupResponse> {
    return this.http.get<LookupResponse>(
      `${this.apiBase}/lookup/${encodeURIComponent(masterCode)}`
    );
  }
}
