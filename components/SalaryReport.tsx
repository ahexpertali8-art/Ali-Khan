import React from 'react';
import { AttendanceRecord, SalaryAdjustment } from '../types';
import { calculateSalaryStats } from '../utils/salary';

interface SalaryReportProps {
  userHistory: AttendanceRecord[];
  adjustments?: SalaryAdjustment[];
}

const SalaryReport: React.FC<SalaryReportProps> = ({ userHistory, adjustments = [] }) => {
  const stats = calculateSalaryStats(userHistory, adjustments);

  return (
    <div className="w-full max-w-4xl mx-auto mt-6 bg-[#0f1420] border border-white/10 rounded-lg overflow-hidden animate-fadeIn shadow-2xl">
      <div className="px-6 py-4 border-b border-white/10 bg-[#151b2b] flex justify-between items-center">
        <h3 className="text-gray-200 font-bold text-sm tracking-wider uppercase flex items-center gap-2">
          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Salary Statement
        </h3>
        <span className="text-xs text-gray-500 font-mono">PKR Currency</span>
      </div>
      
      <div className="p-6 md:p-8 space-y-6">
        
        {/* Base Salary Card */}
        <div className="flex justify-between items-end border-b border-white/5 pb-4">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Base Salary</p>
            <h2 className="text-3xl font-bold text-white">Rs. {stats.baseSalary.toLocaleString()}</h2>
          </div>
          <div className="text-right">
             <p className="text-[10px] text-gray-600 font-mono">Month Cycle</p>
             <p className="text-sm font-mono text-gray-400">30 Days</p>
          </div>
        </div>

        {/* Deductions Section */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-2">Deductions</h4>
          
          {/* Late Policy */}
          <div className="bg-red-500/5 border border-red-500/10 rounded p-4 flex justify-between items-center">
             <div>
                <p className="text-sm font-bold text-gray-300">Late Arrivals</p>
                <p className="text-xs text-gray-500 mt-1">Policy: 4 Late days = 1 Day salary deduction</p>
                <div className="mt-2 flex gap-2">
                   <span className="text-[10px] bg-gray-800 px-2 py-0.5 rounded text-gray-400">Current Lates: <span className="text-white font-bold">{stats.lateCount}</span></span>
                   <span className="text-[10px] bg-red-900/30 px-2 py-0.5 rounded text-red-300">Days Deducted: <span className="font-bold">{stats.lateDeductionDays}</span></span>
                </div>
             </div>
             <div className="text-right">
                <span className="text-red-500 font-mono font-bold">- Rs. {Math.round(stats.lateDeductionAmount).toLocaleString()}</span>
             </div>
          </div>

          {/* Weekend Leave Policy */}
          <div className="bg-red-500/5 border border-red-500/10 rounded p-4 flex justify-between items-center">
             <div>
                <p className="text-sm font-bold text-gray-300">Critical Leaves (Sat/Mon)</p>
                <p className="text-xs text-gray-500 mt-1">Policy: Leave on Sat/Mon = 2 Days deduction (Sunday included)</p>
                {stats.weekendLeaveDates.length > 0 && (
                  <div className="mt-2 text-[10px] text-red-400">
                    Dates: {stats.weekendLeaveDates.join(', ')}
                  </div>
                )}
             </div>
             <div className="text-right">
                <span className="text-red-500 font-mono font-bold">- Rs. {Math.round(stats.weekendLeaveDeductionAmount).toLocaleString()}</span>
             </div>
          </div>
        </div>

        {/* Manual Adjustments / Relief */}
        {adjustments.length > 0 && (
          <div className="space-y-4 pt-4 border-t border-white/5">
             <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Adjustments & Relief</h4>
             <div className="bg-blue-500/5 border border-blue-500/10 rounded p-4">
                {adjustments.map(adj => (
                  <div key={adj.id} className="flex justify-between items-center mb-2 last:mb-0">
                    <div>
                      <p className="text-sm font-bold text-gray-300">{adj.reason}</p>
                      <p className="text-[10px] text-gray-500">{adj.date}</p>
                    </div>
                    <div className={`font-mono font-bold ${adj.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                       {adj.amount >= 0 ? '+ ' : '- '} Rs. {Math.abs(adj.amount).toLocaleString()}
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* Total Net Pay */}
        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
           <div>
              <p className="text-xs font-bold text-green-500 uppercase tracking-widest mb-1">Estimated Net Pay</p>
              <p className="text-[10px] text-gray-600">Calculated based on current history</p>
           </div>
           <div className="text-right">
              <h2 className="text-4xl font-black text-white tracking-tight">
                Rs. {Math.round(stats.finalSalary).toLocaleString()}
              </h2>
           </div>
        </div>

      </div>
    </div>
  );
};

export default SalaryReport;