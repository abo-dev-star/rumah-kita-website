import { useState, useEffect } from 'react';
import { FiEye, FiX } from 'react-icons/fi';
import { bookingApi } from '../../api';
import Toast from '../../components/Toast';

function PemesananPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageModal, setImageModal] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = async () => {
    try { const res = await bookingApi.getAll(); setBookings(res.data || []); }
    catch { /* handle */ }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try { await bookingApi.updateStatus(id, status); setToast({ message: 'Status pemesanan berhasil diperbarui!', type: 'success' }); loadBookings(); }
    catch (err) { setToast({ message: err?.message || 'Gagal mengubah status', type: 'error' }); }
    finally { setUpdatingId(null); }
  };

  const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

  const statusBadge = (status) => {
    const s = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-blue-100 text-blue-700', active: 'bg-green-100 text-green-700', completed: 'bg-gray-100 text-gray-600', rejected: 'bg-red-100 text-red-700' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s[status] || 'bg-gray-100 text-gray-600'}`}>{status?.toUpperCase()}</span>;
  };

  const statusOptions = ['pending', 'approved', 'active', 'completed', 'rejected'];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Pemesanan</h1>
        <p className="text-gray-400 text-sm mt-1">Lihat dan kelola semua pemesanan kamar kos</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-6 py-4 text-gray-500 font-medium">User</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Kamar</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Mulai</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Durasi</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Total</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Bukti</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Status</th>
                <th className="text-center px-6 py-4 text-gray-500 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? bookings.map((b) => (
                <tr key={b.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{b.user?.name || '-'}</p>
                      <p className="text-xs text-gray-400">{b.user?.email || ''}</p>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{b.kamar?.nomor_kamar || '-'}</td>
                  <td className="px-6 py-3 text-gray-500">{formatDate(b.tanggal_mulai)}</td>
                  <td className="px-6 py-3 text-gray-500">{b.durasi_bulan} bulan</td>
                  <td className="px-6 py-3 font-medium text-gray-700">{formatRupiah(b.total_harga)}</td>
                  <td className="px-6 py-3">
                    {b.bukti_pembayaran ? (
                      <button onClick={() => setImageModal(b.bukti_pembayaran)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors cursor-pointer"><FiEye className="w-4 h-4" /></button>
                    ) : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-6 py-3">{statusBadge(b.status)}</td>
                  <td className="px-6 py-3">
                    <select
                      value={b.status}
                      onChange={e => handleStatusChange(b.id, e.target.value)}
                      disabled={updatingId === b.id}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-primary bg-white disabled:opacity-50 cursor-pointer"
                    >
                      {statusOptions.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                    </select>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="8" className="px-6 py-10 text-center text-gray-400">Belum ada pemesanan</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image Viewer Modal */}
      {imageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setImageModal(null)}>
          <div className="relative max-w-2xl mx-4" onClick={e => e.stopPropagation()}>
            <button onClick={() => setImageModal(null)} className="absolute -top-3 -right-3 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors cursor-pointer z-10"><FiX className="w-5 h-5 text-gray-600" /></button>
            <img src={imageModal} alt="Bukti Pembayaran" className="rounded-2xl shadow-2xl max-h-[80vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

export default PemesananPage;
