import { useState, useEffect } from 'react';
import { FiSend, FiBell, FiCheck, FiX, FiClock } from 'react-icons/fi';
import { notificationApi } from '../../api';
import Toast from '../../components/Toast';

function NotifikasiPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ user_id: '', title: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    try { const res = await notificationApi.getAll(); setNotifications(res.data || []); }
    catch { /* handle */ }
    finally { setLoading(false); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try { await notificationApi.sendManual(form); setModalOpen(false); setForm({ user_id: '', title: '', message: '' }); setToast({ message: 'Notifikasi berhasil dikirim!', type: 'success' }); loadNotifications(); }
    catch (err) { setToast({ message: err?.message || 'Gagal mengirim notifikasi', type: 'error' }); }
    finally { setSubmitting(false); }
  };

  const handleMarkAsRead = async (id) => {
    try { await notificationApi.markAsRead(id); setToast({ message: 'Notifikasi ditandai sudah dibaca', type: 'success' }); loadNotifications(); }
    catch (err) { setToast({ message: err?.message || 'Gagal menandai notifikasi', type: 'error' }); }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Notifikasi</h1>
          <p className="text-gray-400 text-sm mt-1">Kelola dan kirim notifikasi ke penghuni</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-accent/20 cursor-pointer">
          <FiSend className="w-4 h-4" /> Kirim Notifikasi
        </button>
      </div>

      {/* Notification List */}
      <div className="space-y-3">
        {notifications.length > 0 ? notifications.map((n) => (
          <div
            key={n.id}
            className={`bg-white rounded-2xl border overflow-hidden transition-all duration-200 hover:shadow-md ${
              n.read_at ? 'border-gray-100' : 'border-l-4 border-l-accent border-gray-100 shadow-sm'
            }`}
          >
            <div className="flex items-start gap-4 p-5">
              {/* Icon */}
              <div className={`p-3 rounded-xl flex-shrink-0 ${n.read_at ? 'bg-gray-100' : 'bg-accent/10'}`}>
                <FiBell className={`w-5 h-5 ${n.read_at ? 'text-gray-400' : 'text-accent'}`} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className={`font-semibold text-sm ${n.read_at ? 'text-gray-500' : 'text-gray-800'}`}>
                      {n.title || 'Notifikasi'}
                    </h3>
                    <p className={`text-sm mt-1 ${n.read_at ? 'text-gray-400' : 'text-gray-600'}`}>
                      {n.message}
                    </p>
                  </div>

                  {!n.read_at && (
                    <button
                      onClick={() => handleMarkAsRead(n.id)}
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-xs font-medium hover:bg-primary/20 transition-colors cursor-pointer"
                    >
                      <FiCheck className="w-3.5 h-3.5" />
                      Tandai dibaca
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    {formatDate(n.created_at)}
                  </div>
                  {n.user && (
                    <>
                      <span>•</span>
                      <span>Untuk: {n.user.name}</span>
                    </>
                  )}
                  {n.read_at && (
                    <>
                      <span>•</span>
                      <span className="text-green-500 flex items-center gap-1"><FiCheck className="w-3 h-3" /> Dibaca</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-16 text-center">
            <FiBell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Belum ada notifikasi</p>
          </div>
        )}
      </div>

      {/* Send Notification Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Kirim Notifikasi Manual</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"><FiX className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSend} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User ID *</label>
                <input type="number" required value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="ID user tujuan" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Judul *</label>
                <input type="text" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary" placeholder="Pengingat Pembayaran" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Pesan *</label>
                <textarea required value={form.message} onChange={e => setForm({...form, message: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none" rows="4" placeholder="Isi pesan notifikasi..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors cursor-pointer">Batal</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-accent text-white rounded-xl font-medium text-sm hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2">
                  <FiSend className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotifikasiPage;
