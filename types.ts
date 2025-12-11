export enum Role {
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  avatar?: string;
}

export enum AttendanceStatus {
  LATE = 'LATE',
  ON_TIME = 'ON_TIME',
  ABSENT = 'ABSENT',
  PRESENT = 'PRESENT',
  LEAVE = 'LEAVE'
}

export enum LeaveType {
  FULL_DAY = 'FULL_DAY',
  HALF_DAY = 'HALF_DAY'
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD
  checkIn?: string; // ISO string
  checkOut?: string; // ISO string
  status: AttendanceStatus;
  note?: string;
  leaveType?: LeaveType;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  date: string;
  reason: string;
  type: LeaveType;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface SalaryAdjustment {
  id: string;
  userId: string;
  amount: number; // Positive for Relief/Bonus, Negative for Fine/Deduction
  reason: string;
  date: string;
}