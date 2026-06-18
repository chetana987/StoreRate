import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api';

const validate = (form) => {
  const errs = [];
  if (form.name.length < 20 || form.name.length > 60) errs.push('Name must be 20-60 characters');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.push('Invalid email format');
  if (form.password.length < 8 || form.password.length > 16) errs.push('Password must be 8-16 characters');
  else if (!/[A-Z]/.test(form.password)) errs.push('Password must include an uppercase letter');
  else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) errs.push('Password must include a special character');
  if (form.address.length > 400) errs.push('Address must not exceed 400 characters');
  return errs;
};

function SortIcon({ active, order }) {
  if (!active) return <span style={{ color: '#cbd5e1', fontSize: 10 }}>⇅</span>;
  return <span style={{ fontSize: 12 }}>{order === 'asc' ? '▲' : '▼'}</span>;
}

function SortHeader({ label, field, sortBy, sortOrder, onSort }) {
  return (
    <th className="sortable" onClick={() => onSort(field)}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label} <SortIcon active={sortBy === field} order={sortOrder} />
      </span>
    </th>
  );
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'normal' });
  const [selected, setSelected] = useState(null);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const fetchUsers = () => {
    setLoading(true);
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    if (sortBy) { params.sortBy = sortBy; params.sortOrder = sortOrder; }
    api.get('/admin/users', { params }).then(res => setUsers(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [sortBy, sortOrder]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const search = () => fetchUsers();

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (errs.length) { toast.error(errs.join('; ')); return; }
    try {
      await api.post('/admin/users', form);
      toast.success('User created successfully');
      setShowForm(false);
      setForm({ name: '', email: '', password: '', address: '', role: 'normal' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const viewDetail = async (id) => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setSelected(res.data);
    } catch { toast.error('Error fetching user details'); }
  };

  const roleBadge = (role) => {
    const cls = role === 'admin' ? 'badge-admin' : role === 'store_owner' ? 'badge-store_owner' : 'badge-normal';
    const label = role === 'store_owner' ? 'Store Owner' : role.charAt(0).toUpperCase() + role.slice(1);
    return <span className={`badge ${cls}`}>{label}</span>;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>👥 Manage Users</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>New User</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Name (20-60 chars)</label>
                <input className="form-input" name="name" placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email</label>
                <input className="form-input" type="email" name="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Password</label>
                <input className="form-input" type="password" name="password" placeholder="8-16, 1 upper, 1 special" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Address (max 400)</label>
                <input className="form-input" name="address" placeholder="Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 16, alignItems: 'end' }}>
              <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                <label className="form-label">Role</label>
                <select className="form-select" name="role" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="normal">Normal User</option>
                  <option value="admin">Admin</option>
                  <option value="store_owner">Store Owner</option>
                </select>
              </div>
              <button type="submit" className="btn btn-success" style={{ marginTop: 21 }}>Create User</button>
            </div>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <input className="form-input" name="name" placeholder="Filter by Name" value={filters.name} onChange={handleFilter} />
        <input className="form-input" name="email" placeholder="Filter by Email" value={filters.email} onChange={handleFilter} />
        <input className="form-input" name="address" placeholder="Filter by Address" value={filters.address} onChange={handleFilter} />
        <select className="form-select" name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="normal">Normal User</option>
          <option value="store_owner">Store Owner</option>
        </select>
        <button className="btn btn-primary btn-sm" onClick={search}>Search</button>
      </div>

      {loading && (
        <div className="loading-page" style={{ minHeight: 200 }}>
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      )}

      {!loading && <div className="table-container">
        <table>
          <thead>
            <tr>
              <SortHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <SortHeader label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <SortHeader label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <SortHeader label="Role" field="role" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <th style={{ textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--text-light)' }}>No users found</td></tr>
            )}
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.address}</td>
                <td>{roleBadge(u.role)}</td>
                <td style={{ textAlign: 'center' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => viewDetail(u.id)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>👤 User Details</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <div><strong>Name:</strong> {selected.name}</div>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Address:</strong> {selected.address}</div>
              <div><strong>Role:</strong> {roleBadge(selected.role)}</div>
              {selected.rating && <div><strong>Rating:</strong> {selected.rating}</div>}
            </div>
            <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
