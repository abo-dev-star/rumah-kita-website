import { useState, useEffect } from 'react';
import { FiHome, FiLayers, FiCalendar, FiDollarSign, FiAlertCircle, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import { kostApi, kamarApi, bookingApi, tagihanApi, komplainApi } from '../../api';

function DashboardHome() {
  const [stats, setStats] = useState({ kosts: 0, kamars: 0, bookings: 0, tagihans: 0, komplains: 0 });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentKomplaints, setRecentKomplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [kostsRes, kamarsRes, bookingsRes, tagihansRes, komplainsRes] = await Promise.allSettled([
        kostApi.getAll(),
        kamarApi.getAll(),
        bookingApi.getAll(),
        tagihanApi.getAll(),
        komplainApi.getAll(),
      ]);

      setStats({
        kosts: kostsRes.status === 'fulfilled' ? (kostsRes.value?.data?.length || 0) : 0,
        kamars: kamarsRes.status === 'fulfilled' ? (kamarsRes.value?.data?.length || 0) : 0,
        bookings: bookingsRes.status === 'fulfilled' ? (bookingsRes.value?.data?.length || 0) : 0,
        tagihans: tagihansRes.status === 'fulfilled' ? (tagihansRes.value?.data?.filter(t => t.status === 'pending')?.length || 0) : 0,
        komplains: komplainsRes.status === 'fulfilled' ? (komplainsRes.value?.data?.filter(k => k.status === 'pending')?.length || 0) : 0,
      });

      if (bookingsRes.status === 'fulfilled') {
        setRecentBookings((bookingsRes.value?.data || []).slice(0, 5));
      }
      if (komplainsRes.status === 'fulfilled') {
        setRecentKomplaints((komplainsRes.value?.data || []).slice(0, 5));
      }
    } catch {
      // Silently handle
    } finally {
      setLoading(false);
    }
  };

  const summaryCards = [
    { label: 'Total Kost', value: stats.kosts, icon: FiHome, gradient: 'from-[#2f4f4f] to-[#4a7a7a]', trend: '+2 bulan ini', trendUp: true },
    { label: 'Total Kamar', value: stats.kamars, icon: FiLayers, gradient: 'from-[#e2725b] to-[#f4a261]', trend: 'Terisi 80%', trendUp: true },
    { label: 'Pemesanan Aktif', value: stats.bookings, icon: FiCalendar, gradient: 'from-[#3b82f6] to-[#60a5fa]', trend: '+5 minggu ini', trendUp: true },
    { label: 'Tagihan Pending', value: stats.tagihans, icon: FiDollarSign, gradient: 'from-[#f59e0b] to-[#fbbf24]', trend: 'Perlu ditindak', trendUp: false },
  ];

  const statusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-blue-100 text-blue-700',
      active: 'bg-green-100 text-green-700',
      completed: 'bg-gray-100 text-gray-600',
      rejected: 'bg-red-100 text-red-700',
      paid: 'bg-green-100 text-green-700',
      verified: 'bg-emerald-100 text-emerald-700',
      overdue: 'bg-red-100 text-red-700',
      in_progress: 'bg-blue-100 text-blue-700',
      resolved: 'bg-green-100 text-green-700',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100 text-gray-600'}`}>
        {status?.replace('_', ' ')?.toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Selamat datang, <span className="text-accent">{user.name || 'Admin'}</span> 👋
        </h1>
        <p className="text-gray-400 text-sm mt-1">Berikut ringkasan properti kos Anda hari ini.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {summaryCards.map((card, i) => (
          <div
            key={i}
            className={`relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${card.gradient} text-white shadow-lg hover:shadow-xl transition-shadow duration-300`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/70 text-sm font-medium">{card.label}</p>
                <h3 className="text-3xl font-bold mt-1">{card.value}</h3>
                <div className="flex items-center gap-1 mt-2 text-xs text-white/80">
                  {card.trendUp ? <FiTrendingUp className="w-3 h-3" /> : <FiTrendingDown className="w-3 h-3" />}
                  <span>{card.trend}</span>
                </div>
              </div>
              <div className="p-3 bg-white/20 rounded-xl">
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            {/* Decorative circle */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full" />
          </div>
        ))}
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <FiCalendar className="w-4 h-4 text-accent" />
              Pemesanan Terbaru
            </h3>
          </div>
          <div className="overflow-x-auto">
            {recentBookings.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">User</th>
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">Kamar</th>
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b, i) => (
                    <tr key={i} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-3 text-gray-700">{b.user?.name || '-'}</td>
                      <td className="px-6 py-3 text-gray-500">{b.kamar?.nomor_kamar || '-'}</td>
                      <td className="px-6 py-3">{statusBadge(b.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="px-6 py-10 text-center text-gray-400 text-sm">Belum ada pemesanan</div>
            )}
          </div>
        </div>

        {/* Recent Complaints */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <FiAlertCircle className="w-4 h-4 text-accent" />
              Komplain Terbaru
            </h3>
          </div>
          <div className="overflow-x-auto">
            {recentKomplaints.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">User</th>
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">Judul</th>
                    <th className="text-left px-6 py-3 text-gray-500 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentKomplaints.map((k, i) => (
                    <tr key={i} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-3 text-gray-700">{k.user?.name || '-'}</td>
                      <td className="px-6 py-3 text-gray-500">{k.judul || '-'}</td>
                      <td className="px-6 py-3">{statusBadge(k.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="px-6 py-10 text-center text-gray-400 text-sm">Belum ada komplain</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardHome;
