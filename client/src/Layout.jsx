import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import api from './api';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      await api.put('/auth/password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password updated successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setShowPasswordModal(false), 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating password');
    }
  };

  const roleLabel = { admin: 'Admin', normal: 'User', store_owner: 'Store Owner' };

  return (
    <div>
      <nav style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        height: 64,
        boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', textDecoration: 'none', marginRight: 32 }}>
          <span style={{ fontSize: 20 }}>⭐</span>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.5px' }}>StoreRate</span>
        </Link>

        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin/dashboard">Dashboard</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
              <NavLink to="/admin/stores">Stores</NavLink>
            </>
          )}
          {user?.role === 'normal' && (
            <>
              <NavLink to="/stores">Stores</NavLink>
              <NavLink to="/my-ratings">My Ratings</NavLink>
            </>
          )}
          {user?.role === 'store_owner' && (
            <>
              <NavLink to="/owner/dashboard">Dashboard</NavLink>
              <NavLink to="/stores">Stores</NavLink>
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#c7d2fe', fontSize: 14 }}>
            <span style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 600, fontSize: 14, color: '#fff'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div style={{ lineHeight: 1.3 }}>
              <div style={{ color: '#fff', fontWeight: 500, fontSize: 13 }}>{user?.name}</div>
              <div style={{ fontSize: 11, color: '#a5b4fc' }}>{roleLabel[user?.role]}</div>
            </div>
          </div>
          <button className="btn btn-ghost" style={{ color: '#c7d2fe' }} onClick={() => setShowPasswordModal(true)}>
            🔑
          </button>
          <button className="btn btn-ghost" style={{ color: '#fca5a5' }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
        <Outlet />
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '20px 24px',
        fontSize: 13,
        color: 'var(--text-lighter)',
        borderTop: '1px solid var(--border)',
        marginTop: 40,
      }}>
        © 2026 StoreRate. Chetana Mahajan. All rights reserved.
      </footer>

      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>🔑 Change Password</h3>
            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input type="password" className="form-input" value={pwForm.currentPassword} onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <input type="password" className="form-input" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword: e.target.value})} required />
                <div className="password-hint">8-16 chars, 1 uppercase, 1 special character</div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-input" value={pwForm.confirmPassword} onChange={e => setPwForm({...pwForm, confirmPassword: e.target.value})} required />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Update Password</button>
                <button type="button" className="btn btn-outline" onClick={() => { setShowPasswordModal(false); setPwMessage(''); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function NavLink({ to, children }) {
  return (
    <Link
      to={to}
      style={{
        color: '#c7d2fe',
        textDecoration: 'none',
        padding: '8px 14px',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 500,
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.1)'; e.target.style.color = '#fff'; }}
      onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#c7d2fe'; }}
    >
      {children}
    </Link>
  );
}
