import { AttendanceRecord, AttendanceStatus, SalaryAdjustment } from '../types';

export const BASE_SALARY = 50000;
export const DAYS_IN_MONTH = 30;
export const PER_DAY_SALARY = BASE_SALARY / DAYS_IN_MONTH;

export interface SalaryStats {
  baseSalary: number;
  lateCount: number;
  lateDeductionDays: number;
  lateDeductionAmount: number;
  weekendLeaveCount: number;
  weekendLeaveDates: string[];
  weekendLeaveDeductionDays: number;
  weekendLeaveDeductionAmount: number;
  totalDeductionAmount: number;
  manualAdjustmentAmount: number;
  adjustments: SalaryAdjustment[];
  finalSalary: number;
}

export const calculateSalaryStats = (records: AttendanceRecord[], adjustments: SalaryAdjustment[] = []): SalaryStats => {
  // 1. Calculate Late Deductions
  const lateRecords = records.filter(r => r.status === AttendanceStatus.LATE);
  const lateCount = lateRecords.length;
  // 4 lates = 1 day deduction
  const lateDeductionDays = Math.floor(lateCount / 4);
  const lateDeductionAmount = lateDeductionDays * PER_DAY_SALARY;

  // 2. Calculate Weekend Leave Deductions (Sat/Mon)
  // Filter for ABSENT records
  const absentRecords = records.filter(r => r.status === AttendanceStatus.ABSENT);
  
  let weekendLeaveDeductionDays = 0;
  const weekendLeaveDates: string[] = [];

  absentRecords.forEach(record => {
    const date = new Date(record.date);
    const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

    if (dayOfWeek === 1 || dayOfWeek === 6) {
      // If Monday (1) or Saturday (6)
      weekendLeaveDeductionDays += 2; // Deduct 2 days (Day + Sunday)
      weekendLeaveDates.push(`${record.date} (${dayOfWeek === 1 ? 'Mon' : 'Sat'})`);
    }
  });

  const weekendLeaveDeductionAmount = weekendLeaveDeductionDays * PER_DAY_SALARY;
  const weekendLeaveCount = weekendLeaveDates.length;

  // 3. Manual Adjustments (Relief / Fines)
  const manualAdjustmentAmount = adjustments.reduce((sum, adj) => sum + adj.amount, 0);

  // Totals
  const totalDeductionAmount = lateDeductionAmount + weekendLeaveDeductionAmount;
  const finalSalary = BASE_SALARY - totalDeductionAmount + manualAdjustmentAmount;

  return {
    baseSalary: BASE_SALARY,
    lateCount,
    lateDeductionDays,
    lateDeductionAmount,
    weekendLeaveCount,
    weekendLeaveDates,
    weekendLeaveDeductionDays,
    weekendLeaveDeductionAmount,
    totalDeductionAmount,
    manualAdjustmentAmount,
    adjustments,
    finalSalary
  };
};