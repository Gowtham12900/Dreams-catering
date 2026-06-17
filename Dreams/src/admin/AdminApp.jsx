import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import AdminLayout from './components/AdminLayout';
import PrivateRoute from './components/PrivateRoute';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';

import GalleryPage from './pages/GalleryPage';

import AnbuThanamManagement from './pages/AnbuThanamManagement';
import TestimonialsPage from './pages/TestimonialsPage';
import EnquiriesPage from './pages/EnquiriesPage';
import SettingsPage from './pages/SettingsPage';
import { Toaster } from 'react-hot-toast';

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Toaster position="top-right" />
      <Routes>
        <Route path="login" element={<AdminLogin />} />
        
        <Route element={<PrivateRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="gallery" element={<GalleryPage />} />

            <Route path="anbu-thanam" element={<AnbuThanamManagement />} />
            <Route path="testimonials" element={<TestimonialsPage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
