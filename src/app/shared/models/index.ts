// src/app/shared/models/index.ts

export type Role = 'EMPLOYEE' | 'L1_MANAGER' | 'HR' | 'IT_OFFICE';

export type ExitStatus =
  | 'PENDING_L1'
  | 'PENDING_HR'
  | 'PENDING_IT_CLEARANCE'
  | 'SUCCESS'
  | 'REJECTED';

export type ChecklistStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Employee {
  empId: number;
  name: string;
  email: string;
  role: Role;
  l1ManagerId?: number;
  hrManagerId?: number;
}

export interface ExitRequest {
  requestId: number;
  empId: number;
  empName?: string;
  dateOfLeaving: string;
  reason: string;
  status: ExitStatus;
  rejectionReason?: string;
  createdAt: string;
  lastUpdated: string;
}

export interface ItChecklist {
  checklistId: number;
  requestId: number;
  empName?: string;
  idCardReceived: boolean;
  accessCardReceived: boolean;
  laptopReceived: boolean;
  documentPath?: string;
  status: ChecklistStatus;
  iteration: number;
}

export interface AuditLog {
  auditId?: number;
  requestId?: number;
  actorId?: number;
  actorName: string;
  action: string;
  comments?: string;
  timestamp: string;
}

export interface AuthResponse {
  token: string;
  employee: Employee;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
  l1ManagerId?: number;
  hrManagerId?: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
