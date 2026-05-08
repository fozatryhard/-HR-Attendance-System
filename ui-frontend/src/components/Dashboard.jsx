import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import api from '../api';

export default function Dashboard() {
  const [message, setMessage] = useState({ text: '', type: '' });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [stats, setStats] = useState({ work_days: 0, late_count: 0, remaining_leave: 12 });
  const [statsLoading, setStatsLoading] = useState(true);
  const employeeId = localStorage.getItem('employee_id');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/reports/dashboard-stats', {
          params: { employee_id: employeeId }
        });
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (error) {
        console.error('Failed to load stats:', error);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, [employeeId]);

  const formattedDate = currentTime.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  const formattedTime = currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const handleClockIn = async () => {
    try {
      await api.post('/attendance/clock-in', { employee_id: employeeId });
      setMessage({ text: `VÀO CA lúc ${formattedTime} thành công!`, type: 'success' });
    } catch (error) {
      setMessage({ text: error.response?.data?.error || 'Lỗi chấm công.', type: 'error' });
    }
  };

  const handleClockOut = async () => {
    try {
      await api.post('/attendance/clock-out', { employee_id: employeeId });
      setMessage({ text: `KẾT THÚC CA lúc ${formattedTime} thành công!`, type: 'success' });
    } catch (error) {
      setMessage({ text: error.response?.data?.error || 'Lỗi chấm công.', type: 'error' });
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-slate-800">Tổng quan Chấm công</h2>
          <div className="bg-slate-100 text-slate-600 px-4 py-2 rounded-full text-sm font-semibold">{formattedDate}</div>
        </header>

        <div className="p-8 max-w-5xl mx-auto w-full space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left flex-1">
              <p className="text-slate-500 font-medium mb-2 uppercase tracking-wider text-sm">Giờ hệ thống</p>
              <p className="text-6xl font-black text-slate-800 tracking-tighter">{formattedTime}</p>
              <div className="mt-4 inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-sm font-bold border border-emerald-100">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Ca hành chính: 08:00 - 17:00
              </div>
            </div>
            <div className="flex gap-4 w-full md:w-auto">
              <button onClick={handleClockIn} className="flex-1 md:w-44 flex flex-col items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-2xl shadow-lg shadow-blue-600/30 transition-all active:scale-95">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" /></svg>
                <span className="font-bold text-lg">VÀO CA</span>
              </button>
              <button onClick={handleClockOut} className="flex-1 md:w-44 flex flex-col items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border-2 border-slate-200 p-5 rounded-2xl transition-all active:scale-95">
                <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                <span className="font-bold text-lg">KẾT THÚC</span>
              </button>
            </div>
          </div>

          {message.text && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'}`}>
              <span className="font-semibold">{message.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600"><svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg></div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Ngày công tháng</p>
                <p className="text-2xl font-black text-slate-800">{statsLoading ? '...' : stats.work_days}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500"><svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Đi trễ</p>
                <p className="text-2xl font-black text-slate-800">{statsLoading ? '...' : stats.late_count}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600"><svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
              <div>
                <p className="text-sm font-semibold text-slate-500">Phép còn lại</p>
                <p className="text-2xl font-black text-slate-800">{statsLoading ? '...' : stats.remaining_leave}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}