import React, { useState } from 'react';
import { User, AttendanceRecord, AttendanceStatus, LeaveType, SalaryAdjustment } from '../types';
import { generateAdminReport } from '../services/geminiService';
import { calculateSalaryStats } from '../utils/salary';

interface AdminDashboardProps {
  user: User;
  records: AttendanceRecord[];
  adjustments: SalaryAdjustment[];
  onLogout: () => void;
  onUpdateRecord: (id: string, updates: Partial<AttendanceRecord>) => void;
  onDeleteRecord: (id: string) => void;
  onAddAdjustment: (adjustment: SalaryAdjustment) => void;
  onDeleteAdjustment: (id: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, records, adjustments, onLogout, onUpdateRecord, onDeleteRecord, onAddAdjustment, onDeleteAdjustment }) => {
  const [activeTab, setActiveTab] = useState<'attendance' | 'salary'>('attendance');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  
  // Edit Modal State
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);

  // Adjustment Modal State
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [adjustmentTargetUser, setAdjustmentTargetUser] = useState<{id: string, name: string} | null>(null);
  const [adjustmentAmount, setAdjustmentAmount] = useState<number | ''>('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentType, setAdjustmentType] = useState<'RELIEF' | 'FINE'>('RELIEF');

  // Stats calculation
  const totalPresent = records.filter(r => r.status === AttendanceStatus.ON_TIME || r.status === AttendanceStatus.PRESENT).length;
  const totalLate = records.filter(r => r.status === AttendanceStatus.LATE).length;
  const activeStaff = new Set(records.map(r => r.userId)).size;

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    const report = await generateAdminReport(records);
    setAiReport(report);
    setIsGenerating(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record? This cannot be undone.')) {
      onDeleteRecord(id);
    }
  };

  const openEditModal = (record: AttendanceRecord) => {
    setEditingRecord({ ...record });
  };

  const closeEditModal = () => {
    setEditingRecord(null);
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRecord) {
      onUpdateRecord(editingRecord.id, editingRecord);
      closeEditModal();
    }
  };

  // --- Adjustment Functions ---
  const openAdjustmentModal = (userId: string, userName: string) => {
    setAdjustmentTargetUser({ id: userId, name: userName });
    setIsAdjustmentModalOpen(true);
    setAdjustmentAmount('');
    setAdjustmentReason('');
    setAdjustmentType('RELIEF');
  };

  const closeAdjustmentModal = () => {
    setIsAdjustmentModalOpen(false);
    setAdjustmentTargetUser(null);
  };

  const handleSaveAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustmentTargetUser || !adjustmentAmount || !adjustmentReason.trim()) return;

    const finalAmount = adjustmentType === 'RELIEF' 
      ? Math.abs(Number(adjustmentAmount)) 
      : -Math.abs(Number(adjustmentAmount));

    const newAdjustment: SalaryAdjustment = {
      id: Math.random().toString(36).substr(2, 9),
      userId: adjustmentTargetUser.id,
      amount: finalAmount,
      reason: adjustmentReason,
      date: new Date().toISOString().split('T')[0]
    };

    onAddAdjustment(newAdjustment);
    closeAdjustmentModal();
  };

  // Group records by user for Salary Report
  const uniqueUserIds = Array.from(new Set(records.map(r => r.userId)));
  const userSalaryReports = uniqueUserIds.map(userId => {
    const userRecords = records.filter(r => r.userId === userId);
    const userAdjustments = adjustments.filter(a => a.userId === userId);
    // Assuming the name is consistent across records, or take from first record
    const name = userRecords[0]?.userName || 'Unknown';
    const stats = calculateSalaryStats(userRecords, userAdjustments);
    return { userId, name, stats, userAdjustments };
  });

  return (
    <div className="min-h-screen bg-[#050b14] text-white font-sans selection:bg-yellow-500/30 flex flex-col">
       <div className="py-2 text-center text-[10px] text-gray-500 bg-[#02050a]">Constellation Attendance System</div>
      
       {/* Main Header */}
       <div className="border-b border-white/10 bg-[#0a0f1c]">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <h1 className="text-3xl font-bold tracking-[0.2em] text-white uppercase shadow-white drop-shadow-lg">
            Constellation
          </h1>
          <div className="flex items-center justify-center gap-2 mt-1">
             <div className="h-[1px] w-8 bg-yellow-600"></div>
             <p className="text-xs text-blue-400 font-medium tracking-[0.3em] uppercase">School System</p>
             <div className="h-[1px] w-8 bg-yellow-600"></div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-8 flex-grow w-full">
        {/* User Bar */}
        <div className="w-full bg-[#0f1420] border border-yellow-500 rounded-lg p-3 flex flex-col md:flex-row justify-between items-center shadow-[0_0_15px_rgba(251,191,36,0.1)]">
           <div className="flex items-center gap-4 w-full md:w-auto px-2">
              <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-lg font-bold text-white border border-gray-500">
                {user.name.charAt(0)}
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Currently Logged In</p>
                <h2 className="text-lg font-bold text-white tracking-wide">{user.name}</h2>
              </div>
           </div>
           <div className="flex items-center gap-3 mt-3 md:mt-0 w-full md:w-auto justify-end px-2">
             <span className="px-4 py-1.5 rounded-full bg-[#1e2532] text-xs font-bold text-gray-300 border border-gray-600 uppercase tracking-wider">
               Admin
             </span>
             <button 
               onClick={onLogout}
               className="px-6 py-1.5 rounded-lg border border-red-900/50 text-red-500 text-xs font-bold hover:bg-red-900/20 transition-colors uppercase tracking-widest">
               Log Out
             </button>
           </div>
        </div>

        {/* Stats Cards - Only show on Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fadeIn">
            {/* Present */}
            <div className="bg-[#0f1420] border border-yellow-500/50 rounded-lg p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Present</p>
                <h3 className="text-4xl font-bold text-white">{totalPresent}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center text-green-500">
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              </div>
            </div>

            {/* Late */}
            <div className="bg-[#0f1420] border border-red-500/50 rounded-lg p-6 flex items-center justify-between">
               <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Late</p>
                <h3 className="text-4xl font-bold text-white">{totalLate}</h3>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500">
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
            </div>

            {/* Active Staff */}
            <div className="bg-[#0f1420] border border-blue-500/50 rounded-lg p-6 flex items-center justify-between">
               <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Active Staff</p>
                <h3 className="text-4xl font-bold text-white">{activeStaff}</h3>
              </div>
               <div className="w-10 h-10 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500">
                 <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
            </div>

            {/* AI Report Button */}
            <button 
              onClick={handleGenerateReport}
              disabled={isGenerating}
              className="group relative bg-[#0f1420] border border-yellow-500/30 rounded-lg p-0 overflow-hidden hover:border-yellow-500 transition-colors">
               <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-50 group-hover:opacity-100 transition"></div>
               <div className="relative h-full flex flex-col items-center justify-center p-4 text-center">
                  <svg className={`w-8 h-8 text-yellow-500 mb-2 ${isGenerating ? 'animate-pulse' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span className="text-sm font-bold text-white uppercase tracking-wider">
                    {isGenerating ? 'Analyzing...' : 'Generate AI Report'}
                  </span>
               </div>
            </button>
          </div>
        )}

        {/* AI Report Result Area */}
        {activeTab === 'attendance' && aiReport && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 animate-fadeIn">
            <h4 className="text-yellow-500 font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              AI Insights
            </h4>
            <p className="text-sm text-gray-300 italic">"{aiReport}"</p>
          </div>
        )}

        {/* Tab Buttons */}
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('attendance')}
            className={`px-6 py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'attendance'
                ? 'bg-yellow-500 text-black shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                : 'bg-transparent border border-white/20 text-gray-400 hover:text-white hover:border-white/40'
            }`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Attendance Logs
          </button>
           <button 
            onClick={() => setActiveTab('salary')}
            className={`px-6 py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all ${
              activeTab === 'salary'
                ? 'bg-green-500 text-black shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                : 'bg-transparent border border-white/20 text-gray-400 hover:text-white hover:border-white/40'
            }`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Salary & Reports
          </button>
        </div>

        {/* --- ATTENDANCE TAB CONTENT --- */}
        {activeTab === 'attendance' && (
          <div className="bg-[#0f1420] border border-white/10 rounded-lg overflow-hidden animate-fadeIn">
            <div className="px-6 py-4 bg-[#151b2b] border-b border-white/10 flex justify-between items-center">
               <h3 className="text-gray-200 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                 <svg className="w-4 h-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                 Attendance Records
               </h3>
               <span className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">Live Database</span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0f1420] border-b border-white/5">
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">User</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Date</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">In</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Out</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Status</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Note</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {records.map((record) => (
                    <tr key={record.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-white block">{record.userName}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-gray-400">{record.date}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-green-500">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-red-400">
                          {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border rounded ${
                            record.status === AttendanceStatus.LATE 
                              ? 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10' 
                              : record.status === AttendanceStatus.ABSENT 
                              ? 'text-red-500 border-red-500/30 bg-red-500/10'
                              : record.status === AttendanceStatus.LEAVE
                              ? 'text-blue-400 border-blue-400/30 bg-blue-400/10'
                              : 'text-green-500 border-green-500/30 bg-green-500/10'
                          }`}>
                            {record.status}
                          </span>
                          {record.leaveType && (
                            <span className="text-[9px] px-1 rounded bg-gray-700 text-gray-300">
                               {record.leaveType === LeaveType.FULL_DAY ? 'Full' : 'Half'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-gray-400 italic block max-w-[150px] truncate" title={record.note}>
                          {record.note || '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                         <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEditModal(record)} className="p-1.5 rounded bg-blue-900/30 text-blue-400 hover:text-white hover:bg-blue-600 transition" title="Edit Record">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                            </button>
                            <button onClick={() => handleDelete(record.id)} className="p-1.5 rounded bg-red-900/30 text-red-400 hover:text-white hover:bg-red-600 transition" title="Delete Record">
                               <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                  {records.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-8 text-gray-500 text-xs italic">No records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- SALARY REPORT TAB CONTENT --- */}
        {activeTab === 'salary' && (
          <div className="bg-[#0f1420] border border-white/10 rounded-lg overflow-hidden animate-fadeIn">
            <div className="px-6 py-4 bg-[#151b2b] border-b border-white/10 flex justify-between items-center">
               <h3 className="text-gray-200 font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                 <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                 Employee Salary Statements
               </h3>
               <span className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">Base: 50,000 PKR</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0f1420] border-b border-white/5">
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Employee Name</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-center">Late Days</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-center">Sat/Mon Absents</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-right">Deduction (PKR)</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-green-500 tracking-wider text-right">Net Salary (PKR)</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">Breakdown</th>
                    <th className="px-6 py-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {userSalaryReports.map((report) => (
                    <tr key={report.userId} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-white">{report.name}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2 py-0.5 rounded ${report.stats.lateCount > 0 ? 'bg-yellow-500/10 text-yellow-500' : 'text-gray-500'}`}>
                          {report.stats.lateCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                         <span className={`px-2 py-0.5 rounded ${report.stats.weekendLeaveCount > 0 ? 'bg-red-500/10 text-red-500' : 'text-gray-500'}`}>
                          {report.stats.weekendLeaveCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-red-400 font-mono">
                         {report.stats.totalDeductionAmount > 0 ? `- ${Math.round(report.stats.totalDeductionAmount).toLocaleString()}` : '-'}
                      </td>
                      <td className="px-6 py-4 text-right text-green-400 font-bold font-mono text-lg">
                        {Math.round(report.stats.finalSalary).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[10px] text-gray-500 space-y-1">
                          {report.stats.lateDeductionDays > 0 && (
                            <div className="flex items-center gap-1 text-yellow-500/80">
                               <span className="w-1 h-1 rounded-full bg-yellow-500"></span>
                               {report.stats.lateDeductionDays} Day(s) for Lates
                            </div>
                          )}
                          {report.stats.weekendLeaveDeductionDays > 0 && (
                            <div className="flex items-center gap-1 text-red-400/80">
                               <span className="w-1 h-1 rounded-full bg-red-400"></span>
                               {report.stats.weekendLeaveDeductionDays} Day(s) for Weekend Leaves
                            </div>
                          )}
                          {/* Display Adjustments Summary */}
                          {report.userAdjustments.length > 0 && (
                             <div className="mt-1 pt-1 border-t border-white/5">
                                {report.userAdjustments.map(adj => (
                                  <div key={adj.id} className="flex justify-between items-center text-[9px] text-gray-400">
                                     <span>{adj.reason}</span>
                                     <span className={adj.amount >= 0 ? 'text-green-500' : 'text-red-500'}>
                                        {adj.amount >= 0 ? '+' : ''}{adj.amount}
                                     </span>
                                     <button onClick={() => onDeleteAdjustment(adj.id)} className="text-red-600 hover:text-red-400 ml-2">x</button>
                                  </div>
                                ))}
                             </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                         <button 
                            onClick={() => openAdjustmentModal(report.userId, report.name)}
                            className="bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white px-3 py-1 rounded text-[10px] font-bold uppercase transition">
                            Adjust
                         </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
      </div>
      
      {/* Footer */}
      <div className="bg-[#02050a] border-t border-white/5 py-4 text-center">
         <p className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">Founder: Ali Khan</p>
      </div>

      {/* Edit Modal (Attendance) */}
      {editingRecord && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-[#0f1420] border border-blue-500/50 rounded-lg p-6 w-full max-w-lg shadow-[0_0_50px_rgba(59,130,246,0.2)]">
            <h3 className="text-xl font-bold text-blue-400 mb-6 uppercase tracking-wider flex items-center gap-2">
               <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
               Edit Attendance Record
            </h3>
            
            <form onSubmit={saveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                   <select 
                      value={editingRecord.status}
                      onChange={e => setEditingRecord({...editingRecord, status: e.target.value as AttendanceStatus})}
                      className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"
                   >
                     {Object.values(AttendanceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                </div>
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date (YYYY-MM-DD)</label>
                   <input 
                      type="date"
                      value={editingRecord.date}
                      onChange={e => setEditingRecord({...editingRecord, date: e.target.value})}
                      className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"
                   />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check In Time</label>
                   <input 
                      type="datetime-local"
                      value={editingRecord.checkIn ? editingRecord.checkIn.slice(0, 16) : ''}
                      onChange={e => setEditingRecord({...editingRecord, checkIn: e.target.value})}
                      className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"
                   />
                </div>
                 <div>
                   <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check Out Time</label>
                   <input 
                      type="datetime-local"
                      value={editingRecord.checkOut ? editingRecord.checkOut.slice(0, 16) : ''}
                      onChange={e => setEditingRecord({...editingRecord, checkOut: e.target.value})}
                      className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none"
                   />
                </div>
              </div>

              <div>
                 <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Note / Reason</label>
                 <textarea 
                    value={editingRecord.note || ''}
                    onChange={e => setEditingRecord({...editingRecord, note: e.target.value})}
                    className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-2 text-white text-sm focus:border-blue-500 outline-none h-20 resize-none"
                 />
              </div>

              <div className="flex gap-3 justify-end pt-4 border-t border-white/10">
                <button 
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded text-gray-400 hover:text-white text-xs font-bold uppercase transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 rounded bg-blue-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-blue-500 shadow-lg shadow-blue-900/50 transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salary Adjustment Modal */}
      {isAdjustmentModalOpen && adjustmentTargetUser && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-[#0f1420] border border-green-500/50 rounded-lg p-6 w-full max-w-md shadow-[0_0_50px_rgba(34,197,94,0.2)]">
               <h3 className="text-xl font-bold text-green-400 mb-1 uppercase tracking-wider">Adjust Salary</h3>
               <p className="text-gray-500 text-xs mb-6 uppercase tracking-widest">Target: {adjustmentTargetUser.name}</p>

               <form onSubmit={handleSaveAdjustment} className="space-y-4">
                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Adjustment Type</label>
                     <div className="grid grid-cols-2 gap-3">
                        <button 
                           type="button"
                           onClick={() => setAdjustmentType('RELIEF')}
                           className={`py-2 rounded border text-xs font-bold uppercase ${adjustmentType === 'RELIEF' ? 'bg-green-600 text-white border-green-600' : 'bg-transparent text-gray-400 border-gray-600'}`}
                        >
                           Relief / Bonus (+)
                        </button>
                        <button 
                           type="button"
                           onClick={() => setAdjustmentType('FINE')}
                           className={`py-2 rounded border text-xs font-bold uppercase ${adjustmentType === 'FINE' ? 'bg-red-600 text-white border-red-600' : 'bg-transparent text-gray-400 border-gray-600'}`}
                        >
                           Fine / Deduction (-)
                        </button>
                     </div>
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Amount (PKR)</label>
                     <input 
                        type="number"
                        min="0"
                        value={adjustmentAmount}
                        onChange={(e) => setAdjustmentAmount(Number(e.target.value))}
                        placeholder="e.g. 5000"
                        className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-3 text-white focus:border-green-500 outline-none"
                        required
                     />
                  </div>

                  <div>
                     <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Reason / Description</label>
                     <input 
                        type="text"
                        value={adjustmentReason}
                        onChange={(e) => setAdjustmentReason(e.target.value)}
                        placeholder="e.g. Relief for Medical Leave"
                        className="w-full bg-[#151b2b] border border-white/20 rounded px-3 py-3 text-white focus:border-green-500 outline-none"
                        required
                     />
                  </div>

                  <div className="flex gap-3 justify-end pt-4">
                     <button 
                        type="button"
                        onClick={closeAdjustmentModal}
                        className="px-4 py-2 rounded text-gray-400 hover:text-white text-xs font-bold uppercase transition-colors"
                     >
                        Cancel
                     </button>
                     <button 
                        type="submit"
                        className="px-6 py-2 rounded bg-green-600 text-white font-bold text-xs uppercase tracking-wider hover:bg-green-500 shadow-lg shadow-green-900/50 transition-all"
                     >
                        Apply Adjustment
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}

    </div>
  );
};

export default AdminDashboard;