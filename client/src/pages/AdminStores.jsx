import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api';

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

const STORE_SUGGESTIONS = ['Reliance Fresh', 'D-Mart', 'Star Bazaar', 'Croma', 'More', 'Big Bazaar', 'Amazon Fresh', 'Flipkart', 'Vishal Mega Mart'];

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const fetchStores = () => {
    setLoading(true);
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
    if (sortBy) { params.sortBy = sortBy; params.sortOrder = sortOrder; }
    api.get('/admin/stores', { params }).then(res => setStores(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchStores(); }, [sortBy, sortOrder]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.ownerId) payload.ownerId = null;
      await api.post('/admin/stores', payload);
      toast.success('Store created successfully');
      setShowForm(false);
      setForm({ name: '', email: '', address: '', ownerId: '' });
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    const num = parseFloat(rating);
    return (
      <span className="stars">
        {[1,2,3,4,5].map(i => (i <= Math.round(num) ? '★' : '☆')).join('')}
        <span style={{ color: 'var(--text-light)', marginLeft: 4, fontSize: 12 }}>{rating}</span>
      </span>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="page-title" style={{ marginBottom: 0 }}>🏪 Manage Stores</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Store'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>New Store</h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Store Name</label>
                <input className="form-input" name="name" list="store-suggestions" placeholder="e.g. Reliance Fresh" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                <datalist id="store-suggestions">
                  {STORE_SUGGESTIONS.map(s => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Store Email</label>
                <input className="form-input" type="email" name="email" placeholder="store@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Address</label>
                <input className="form-input" name="address" placeholder="Store Address" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Owner ID (optional)</label>
                <input className="form-input" name="ownerId" placeholder="Owner ID" value={form.ownerId} onChange={e => setForm({...form, ownerId: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-success" style={{ marginTop: 16 }}>Create Store</button>
          </form>
        </div>
      )}

      <div className="filter-bar">
        <input className="form-input" name="name" placeholder="Filter by Name" value={filters.name} onChange={handleFilter} />
        <input className="form-input" name="email" placeholder="Filter by Email" value={filters.email} onChange={handleFilter} />
        <input className="form-input" name="address" placeholder="Filter by Address" value={filters.address} onChange={handleFilter} />
        <button className="btn btn-primary btn-sm" onClick={fetchStores}>Search</button>
      </div>

      {loading && (
        <div className="loading-page" style={{ minHeight: 200 }}>
          <div className="spinner"></div>
          <p>Loading stores...</p>
        </div>
      )}

      {!loading && <div className="table-container">
        <table>
          <thead>
            <tr>
              <SortHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <SortHeader label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <SortHeader label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {stores.length === 0 && (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 32, color: 'var(--text-light)' }}>No stores found</td></tr>
            )}
            {stores.map(s => (
              <tr key={s.id}>
                <td style={{ fontWeight: 500 }}>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.address}</td>
                <td>{s.rating ? renderStars(s.rating) : <span style={{ color: 'var(--text-lighter)', fontSize: 13 }}>No ratings</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
    </div>
  );
}
