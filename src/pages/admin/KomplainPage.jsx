import { useState, useEffect } from 'react';
import { FiEye, FiX } from 'react-icons/fi';
import { komplainApi } from '../../api';
import Toast from '../../components/Toast';

function KomplainPage() {
  const [komplains, setKomplains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageModal, setImageModal] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadKomplains(); }, []);

  const loadKomplains = async () => {
    try { const res = await komplainApi.getAll(); setKomplains(res.data || []); }
    catch { /* handle */ }
    finally { setLoading(false); }
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try { await komplainApi.updateStatus(id, status); setToast({ message: 'Status komplain berhasil diperbarui!', type: 'success' }); loadKomplains(); }
    catch (err) { setToast({ message: err?.message || 'Gagal mengubah status', type: 'error' }); }
    finally { setUpdatingId(null); }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

  const statusBadge = (status) => {
    const s = { pending: 'bg-yellow-100 text-yellow-700', in_progress: 'bg-blue-100 text-blue-700', resolved: 'bg-green-100 text-green-700' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s[status] || 'bg-gray-100 text-gray-600'}`}>{status?.replace('_', ' ')?.toUpperCase()}</span>;
  };

  const statusOptions = ['pending', 'in_progress', 'resolved'];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Kelola Komplain</h1>
        <p className="text-gray-400 text-sm mt-1">Tindak lanjuti keluhan dan kerusakan dari penghuni</p>
      </div>

      {/* Cards Grid View */}
      {komplains.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {komplains.map((k) => (
            <div key={k.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300">
              {/* Foto Kerusakan */}
              {k.foto_kerusakan ? (
                <div className="relative group cursor-pointer" onClick={() => setImageModal(k.foto_kerusakan)}>
                  <img src={k.foto_kerusakan} alt="Kerusakan" className="w-full h-44 object-cover" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                    <FiEye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              ) : (
                <div className="w-full h-44 bg-gray-100 flex items-center justify-center">
                  <span className="text-gray-300 text-sm">Tidak ada foto</span>
                </div>
              )}

              {/* Content */}
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-gray-800 text-base">{k.judul}</h3>
                  {statusBadge(k.status)}
                </div>

                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{k.deskripsi || 'Tidak ada deskripsi'}</p>

                <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                  <div>
                    <span className="font-medium text-gray-600">{k.user?.name || '-'}</span>
                  </div>
                  <span>•</span>
                  <div>Kamar {k.kamar?.nomor_kamar || '-'}</div>
                  <span>•</span>
                  <div>{formatDate(k.created_at)}</div>
                </div>

                {/* Status Update */}
                <div className="pt-3 border-t border-gray-100">
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Ubah Status</label>
                  <select
                    value={k.status}
                    onChange={e => handleStatusChange(k.id, e.target.value)}
                    disabled={updatingId === k.id}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white disabled:opacity-50 cursor-pointer"
                  >
                    {statusOptions.map(s => <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-16 text-center">
          <p className="text-gray-400">Belum ada komplain dari penghuni</p>
        </div>
      )}

      {/* Image Viewer Modal */}
      {imageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setImageModal(null)}>
          <div className="relative max-w-2xl mx-4" onClick={e => e.stopPropagation()}>
            <button onClick={() => setImageModal(null)} className="absolute -top-3 -right-3 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100 transition-colors cursor-pointer z-10"><FiX className="w-5 h-5 text-gray-600" /></button>
            <img src={imageModal} alt="Foto Kerusakan" className="rounded-2xl shadow-2xl max-h-[80vh] object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

export default KomplainPage;
