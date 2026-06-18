import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiImage } from 'react-icons/fi';
import { kamarApi, kostApi } from '../../api';
import Toast from '../../components/Toast';

function KamarPage() {
  const [kamars, setKamars] = useState([]);
  const [kosts, setKosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingKamar, setEditingKamar] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filterKost, setFilterKost] = useState('');
  const [form, setForm] = useState({ kost_id: '', nomor_kamar: '', harga_per_bulan: '', fasilitas_kamar: '', status: 'tersedia', image_kamar: null });
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [kamarsRes, kostsRes] = await Promise.all([kamarApi.getAll(), kostApi.getAll()]);
      setKamars(kamarsRes.data || []);
      setKosts(kostsRes.data || []);
    } catch { /* handle */ }
    finally { setLoading(false); }
  };

  const filteredKamars = filterKost ? kamars.filter(k => String(k.kost_id) === filterKost) : kamars;

  const openCreate = () => {
    setEditingKamar(null);
    setForm({ kost_id: kosts[0]?.id || '', nomor_kamar: '', harga_per_bulan: '', fasilitas_kamar: '', status: 'tersedia', image_kamar: null });
    setPreview(null);
    setModalOpen(true);
  };

  const openEdit = (kamar) => {
    setEditingKamar(kamar);
    setForm({ kost_id: kamar.kost_id, nomor_kamar: kamar.nomor_kamar, harga_per_bulan: kamar.harga_per_bulan, fasilitas_kamar: kamar.fasilitas_kamar || '', status: kamar.status, image_kamar: null });
    setPreview(kamar.image_kamar);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('kost_id', form.kost_id);
      fd.append('nomor_kamar', form.nomor_kamar);
      fd.append('harga_per_bulan', form.harga_per_bulan);
      fd.append('fasilitas_kamar', form.fasilitas_kamar);
      fd.append('status', form.status);
      if (form.image_kamar) fd.append('image_kamar', form.image_kamar);
      if (editingKamar) {
        fd.append('_method', 'PUT');
        await kamarApi.update(editingKamar.id, fd);
      } else {
        await kamarApi.create(fd);
      }
      setModalOpen(false);
      setToast({ message: editingKamar ? 'Kamar berhasil diperbarui!' : 'Kamar berhasil ditambahkan!', type: 'success' });
      loadData();
    } catch (err) { setToast({ message: err?.message || 'Gagal menyimpan data kamar', type: 'error' }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    try { await kamarApi.delete(id); setDeleteConfirm(null); setToast({ message: 'Kamar berhasil dihapus!', type: 'success' }); loadData(); } catch (err) { setToast({ message: err?.message || 'Gagal menghapus kamar', type: 'error' }); }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) { setForm({ ...form, image_kamar: file }); setPreview(URL.createObjectURL(file)); }
  };

  const statusBadge = (status) => {
    const s = { tersedia: 'bg-green-100 text-green-700', terisi: 'bg-blue-100 text-blue-700', perbaikan: 'bg-yellow-100 text-yellow-700' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s[status] || 'bg-gray-100 text-gray-600'}`}>{status?.toUpperCase()}</span>;
  };

  const formatRupiah = (num) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Kelola Kamar</h1>
          <p className="text-gray-400 text-sm mt-1">Kelola kamar di semua kost Anda</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent/90 text-white rounded-xl font-medium text-sm transition-colors shadow-lg shadow-accent/20 cursor-pointer">
          <FiPlus className="w-4 h-4" /> Tambah Kamar
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <select value={filterKost} onChange={e => setFilterKost(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white cursor-pointer">
          <option value="">Semua Kost</option>
          {kosts.map(k => <option key={k.id} value={k.id}>{k.nama_kos}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Gambar</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">No. Kamar</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Kost</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Harga/Bulan</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Status</th>
                <th className="text-left px-6 py-4 text-gray-500 font-medium">Fasilitas</th>
                <th className="text-center px-6 py-4 text-gray-500 font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredKamars.length > 0 ? filteredKamars.map((kamar) => (
                <tr key={kamar.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3">
                    {kamar.image_kamar ? <img src={kamar.image_kamar} alt="" className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center"><FiImage className="w-5 h-5 text-gray-300" /></div>}
                  </td>
                  <td className="px-6 py-3 font-medium text-gray-800">{kamar.nomor_kamar}</td>
                  <td className="px-6 py-3 text-gray-500">{kamar.kost?.nama_kos || '-'}</td>
                  <td className="px-6 py-3 text-gray-700 font-medium">{formatRupiah(kamar.harga_per_bulan)}</td>
                  <td className="px-6 py-3">{statusBadge(kamar.status)}</td>
                  <td className="px-6 py-3 text-gray-500 max-w-40 truncate">{kamar.fasilitas_kamar}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(kamar)} className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors cursor-pointer"><FiEdit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteConfirm(kamar.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors cursor-pointer"><FiTrash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="7" className="px-6 py-10 text-center text-gray-400">Belum ada data kamar</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">{editingKamar ? 'Edit Kamar' : 'Tambah Kamar Baru'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"><FiX className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kost *</label>
                <select required value={form.kost_id} onChange={e => setForm({...form, kost_id: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white cursor-pointer">
                  <option value="">Pilih Kost</option>
                  {kosts.map(k => <option key={k.id} value={k.id}>{k.nama_kos}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">No. Kamar *</label>
                  <input type="text" required value={form.nomor_kamar} onChange={e => setForm({...form, nomor_kamar: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="A-101" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga/Bulan *</label>
                  <input type="number" required value={form.harga_per_bulan} onChange={e => setForm({...form, harga_per_bulan: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="500000" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary bg-white cursor-pointer">
                  <option value="tersedia">Tersedia</option>
                  <option value="terisi">Terisi</option>
                  <option value="perbaikan">Perbaikan</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fasilitas Kamar</label>
                <input type="text" value={form.fasilitas_kamar} onChange={e => setForm({...form, fasilitas_kamar: e.target.value})} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary" placeholder="AC, WiFi, Kamar Mandi Dalam" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar</label>
                <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 file:cursor-pointer" />
                {preview && <img src={preview} alt="Preview" className="mt-3 w-full h-40 object-cover rounded-xl" />}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors cursor-pointer">Batal</button>
                <button type="submit" disabled={submitting} className="flex-1 py-2.5 bg-accent text-white rounded-xl font-medium text-sm hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20 disabled:opacity-50 cursor-pointer">{submitting ? 'Menyimpan...' : 'Simpan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4"><FiTrash2 className="w-6 h-6 text-red-500" /></div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Hapus Kamar?</h3>
            <p className="text-gray-400 text-sm mb-6">Data yang dihapus tidak bisa dikembalikan.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors cursor-pointer">Batal</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-medium text-sm hover:bg-red-600 transition-colors cursor-pointer">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default KamarPage;
