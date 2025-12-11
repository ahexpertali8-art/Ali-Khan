import React from 'react';
import { AttendanceRecord, AttendanceStatus, LeaveType } from '../types';

interface HistoryListProps {
  history: AttendanceRecord[];
}

const HistoryList: React.FC<HistoryListProps> = ({ history }) => {
  // Sort history by date descending (newest first)
  const sortedHistory = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group by Month Year
  const groupedHistory: { [key: string]: AttendanceRecord[] } = {};
  
  sortedHistory.forEach(record => {
    const date = new Date(record.date);
    const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    if (!groupedHistory[monthYear]) {
      groupedHistory[monthYear] = [];
    }
    groupedHistory[monthYear].push(record);
  });

  return (
    <div className="w-full max-w-4xl mx-auto mt-6 bg-[#0f1420] border border-white/10 rounded-lg overflow-hidden flex flex-col max-h-[600px] shadow-2xl">
      <div className="px-6 py-4 border-b border-white/10 bg-[#151b2b] sticky top-0 z-20 flex justify-between items-center shadow-md">
        <h3 className="text-gray-300 font-bold text-sm tracking-wider uppercase flex items-center gap-2">
          <svg className="w-4 h-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Attendance History
        </h3>
        <span className="text-xs text-gray-500 font-mono">All Records</span>
      </div>
      
      <div className="overflow-y-auto custom-scrollbar bg-[#0f1420]">
        {Object.keys(groupedHistory).length === 0 ? (
          <div className="p-8 text-center text-gray-500 italic">No records found.</div>
        ) : (
          Object.keys(groupedHistory).map((month) => (
            <div key={month} className="relative">
              {/* Sticky Month Header */}
              <div className="px-6 py-2 bg-[#1e2532] border-y border-white/5 text-xs font-bold text-blue-400 uppercase tracking-widest sticky top-0 z-10 opacity-95 backdrop-blur-sm">
                {month}
              </div>
              
              <div className="divide-y divide-white/5">
                {groupedHistory[month].map((record) => (
                  <div key={record.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-white/5 transition-colors gap-3 group">
                    <div className="flex flex-col flex-grow">
                      {/* Date with Weekday */}
                      <span className="text-gray-200 font-bold text-sm mb-1 font-mono">
                        {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'short' })}
                      </span>
                      
                      {/* Content Area: Either Times or Leave Reason */}
                      {record.status === AttendanceStatus.LEAVE ? (
                         // LEAVE RECORD DISPLAY
                         <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs font-mono">
                           <div className="flex items-center gap-2">
                             <span className="text-blue-400 font-bold uppercase tracking-wider">Leave:</span> 
                             {record.leaveType && (
                                <span className="text-[9px] px-1.5 py-0.5 border border-blue-500/30 bg-blue-500/10 rounded text-blue-300 uppercase">
                                  {record.leaveType === LeaveType.FULL_DAY ? 'Full Day' : 'Half Day'}
                                </span>
                             )}
                           </div>
                           <span className="text-gray-300 italic truncate max-w-xs">{record.note}</span>
                         </div>
                      ) : (
                        // REGULAR ATTENDANCE DISPLAY
                        <div className="flex flex-col justify-center">
                          <div className="text-xs font-mono flex items-center gap-2">
                            <span className="text-gray-400">In: <span className="text-green-400 font-bold">{record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span></span>
                            <span className="text-gray-600">|</span>
                            <span className="text-gray-400">Out: <span className="text-red-400 font-bold">{record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span></span>
                          </div>
                          {/* Display Note for Check-in/out (Early Exit Reason) */}
                          {record.note && (
                            <div className="text-[10px] text-yellow-500 font-mono flex items-center gap-1 mt-1">
                              <span className="uppercase font-bold text-yellow-600">Note:</span> {record.note}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center sm:justify-end min-w-[100px]">
                      <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest border rounded w-full sm:w-auto text-center ${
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
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryList;