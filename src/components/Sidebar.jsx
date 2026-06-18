import { NavLink, useNavigate } from 'react-router-dom';
import { FiHome, FiGrid, FiLayers, FiCalendar, FiDollarSign, FiAlertCircle, FiBell, FiLogOut, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useState } from 'react';
import logo from '../assets/images/logo.png';
import { authApi } from '../api';

const menuItems = [
  { path: '/dashboard', icon: FiHome, label: 'Dashboard', end: true },
  { path: '/dashboard/kost', icon: FiGrid, label: 'Kost' },
  { path: '/dashboard/kamar', icon: FiLayers, label: 'Kamar' },
  { path: '/dashboard/pemesanan', icon: FiCalendar, label: 'Pemesanan' },
  { path: '/dashboard/tagihan', icon: FiDollarSign, label: 'Tagihan' },
  { path: '/dashboard/komplain', icon: FiAlertCircle, label: 'Komplain' },
  { path: '/dashboard/notifikasi', icon: FiBell, label: 'Notifikasi' },
];

function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await authApi.logout();
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    navigate('/login');
  };

  return (
    <>
      <aside
        className={`fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}
        style={{ background: 'linear-gradient(180deg, #1a3636 0%, #2f4f4f 100%)' }}
      >
        {/* Logo Area */}
        <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
          <img src={logo} alt="Rumah Kita" className="h-10 w-10 object-contain bg-secondary rounded-full p-1 flex-shrink-0" />
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="text-white font-bold text-lg leading-tight">Rumah Kita</h1>
              <p className="text-white/50 text-xs">Admin Panel</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? 'bg-accent text-white shadow-lg shadow-accent/30'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    } ${collapsed ? 'justify-center' : ''}`
                  }
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom Section */}
        <div className="px-3 py-4 border-t border-white/10 space-y-2">
          {/* Collapse Toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200 cursor-pointer"
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            {collapsed ? <FiChevronRight className="w-5 h-5" /> : <FiChevronLeft className="w-5 h-5" />}
            {!collapsed && <span>Collapse</span>}
          </button>

          {/* Logout */}
          <button
            onClick={() => setLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all duration-200 cursor-pointer"
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <FiLogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {logoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <FiLogOut className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Logout?</h3>
            <p className="text-gray-400 text-sm mb-6">Apakah Anda yakin ingin keluar dari dashboard?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setLogoutConfirm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-medium text-sm hover:bg-red-600 transition-colors cursor-pointer disabled:opacity-50"
              >
                {loggingOut ? 'Logging out...' : 'Ya, Logout'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
