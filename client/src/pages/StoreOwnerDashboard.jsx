import { useState, useEffect } from 'react';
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

export default function StoreOwnerDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const fetchDashboard = () => {
    setLoading(true);
    api.get('/stores/owner/dashboard').then(res => setStores(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    const num = parseFloat(rating);
    return (
      <span className="stars">
        {[1,2,3,4,5].map(i => (i <= Math.round(num) ? '★' : '☆')).join('')}
        <span style={{ color: 'var(--text-light)', marginLeft: 6, fontSize: 14 }}>{rating} / 5</span>
      </span>
    );
  };

  return (
    <div>
      <h1 className="page-title">🏬 Store Owner Dashboard</h1>

      {loading && (
        <div className="loading-page">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      )}

      {!loading && stores.length === 0 && (
        <div className="empty-state">
          <h3>No stores yet</h3>
          <p>You don't own any stores. Contact an admin to assign stores to you.</p>
        </div>
      )}

      {!loading && stores.map(store => (
        <div key={store.id} className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{store.name}</h3>
              <div className="store-meta" style={{ color: 'var(--text-light)', fontSize: 14 }}>
                <span>📧 {store.email}</span>
                <span>📍 {store.address}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 2 }}>Average Rating</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)' }}>
                {store.averageRating || '—'}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-light)' }}>
                {store.totalRatings} rating{store.totalRatings !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              ⭐ Average Rating {renderStars(store.averageRating)}
            </div>
          </div>

          {store.users && store.users.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>👥 Users who rated this store</h4>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <SortHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                      <SortHeader label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                      <SortHeader label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                      <SortHeader label="Rating" field="rating" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                    </tr>
                  </thead>
                  <tbody>
                    {store.users.map(u => (
                      <tr key={u.userId}>
                        <td style={{ fontWeight: 500 }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.address}</td>
                        <td>
                          <span className="stars">{Array(Math.round(u.rating)).fill('★').join('')}{Array(5 - Math.round(u.rating)).fill('☆').join('')}</span>
                          <span style={{ marginLeft: 4, fontSize: 13, color: 'var(--text-light)' }}>({u.rating}/5)</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {store.users && store.users.length === 0 && (
            <div style={{ marginTop: 12, padding: '12px 16px', background: '#fef3c7', borderRadius: 8, fontSize: 14, color: '#92400e' }}>
              ⏳ No ratings yet for this store.
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
