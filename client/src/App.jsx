import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';
import Stores from './pages/Stores';
import MyRatings from './pages/MyRatings';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import Layout from './Layout';

function LoadingScreen() {
  return (
    <div className="loading-page">
      <div className="spinner"></div>
      <p>Loading...</p>
    </div>
  );
}

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/stores'} />;
  return children;
}

function Home() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'store_owner') return <Navigate to="/owner/dashboard" />;
  return <Navigate to="/stores" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Toaster position="top-right" toastOptions={{ duration: 3000, style: { fontSize: 14, borderRadius: 8 } }} />
        <AuthProvider>
          <div className="app-main">
            <Routes>
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
              <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route index element={<Home />} />
                <Route path="admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
                <Route path="admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
                <Route path="admin/stores" element={<ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>} />
                <Route path="stores" element={<ProtectedRoute roles={['normal', 'store_owner', 'admin']}><Stores /></ProtectedRoute>} />
                <Route path="my-ratings" element={<ProtectedRoute roles={['normal', 'admin']}><MyRatings /></ProtectedRoute>} />
                <Route path="owner/dashboard" element={<ProtectedRoute roles={['store_owner']}><StoreOwnerDashboard /></ProtectedRoute>} />
              </Route>
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </AuthProvider>
        <footer className="app-footer">
          © 2026 StoreRate. Chetana Mahajan. All rights reserved.
        </footer>
      </div>
    </BrowserRouter>
  );
}
