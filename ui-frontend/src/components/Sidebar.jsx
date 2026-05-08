import { useNavigate, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const employeeId = localStorage.getItem('employee_id');
  const role = localStorage.getItem('role');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path
    ? 'bg-blue-50 text-blue-700 rounded-xl font-semibold'
    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium';

  return (
    <div className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col shadow-sm z-10">
      <div className="h-20 flex items-center px-6 border-b border-slate-100">
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-200 text-white font-bold text-xl">IU</div>
        <div className="ml-3">
          <h1 className="text-lg font-bold text-slate-800 leading-tight">HR System</h1>
          <p className="text-xs text-slate-500 font-medium"></p>
        </div>
      </div>
      <div className="flex-1 px-4 py-6 flex flex-col gap-2">
        <p className="px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Menu</p>
        <button onClick={() => navigate('/dashboard')} className={`flex items-center gap-3 px-4 py-3 transition-all ${isActive('/dashboard')}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Chấm công
        </button>
        <button onClick={() => navigate('/leave')} className={`flex items-center gap-3 px-4 py-3 transition-all ${isActive('/leave')}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Xin nghỉ phép
        </button>
        {role === 'Manager' && (
          <button onClick={() => navigate('/admin')} className={`flex items-center gap-3 px-4 py-3 transition-all ${isActive('/admin')}`}>
            <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            Quản lý đơn từ
          </button>
        )}
      </div>
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold border border-slate-200">{employeeId}</div>
          <div>
            <p className="text-sm font-bold text-slate-700">Mã NV: #{employeeId}</p>
            <p className="text-xs text-slate-500">{role}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 font-bold rounded-xl transition-colors">Đăng xuất</button>
      </div>
    </div>
  );
}