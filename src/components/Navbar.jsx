import { FiSearch, FiBell } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="relative w-80">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Cari sesuatu..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Notification Bell */}
          <button
            onClick={() => navigate('/dashboard/notifikasi')}
            className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <FiBell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
          </button>

          {/* User Avatar */}
          <div className="flex items-center gap-3 px-3 py-1.5">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-sm">
              {user.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-semibold text-gray-800">{user.name || 'Admin'}</p>
              <p className="text-xs text-gray-400">{user.role || 'admin'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
