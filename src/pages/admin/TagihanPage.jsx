import { useState, useEffect } from 'react';
import { FiPlus, FiEye, FiX } from 'react-icons/fi';
import { tagihanApi, kamarApi } from '../../api';
import Toast from '../../components/Toast';

function TagihanPage() {
  const [tagihans, setTagihans] = useState([]);
  const [kamars, setKamars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageModal, setImageModal] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [form, setForm] = useState({ user_id: '', kamar_id: '', bulan_tagihan: '', total_tagihan: '', tanggal_jatuh_tempo: '' });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [tagRes, kamRes] = await Promise.all([tagihanApi.getAll(), kamarApi.getAll()]);
      setTagihans(tagRes.data || []);
      setKamars(kamRes.data || []);
    } catch { /* handle */ }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try { await tagihanApi.create(form); setModalOpen(false); setToast({ message: 'Tagihan berhasil dibuat!', type: 'success' }); loadData(); }
    catch (err) { setToast({ message: err?.message || 'Gagal membuat tagihan', type: 'error' }); }
    finally { setSubmitting(false); }
  };

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    try { await tagihanApi.updateStatus(id, status); setToast({ message: 'Status tagihan berhasil diperbarui!', type: 'success' }); loadData(); }
    catch (err) { setToast({ message: err?.message || 'Gagal mengubah status', type: 'error' }); }
    finally { setUpdatingId(null); }
  };

  const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';

  const statusBadge = (status) => {
    const s = { pending: 'bg-yellow-100 text-yellow-700', paid: 'bg-blue-100 text-blue-700', verified: 'bg-green-100 text-green-700', overdue: 'bg-red-100 text-red-700' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s[status] || 'bg-gray-100 text-gray-600'}`}>{status?.toUpperCase()}</span>;
  };

  const statusOptions = ['pending', 'paid', 'verified', 'overdue'];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Kelola Tagihan</h1>
          <p className="text-gray-400 text-sm mt-1">Buat dan kelola tagihan bulanan penghuni</p>
        </div>
        <button onClick={() => { setForm({ user_id: '', kamar_id: '', bulan_tagihan: '', total_tagihan: '', tanggal_jatuh_tempo: '' }); setModalOpen(true); }} className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-accent/20 cursor-pointer">
          <FiPlus className="w-4 h-4" /> Buat Tagihan
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-6 py-4 text-gray-500 font-medium">User</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Kamar</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Bulan</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Total</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Jatuh Tempo</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Bukti</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Status</th>
                <th className="text-center px-6 py-4 text-gray-500 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {tagihans.length > 0 ? tagihans.map((t) => (
                <tr key={t.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{t.user?.name || '-'}</p>
                      <p className="text-xs text-gray-400">{t.user?.email || ''}</p>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{t.kamar?.nomor_kamar || '-'}</td>
                  <td className="px-6 py-3 text-gray-500">{t.bulan_tagihan}</td>
                  <td className="px-6 py-3 font-medium text-gray-700">{formatRupiah(t.total_tagihan)}</td>
                  <td className="px-6 py-3 text-gray-500">{formatDate(t.tanggal_jatuh_tempo)}</td>
                  <td className="px-6 py-3">
                    {t.bukti_pembayaran ? (
                      <button onClick={() => setImageModal(t.bukti_pembayaran)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors cursor-pointer"><FiEye className="w-4 h-4" /></button>
                    ) : <span className="text-gray-300 text-xs">—</span>}
                  </td>
                  <td className="px-6 py-3">{statusBadge(t.status)}</td>
                  <td className="px-6 py-3">
                    <select value={t.status} onChange={e => handleStatusChange(t.id, e.target.value)} disabled={updatingId === t.id} className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-primary bg-white disabled:opacity-50 cursor-pointer">
                      {statusOptions.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                    </select>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="8" className="px-6 py-10 text-center text-gray-400">Belum ada tagihan</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Buat Tagihan Baru</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"><FiX className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kamar *</label>
                <select required value={form.kamar_id} onChange={e => setForm({...form, kamar_id: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white cursor-pointer">
                  <option value="">Pilih Kamar</option>
                  {kamars.map(k => <option key={k.id} value={k.id}>{k.nomor_kamar} — {k.kost?.nama_kos || ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">User ID *</label>
                <input type="number" required value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="ID user penghuni" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bulan Tagihan *</label>
                  <input type="text" required value={form.bulan_tagihan} onChange={e => setForm({...form, bulan_tagihan: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="Juni 2026" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total *</label>
                  <input type="number" required value={form.total_tagihan} onChange={e => setForm({...form, total_tagihan: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="500000" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jatuh Tempo *</label>
                <input type="date" required value={form.tanggal_jatuh_tempo} onChange={e => setForm({...form, tanggal_jatuh_tempo: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary cursor-pointer" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors cursor-pointer">Batal</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-accent text-white rounded-xl font-medium text-sm hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer">{submitting ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default TagihanPage;
