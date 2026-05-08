import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import api from '../api';

export default function LeaveRequest() {
  const [form, setForm] = useState({ leave_type: 'annual', start_date: '', end_date: '', reason: '' });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const employeeId = localStorage.getItem('employee_id');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/leave', { params: { employee_id: employeeId } });
        setHistory(response.data);
      } catch (error) {
        console.error('Failed to load leave history:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [employeeId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leave', {
        employee_id: employeeId,
        leave_type: form.leave_type,
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason,
      });
      alert('Gửi đơn nghỉ phép thành công!');
      setForm({ leave_type: 'annual', start_date: '', end_date: '', reason: '' });
      const response = await api.get('/leave', { params: { employee_id: employeeId } });
      setHistory(response.data);
    } catch (error) {
      alert('Lỗi khi gửi đơn: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center px-8 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-slate-800">Xin Nghỉ Phép</h2>
        </header>

        <div className="p-8 max-w-4xl mx-auto w-full space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Gửi đơn mới</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Loại nghỉ</label>
                <select
                  value={form.leave_type}
                  onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700"
                >
                  <option value="annual">Nghỉ phép năm</option>
                  <option value="sick">Nghỉ ốm</option>
                  <option value="personal">Nghỉ việc riêng</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-600 mb-2">Ngày kết thúc</label>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-2">Lý do</label>
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-700 min-h-[100px]"
                  placeholder="Nhập lý do xin nghỉ..."
                  required
                />
              </div>
              <button type="submit" className="w-full md:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all">
                Gửi đơn
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Lịch sử đơn từ</h3>
            {loading ? (
              <div className="py-10 text-center text-slate-400">Đang tải...</div>
            ) : history.length === 0 ? (
              <div className="py-10 text-center text-slate-400 font-medium">Chưa có đơn nghỉ phép nào.</div>
            ) : (
              <div className="space-y-3">
                {history.map(req => (
                  <div key={req.leave_id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-700 capitalize">{req.leave_type}</p>
                      <p className="text-sm text-slate-500">{req.start_date} → {req.end_date} • {req.reason || '-'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                      req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {req.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}