import React, { useState, useEffect } from 'react';
import { User, AttendanceRecord, AttendanceStatus, LeaveType, SalaryAdjustment } from '../types';
import HistoryList from './HistoryList';
import SalaryReport from './SalaryReport';
import { getDistanceFromLatLonInMeters, TARGET_LAT, TARGET_LNG, MAX_RADIUS_METERS, LOCATION_PLUS_CODE } from '../utils/location';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  // Shared state props
  history: AttendanceRecord[];
  adjustments: SalaryAdjustment[];
  onAddRecord: (record: AttendanceRecord) => void;
  onUpdateRecord: (id: string, updates: Partial<AttendanceRecord>) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, history, adjustments, onAddRecord, onUpdateRecord }) => {
  const [time, setTime] = useState(new Date());
  const [locationStatus, setLocationStatus] = useState<'pending' | 'success' | 'error' | 'out_of_range'>('pending');
  const [currentDistance, setCurrentDistance] = useState<number | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  
  // Leave State
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.FULL_DAY);
  const [isSubmittingLeave, setIsSubmittingLeave] = useState(false);

  // Early Exit Modal State
  const [showEarlyExitModal, setShowEarlyExitModal] = useState(false);
  const [earlyReason, setEarlyReason] = useState('');

  // View State
  const [activeTab, setActiveTab] = useState<'attendance' | 'salary'>('attendance');

  // Filter history to show only current user's records
  const userHistory = history.filter(r => r.userId === user.id);
  const userAdjustments = adjustments.filter(a => a.userId === user.id);

  // Determine if user is currently checked in by looking at today's records
  const todayDateStr = new Date().toISOString().split('T')[0];
  const activeSession = userHistory.find(r => r.date === todayDateStr && r.status !== AttendanceStatus.LEAVE && !r.checkOut);
  const isCheckedIn = !!activeSession;

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    checkLocation();
    // Poll location every 10 seconds
    const locationTimer = setInterval(checkLocation, 10000);
    return () => clearInterval(locationTimer);
  }, [demoMode]);

  const checkLocation = () => {
    if (demoMode) {
      setLocationStatus('success');
      setCurrentDistance(0);
      return;
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const dist = getDistanceFromLatLonInMeters(
            position.coords.latitude,
            position.coords.longitude,
            TARGET_LAT,
            TARGET_LNG
          );
          setCurrentDistance(Math.round(dist));
          
          if (dist <= MAX_RADIUS_METERS) {
            setLocationStatus('success');
          } else {
            setLocationStatus('out_of_range');
          }
        },
        (error) => {
          console.error("Geo error:", error);
          setLocationStatus('error');
        },
        { enableHighAccuracy: true }
      );
    } else {
      setLocationStatus('error');
    }
  };

  const handleCheckInOut = () => {
    if (locationStatus !== 'success') {
      alert(`OUT OF RANGE!\n\nYou are currently ${currentDistance} meters away.\nYou must be within 50 meters of:\n${LOCATION_PLUS_CODE}\n(30°39'09.6"N 73°08'29.9"E)`);
      return;
    }
    
    const now = new Date();

    if (isCheckedIn && activeSession) {
      // --- CHECK OUT LOGIC ---
      
      // Early Exit Check (Before 1:50 PM / 13:50)
      const earlyExitThreshold = new Date(now);
      earlyExitThreshold.setHours(13, 50, 0, 0); // 1:50 PM

      if (now < earlyExitThreshold) {
        // Trigger Modal for reason
        setShowEarlyExitModal(true);
        return;
      }

      // Normal Checkout (After 1:50 PM) - No reason required
      onUpdateRecord(activeSession.id, {
        checkOut: now.toISOString()
      });

    } else {
      // --- CHECK IN LOGIC ---
      
      // Late Check (After 8:30 AM)
      const lateThreshold = new Date(now);
      lateThreshold.setHours(8, 30, 0, 0); // 8:30 AM

      // If now is greater than 8:30 AM, mark as LATE
      const isLate = now > lateThreshold;

      const newRecord: AttendanceRecord = {
        id: Math.random().toString(36).substr(2, 9),
        userId: user.id,
        userName: user.name,
        date: todayDateStr,
        checkIn: now.toISOString(),
        status: isLate ? AttendanceStatus.LATE : AttendanceStatus.ON_TIME
      };
      onAddRecord(newRecord);
    }
  };

  const handleConfirmEarlyExit = () => {
    if (!activeSession) return;
    if (!earlyReason.trim()) return;

    const now = new Date();
    onUpdateRecord(activeSession.id, {
      checkOut: now.toISOString(),
      note: earlyReason
    });

    // Reset and close modal
    setShowEarlyExitModal(false);
    setEarlyReason('');
  };

  const handleLeaveSubmit = () => {
    if (!leaveReason.trim()) return;
    
    setIsSubmittingLeave(true);
    
    // Create a LEAVE record in history
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      date: todayDateStr,
      status: AttendanceStatus.LEAVE,
      note: leaveReason,
      leaveType: leaveType
    };

    onAddRecord(newRecord);
    
    // Reset form
    setLeaveReason('');
    setLeaveType(LeaveType.FULL_DAY);
    setIsSubmittingLeave(false);
    alert("Leave Request Submitted Successfully to History.");
  };

  return (
    <div className="min-h-screen bg-[#050b14] text-white font-sans selection:bg-yellow-500/30 flex flex-col">
      {/* Top Header */}
      <div className="border-b border-white/10 bg-[#0a0f1c] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center">
          <h1 className="text-xl md:text-2xl font-bold tracking-[0.2em] text-gray-100 uppercase">
            Constellation
          </h1>
          <p className="text-xs text-blue-400 font-medium tracking-widest uppercase mt-1">School System</p>
        </div>
      </div>

      <div className="p-4 md:p-8 space-y-8 relative flex-grow">
        
        {/* User Card */}
        <div className="max-w-4xl mx-auto bg-[#0f1420] border border-yellow-500/30 rounded-lg p-4 flex flex-col md:flex-row justify-between items-center shadow-[0_0_15px_rgba(251,191,36,0.05)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500"></div>
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-xl font-bold text-white border-2 border-gray-600">
               {user.name.charAt(0)}
            </div>
            <div>
              <p className="text-[10px] text-blue-400 uppercase tracking-wider font-bold">Currently Logged In</p>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <span className="px-3 py-1 rounded text-xs font-bold border border-gray-600 text-gray-400 uppercase">
               {user.role}
             </span>
             <button 
                onClick={onLogout}
                className="px-4 py-1.5 rounded text-xs font-bold border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors uppercase tracking-wide">
               Log Out
             </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center gap-4">
          <button 
            onClick={() => setActiveTab('attendance')}
            className={`px-8 py-2 rounded-full font-bold text-sm tracking-wide transition-all ${
              activeTab === 'attendance' 
              ? 'bg-yellow-500 text-black shadow-[0_0_15px_rgba(251,191,36,0.4)]' 
              : 'bg-transparent border border-white/20 text-gray-400 hover:border-white/40'
            }`}>
            ATTENDANCE
          </button>
          <button 
            onClick={() => setActiveTab('salary')}
            className={`px-8 py-2 rounded-full font-bold text-sm tracking-wide transition-all ${
              activeTab === 'salary' 
              ? 'bg-green-500 text-black shadow-[0_0_15px_rgba(34,197,94,0.4)]' 
              : 'bg-transparent border border-white/20 text-gray-400 hover:border-white/40'
            }`}>
            MY SALARY
          </button>
        </div>

        {activeTab === 'attendance' ? (
          <>
            {/* Location Status Bar */}
            <div className="max-w-4xl mx-auto bg-[#0f1420] border border-white/10 rounded px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className={`w-10 h-10 rounded border flex items-center justify-center ${locationStatus === 'success' ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'}`}>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-white uppercase">Location Status</p>
                    {demoMode && <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.5 rounded font-bold">DEMO MODE</span>}
                  </div>
                  <p className={`text-[10px] mt-0.5 ${locationStatus === 'success' ? 'text-green-500' : 'text-red-400'}`}>
                    {locationStatus === 'success' 
                      ? `Verified: ${LOCATION_PLUS_CODE}`
                      : locationStatus === 'out_of_range' 
                      ? `Out of range (${currentDistance}m). Go to ${LOCATION_PLUS_CODE}` 
                      : 'Unable to retrieve location.'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setDemoMode(!demoMode)}
                  className="px-3 py-1.5 border border-blue-500 text-blue-400 text-xs font-bold rounded hover:bg-blue-500/10 transition flex items-center gap-2 uppercase">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  {demoMode ? 'Demo On' : 'Demo Off'}
                </button>
                <button onClick={checkLocation} className="px-3 py-1.5 border border-blue-500 text-blue-400 text-xs font-bold rounded hover:bg-blue-500/10 transition flex items-center gap-2 uppercase">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  Refresh GPS
                </button>
              </div>
            </div>

            {/* Clock & Big Button */}
            <div className="flex flex-col items-center justify-center py-8">
              <div className="text-center mb-10">
                <h1 className="text-5xl md:text-6xl font-bold font-mono tracking-wider text-white">
                  {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\s[AP]M/, '')}
                  <span className="text-2xl md:text-3xl ml-2 text-gray-400">
                    {time.toLocaleTimeString([], { hour12: true }).slice(-2)}
                  </span>
                </h1>
                <p className="text-yellow-500 font-bold uppercase tracking-widest text-sm mt-2">
                  {time.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
                <p className="text-gray-500 text-xs mt-1 font-mono">Shift: 08:30 AM • 01:50 PM</p>
              </div>

              <button
                onClick={handleCheckInOut}
                disabled={locationStatus !== 'success'}
                className={`group relative w-48 h-48 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300
                  ${locationStatus !== 'success' ? 'opacity-50 cursor-not-allowed border-gray-600' : ''}
                  ${isCheckedIn 
                    ? 'border-yellow-500 shadow-[0_0_50px_rgba(251,191,36,0.3)] hover:shadow-[0_0_70px_rgba(251,191,36,0.5)]' 
                    : 'border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.3)] hover:shadow-[0_0_70px_rgba(34,197,94,0.5)]'
                  }
                `}
              >
                {/* Inner Ring */}
                <div className={`absolute inset-2 rounded-full border border-dashed opacity-50 animate-spin-slow 
                  ${isCheckedIn ? 'border-yellow-500' : 'border-green-500'}`}>
                </div>
                
                <svg className={`w-16 h-16 mb-2 transition-colors ${isCheckedIn ? 'text-yellow-500' : 'text-green-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isCheckedIn ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  )}
                </svg>
                <span className={`text-xl font-bold uppercase tracking-wider ${isCheckedIn ? 'text-yellow-500' : 'text-green-500'}`}>
                  {isCheckedIn ? 'Check Out' : 'Check In'}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded mt-2 uppercase text-black ${isCheckedIn ? 'bg-yellow-500' : 'bg-green-500'}`}>
                  {isCheckedIn ? 'End Shift' : 'Start Shift'}
                </span>
              </button>
            </div>

            {/* Leave Request */}
            <div className="max-w-4xl mx-auto bg-[#0f1420] border border-white/10 rounded-lg p-6 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <h3 className="text-sm font-bold uppercase text-gray-300 tracking-wide">Leave Request</h3>
              </div>
              
              <div className="space-y-4">
                <input 
                    type="text" 
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Type reason here to see options (e.g. Urgent Work)..."
                    className="w-full bg-[#151b2b] border border-white/10 rounded px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 transition-colors"
                />

                {/* Show Leave Type Options ONLY when text is typed */}
                {leaveReason.length > 0 && (
                  <div className="flex items-center gap-6 animate-fadeIn p-4 bg-white/5 rounded border border-white/10">
                    <span className="text-xs font-bold text-gray-400 uppercase">Select Duration:</span>
                    
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${leaveType === LeaveType.FULL_DAY ? 'border-yellow-500' : 'border-gray-500'}`}>
                        {leaveType === LeaveType.FULL_DAY && <div className="w-2 h-2 rounded-full bg-yellow-500"></div>}
                      </div>
                      <input 
                        type="radio" 
                        name="leaveType" 
                        className="hidden" 
                        checked={leaveType === LeaveType.FULL_DAY}
                        onChange={() => setLeaveType(LeaveType.FULL_DAY)}
                      />
                      <span className={`text-sm font-bold ${leaveType === LeaveType.FULL_DAY ? 'text-white' : 'text-gray-500'} group-hover:text-white transition`}>Full Day</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer group">
                       <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${leaveType === LeaveType.HALF_DAY ? 'border-yellow-500' : 'border-gray-500'}`}>
                        {leaveType === LeaveType.HALF_DAY && <div className="w-2 h-2 rounded-full bg-yellow-500"></div>}
                      </div>
                      <input 
                        type="radio" 
                        name="leaveType" 
                        className="hidden"
                        checked={leaveType === LeaveType.HALF_DAY}
                        onChange={() => setLeaveType(LeaveType.HALF_DAY)}
                      />
                      <span className={`text-sm font-bold ${leaveType === LeaveType.HALF_DAY ? 'text-white' : 'text-gray-500'} group-hover:text-white transition`}>Half Day</span>
                    </label>

                    <button 
                      onClick={handleLeaveSubmit}
                      disabled={isSubmittingLeave}
                      className="ml-auto px-4 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded uppercase tracking-wider transition-colors">
                      {isSubmittingLeave ? 'Sending...' : 'Submit Request'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* History Table */}
            <HistoryList history={userHistory} />
          </>
        ) : (
          <SalaryReport userHistory={userHistory} adjustments={userAdjustments} />
        )}
        
        {/* Early Exit Modal */}
        {showEarlyExitModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="bg-[#0f1420] border border-yellow-500 rounded-lg p-6 w-full max-w-md shadow-[0_0_50px_rgba(234,179,8,0.2)]">
              <h3 className="text-xl font-bold text-yellow-500 mb-2 uppercase tracking-wider flex items-center gap-2">
                 <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 Early Departure
              </h3>
              <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                Current time is before <span className="text-white font-bold">01:50 PM</span>. 
                <br />
                To proceed with check-out, you <span className="text-yellow-500 underline decoration-yellow-500/50">must provide a reason</span>.
              </p>
              
              <textarea
                value={earlyReason}
                onChange={(e) => setEarlyReason(e.target.value)}
                placeholder="Type your reason for checking out early here..."
                className="w-full h-24 bg-[#151b2b] border border-white/20 rounded p-3 text-white placeholder-gray-600 focus:border-yellow-500 outline-none mb-4 text-sm resize-none"
                autoFocus
              />
              
              <div className="flex gap-3 justify-end">
                <button 
                  onClick={() => { setShowEarlyExitModal(false); setEarlyReason(''); }}
                  className="px-4 py-2 rounded text-gray-400 hover:text-white text-xs font-bold uppercase transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleConfirmEarlyExit}
                  disabled={!earlyReason.trim()}
                  className={`px-6 py-2 rounded bg-yellow-500 text-black font-bold text-xs uppercase tracking-wider transition-all ${
                    !earlyReason.trim() 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:bg-yellow-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]'
                  }`}
                >
                  Confirm Check Out
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-[#02050a] border-t border-white/5 py-4 text-center">
         <p className="text-[10px] text-gray-600 font-mono uppercase tracking-widest">Founder: Ali Khan</p>
      </div>
    </div>
  );
};

export default Dashboard;