import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardHome from '../pages/admin/DashboardHome';
import KostPage from '../pages/admin/KostPage';
import KamarPage from '../pages/admin/KamarPage';
import PemesananPage from '../pages/admin/PemesananPage';
import TagihanPage from '../pages/admin/TagihanPage';
import KomplainPage from '../pages/admin/KomplainPage';
import NotifikasiPage from '../pages/admin/NotifikasiPage';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="kost" element={<KostPage />} />
          <Route path="kamar" element={<KamarPage />} />
          <Route path="pemesanan" element={<PemesananPage />} />
          <Route path="tagihan" element={<TagihanPage />} />
          <Route path="komplain" element={<KomplainPage />} />
          <Route path="notifikasi" element={<NotifikasiPage />} />
        </Route>

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
