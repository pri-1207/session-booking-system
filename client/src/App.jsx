import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ExpertListing from './pages/ExpertListing';
import ExpertDetail from './pages/ExpertDetail';
import BookingPage from './pages/BookingPage';
import MyBookings from './pages/MyBookings';
import ExpertDashboard from './pages/ExpertDashboard';

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to={user?.role === 'expert' ? '/dashboard' : '/'} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={user?.role === 'expert' ? '/dashboard' : '/'} /> : <Register />} />

      <Route path="/" element={<ProtectedRoute allowedRoles={['customer']}><ExpertListing /></ProtectedRoute>} />
      <Route path="/experts/:id" element={<ProtectedRoute allowedRoles={['customer']}><ExpertDetail /></ProtectedRoute>} />
      <Route path="/book/:id" element={<ProtectedRoute allowedRoles={['customer']}><BookingPage /></ProtectedRoute>} />
      <Route path="/my-bookings" element={<ProtectedRoute allowedRoles={['customer']}><MyBookings /></ProtectedRoute>} />

      <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['expert']}><ExpertDashboard /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to={isAuthenticated ? (user?.role === 'expert' ? '/dashboard' : '/') : '/login'} />} />
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SocketProvider>
        <div className="app-layout">
          <Navbar />
          <AppRoutes />
        </div>
        <Toaster position="top-right" toastOptions={{
          duration: 3000,
          style: { background: '#fff', color: '#1a1a2e', border: '1px solid #e5e7eb', fontSize: '0.85rem', borderRadius: '10px' }
        }} />
      </SocketProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
