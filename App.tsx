import React, { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard'; // Employee Dashboard
import AdminDashboard from './components/AdminDashboard'; // Admin Dashboard
import { User, Role, AttendanceRecord, AttendanceStatus, LeaveType, SalaryAdjustment } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Shared Database of Attendance Records
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([
    // --- Current Month (October) ---
    { id: '1', userId: 'u1', userName: 'Mr. John Doe', date: '2023-10-01', checkIn: '2023-10-01T08:15:00', checkOut: '2023-10-01T14:00:00', status: AttendanceStatus.LATE },
    { id: '2', userId: 'u1', userName: 'Mr. John Doe', date: '2023-10-02', checkIn: '2023-10-02T08:10:00', checkOut: '2023-10-02T14:05:00', status: AttendanceStatus.LATE },
    { id: '3', userId: 'u1', userName: 'Mr. John Doe', date: '2023-10-03', checkIn: '2023-10-03T08:12:00', checkOut: '2023-10-03T14:00:00', status: AttendanceStatus.LATE },
    { id: '4', userId: 'u1', userName: 'Mr. John Doe', date: '2023-10-04', checkIn: '2023-10-04T08:20:00', checkOut: '2023-10-04T14:00:00', status: AttendanceStatus.LATE },
    { id: '5', userId: 'u1', userName: 'Mr. John Doe', date: '2023-10-05', checkIn: '2023-10-05T08:11:00', checkOut: '2023-10-05T14:00:00', status: AttendanceStatus.LATE },
    
    // --- Previous Month (September) ---
    { id: '9-1', userId: 'u1', userName: 'Mr. John Doe', date: '2023-09-28', checkIn: '2023-09-28T08:00:00', checkOut: '2023-09-28T14:00:00', status: AttendanceStatus.ON_TIME },
    { id: '9-2', userId: 'u1', userName: 'Mr. John Doe', date: '2023-09-27', checkIn: '2023-09-27T08:05:00', checkOut: '2023-09-27T14:00:00', status: AttendanceStatus.ON_TIME },
    { id: '9-3', userId: 'u1', userName: 'Mr. John Doe', date: '2023-09-26', status: AttendanceStatus.LEAVE, note: "Sick Leave", leaveType: LeaveType.FULL_DAY },
    { id: '9-4', userId: 'u1', userName: 'Mr. John Doe', date: '2023-09-25', checkIn: '2023-09-25T08:00:00', checkOut: '2023-09-25T14:00:00', status: AttendanceStatus.ON_TIME },

    // --- Two Months Ago (August) ---
    { id: '8-1', userId: 'u1', userName: 'Mr. John Doe', date: '2023-08-15', checkIn: '2023-08-15T08:00:00', checkOut: '2023-08-15T14:00:00', status: AttendanceStatus.ON_TIME },
    { id: '8-2', userId: 'u1', userName: 'Mr. John Doe', date: '2023-08-14', status: AttendanceStatus.LEAVE, note: "Urgent Family Work", leaveType: LeaveType.HALF_DAY },

    // Other Users
    { id: '6', userId: 'u2', userName: 'Ms. Sarah Smith', date: '2023-10-20', checkIn: '2023-10-20T07:50:00', checkOut: '2023-10-20T14:00:00', status: AttendanceStatus.PRESENT },
    { id: '7', userId: 'u2', userName: 'Ms. Sarah Smith', date: '2023-10-21', checkIn: undefined, checkOut: undefined, status: AttendanceStatus.ABSENT }, // Mock absent
    { id: '8', userId: 'u2', userName: 'Ms. Sarah Smith', date: '2023-10-22', checkIn: undefined, checkOut: undefined, status: AttendanceStatus.ABSENT },
  ]);

  // Shared Database of Salary Adjustments (Relief/Fines)
  const [salaryAdjustments, setSalaryAdjustments] = useState<SalaryAdjustment[]>([]);

  const handleLogin = (role: Role, name: string) => {
    // In a real app, we would validate ID/Password against a database.
    // Here we generate a simple ID based on the name.
    const generatedId = name.toLowerCase().replace(/\s/g, '_');
    
    if (role === Role.EMPLOYEE) {
      setCurrentUser({
        id: generatedId,
        name: name,
        role: Role.EMPLOYEE
      });
    } else {
      setCurrentUser({
        id: generatedId,
        name: name,
        role: Role.ADMIN
      });
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // --- RECORD HANDLERS ---
  const handleAddRecord = (record: AttendanceRecord) => {
    setAttendanceRecords(prev => [record, ...prev]);
  };

  const handleUpdateRecord = (id: string, updates: Partial<AttendanceRecord>) => {
    setAttendanceRecords(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const handleDeleteRecord = (id: string) => {
    setAttendanceRecords(prev => prev.filter(r => r.id !== id));
  };

  // --- ADJUSTMENT HANDLERS ---
  const handleAddAdjustment = (adjustment: SalaryAdjustment) => {
    setSalaryAdjustments(prev => [...prev, adjustment]);
  };

  const handleDeleteAdjustment = (id: string) => {
    setSalaryAdjustments(prev => prev.filter(a => a.id !== id));
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  if (currentUser.role === Role.ADMIN) {
    return (
      <AdminDashboard 
        user={currentUser} 
        records={attendanceRecords} 
        adjustments={salaryAdjustments}
        onLogout={handleLogout}
        onUpdateRecord={handleUpdateRecord}
        onDeleteRecord={handleDeleteRecord}
        onAddAdjustment={handleAddAdjustment}
        onDeleteAdjustment={handleDeleteAdjustment}
      />
    );
  }

  // Employee View
  return (
    <Dashboard 
      user={currentUser} 
      onLogout={handleLogout}
      history={attendanceRecords}
      adjustments={salaryAdjustments} 
      onAddRecord={handleAddRecord}
      onUpdateRecord={handleUpdateRecord}
    />
  );
};

export default App;