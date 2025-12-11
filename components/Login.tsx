import React, { useState } from 'react';
import { Role } from '../types';

interface LoginProps {
  onLogin: (role: Role, name: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && selectedRole) {
      onLogin(selectedRole, username);
    }
  };

  return (
    <div className="min-h-screen bg-[#050b14] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Ambience */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-yellow-600/10 rounded-full blur-[100px]"></div>

      <div className="w-full max-w-md z-10 flex flex-col items-center">
        
        {/* CSS Glowing Logo - Recreated based on user image */}
        <div className="mb-8 relative group cursor-pointer">
          <div className="w-36 h-36 rounded-full border-4 border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.5)] flex items-center justify-center bg-white relative z-10 overflow-hidden transform transition-transform hover:scale-105 duration-300">
            {/* SVG Recreation of Constellation Logo */}
            <svg viewBox="0 0 200 200" className="w-full h-full p-1">
              {/* Circular Path for Text */}
              <defs>
                <path id="textCircle" d="M 25, 100 a 75,75 0 1,1 150,0 a 75,75 0 1,1 -150,0" />
              </defs>
              
              {/* Circular Text */}
              <text fill="#1e3a8a" fontSize="15" fontWeight="900" letterSpacing="1.5" style={{ textTransform: 'uppercase' }}>
                <textPath href="#textCircle" startOffset="50%" textAnchor="middle">
                  The Constellation School System
                </textPath>
              </text>

              {/* Central CSS Text */}
              <text x="100" y="90" textAnchor="middle" fontSize="36" fontWeight="900" fill="black" fontFamily="sans-serif">
                CSS
              </text>

              {/* Central Graphics Group */}
              <g transform="translate(45, 60) scale(1.1)">
                 {/* Open Book */}
                 <path 
                    d="M10 50 Q 30 60, 50 50 Q 70 60, 90 50 V 80 Q 70 90, 50 80 Q 30 90, 10 80 Z" 
                    fill="none" 
                    stroke="#1e3a8a" 
                    strokeWidth="2.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                 />
                 <path d="M 50 50 V 80" stroke="#1e3a8a" strokeWidth="2" />
                 {/* Pages effect */}
                 <path d="M 15 55 Q 30 62, 45 55" stroke="#1e3a8a" strokeWidth="1" opacity="0.5" />
                 <path d="M 55 55 Q 70 62, 85 55" stroke="#1e3a8a" strokeWidth="1" opacity="0.5" />

                 {/* Stars flying out */}
                 <g transform="translate(60, 20)">
                    <polygon points="10,1 12,7 18,7 13,11 15,17 10,13 5,17 7,11 2,7 8,7" fill="#ef4444" transform="scale(0.8)" />
                    <polygon points="25,-5 27,1 33,1 28,5 30,11 25,7 20,11 22,5 17,1 23,1" fill="#f59e0b" transform="scale(0.6)" />
                    <polygon points="35,10 37,16 43,16 38,20 40,26 35,22 30,26 32,20 27,16 33,16" fill="#ef4444" transform="scale(0.5)" />
                    <polygon points="5,20 7,26 13,26 8,30 10,36 5,32 0,36 2,30 -3,26 3,26" fill="#f59e0b" transform="scale(0.4)" />
                 </g>
              </g>

              {/* Est Date */}
              <text x="100" y="165" textAnchor="middle" fontSize="12" fill="#1e3a8a" fontWeight="bold" fontFamily="serif" fontStyle="italic">Est 2010</text>
            </svg>
          </div>
          {/* Outer Ring */}
          <div className="absolute inset-[-15px] rounded-full border border-dashed border-yellow-500/30 animate-spin-slow pointer-events-none"></div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-[0.2em] text-white uppercase mb-2">Constellation</h1>
          <p className="text-blue-400 font-medium tracking-widest text-sm uppercase">School System Portal</p>
        </div>

        <div className="w-full bg-[#0f1420] border border-white/10 p-8 rounded-xl shadow-2xl backdrop-blur-sm transition-all duration-300">
          
          {!selectedRole ? (
            // Step 1: Role Selection
            <>
              <h2 className="text-xl font-bold text-white mb-6 text-center">Select Login Type</h2>
              <div className="space-y-4">
                <button
                  onClick={() => setSelectedRole(Role.EMPLOYEE)}
                  className="w-full group relative overflow-hidden rounded-lg p-[1px] focus:outline-none"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 opacity-80 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative bg-[#0f1420] group-hover:bg-[#151b2b] h-full rounded-lg px-6 py-4 flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center">
                         <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                       </div>
                       <div className="text-left">
                         <p className="text-white font-bold">Login as Employee</p>
                         <p className="text-gray-500 text-xs">Check-in, Leave requests</p>
                       </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-500 group-hover:text-yellow-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </button>

                <button
                  onClick={() => setSelectedRole(Role.ADMIN)}
                  className="w-full group relative overflow-hidden rounded-lg p-[1px] focus:outline-none"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-800 opacity-50 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative bg-[#0f1420] group-hover:bg-[#151b2b] h-full rounded-lg px-6 py-4 flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-4">
                       <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center">
                         <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                       </div>
                       <div className="text-left">
                         <p className="text-white font-bold">Login as Admin</p>
                         <p className="text-gray-500 text-xs">Manage system & records</p>
                       </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-500 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </button>
              </div>
            </>
          ) : (
            // Step 2: Credentials Input
            <form onSubmit={handleSubmit} className="animate-fadeIn">
              <button 
                type="button" 
                onClick={() => setSelectedRole(null)} 
                className="text-xs text-gray-500 hover:text-white mb-4 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Back to Role Selection
              </button>
              
              <h2 className="text-xl font-bold text-white mb-1">
                Welcome, {selectedRole === Role.ADMIN ? 'Administrator' : 'Employee'}
              </h2>
              <p className="text-gray-500 text-sm mb-6">Please enter your details to continue.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    {selectedRole === Role.ADMIN ? 'Admin ID / Name' : 'Employee Name / ID'}
                  </label>
                  <input 
                    type="text" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={selectedRole === Role.ADMIN ? "e.g. Principal Anderson" : "e.g. John Doe"}
                    className="w-full bg-[#151b2b] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50 transition-colors"
                    autoFocus
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={!username.trim()}
                  className={`w-full py-3 rounded-lg font-bold uppercase tracking-widest text-sm transition-all duration-300 ${
                    username.trim() 
                      ? selectedRole === Role.ADMIN 
                        ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/50' 
                        : 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-lg shadow-yellow-900/50'
                      : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Enter Portal
                </button>
              </div>
            </form>
          )}
          
          <div className="mt-8 text-center text-[10px] text-gray-600 font-mono">
             <div>&copy; 2025 CONSTELLATION SCHOOL SYSTEM</div>
             <div className="mt-1 font-bold text-gray-500">Founder: Ali Khan</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;