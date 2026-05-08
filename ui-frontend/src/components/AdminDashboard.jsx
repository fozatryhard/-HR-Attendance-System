import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import api from '../api';

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/leave/all');
        setRequests(response.data);
      } catch (error) {
        console.error('Failed to load leave requests:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/leave/${id}/status`, { status: newStatus });
      setRequests(requests.map(req =>
        req.leave_id === id ? { ...req, status: newStatus } : req
      ));
    } catch (error) {
      alert('Failed to update status: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800">
      <Sidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center px-8 sticky top-0 z-10">
          <h2 className="text-xl font-bold text-slate-800">Duyệt Đơn Nghỉ Phép</h2>
        </header>

        <div className="p-8 max-w-6xl mx-auto w-full">
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">Danh sách đơn từ</h3>
              <span className="bg-blue-100 text-blue-700 py-1 px-3 rounded-full text-xs font-bold">
                {requests.filter(r => r.status === 'pending').length} Đơn đang chờ
              </span>
            </div>

            {loading ? (
              <div className="p-20 text-center text-slate-400">Đang tải dữ liệu...</div>
            ) : requests.length === 0 ? (
              <div className="p-20 text-center text-slate-400 font-medium">Hiện không có đơn nào cần xử lý.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="p-5 font-semibold">Nhân viên</th>
                      <th className="p-5 font-semibold">Loại nghỉ</th>
                      <th className="p-5 font-semibold">Lý do</th>
                      <th className="p-5 font-semibold text-center">Trạng thái</th>
                      <th className="p-5 font-semibold text-right">Hành động</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map(req => (
                      <tr key={req.leave_id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-5 font-bold text-slate-700">NV #{req.employee_id}</td>
                        <td className="p-5 font-medium text-slate-600 capitalize">{req.leave_type}</td>
                        <td className="p-5 text-sm text-slate-500">{req.reason || '-'}</td>
                        <td className="p-5 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            req.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                            req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {req.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-5 text-right space-x-2">
                          {req.status === 'pending' && (
                            <>
                              <button onClick={() => handleUpdateStatus(req.leave_id, 'approved')} className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-600">Duyệt</button>
                              <button onClick={() => handleUpdateStatus(req.leave_id, 'rejected')} className="px-3 py-1.5 bg-rose-500 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-rose-600">Từ chối</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}