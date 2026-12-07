export interface MasterItem {
  id: number;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface SaveMasterRequest {
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface MasterDetailItem {
  id: number;
  masterId: number;
  key: string;
  value: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateMasterDetailRequest {
  masterId: number;
  key: string;
  value: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface UpdateMasterDetailRequest {
  key: string;
  value: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface LookupPair {
  key: string;
  value: string;
}

export interface LookupResponse {
  masterCode: string;
  masterName: string;
  items: LookupPair[];
}
