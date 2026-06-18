import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRatings, setSelectedRatings] = useState({});
  const [userRatings, setUserRatings] = useState({});
  const [searchName, setSearchName] = useState('');
  const [searchAddress, setSearchAddress] = useState('');
  const [searchUser, setSearchUser] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const { user } = useAuth();

  const fetchStores = useCallback(async () => {
    setLoading(true);
    const params = {};
    if (searchName) params.name = searchName;
    if (searchAddress) params.address = searchAddress;
    if (searchUser) params.user = searchUser;
    if (sortBy) { params.sortBy = sortBy; params.sortOrder = sortOrder; }
    try {
      const res = await api.get('/stores', { params });
      setStores(res.data);
    } finally {
      setLoading(false);
    }
  }, [searchName, searchAddress, searchUser, sortBy, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  useEffect(() => {
    if (user?.role === 'normal') {
      api.get('/ratings/my').then(res => {
        const map = {};
        res.data.forEach(r => { map[r.storeId] = r.rating; });
        setUserRatings(map);
      });
    }
  }, []);

  const submitRating = async (storeId) => {
    const rating = selectedRatings[storeId];
    if (!rating || rating < 1 || rating > 5) {
      toast.error('Please select a rating between 1 and 5');
      return;
    }
    try {
      await api.post('/ratings', { storeId, rating: Number(rating) });
      toast.success('Rating submitted successfully! ⭐');
      setUserRatings(prev => ({ ...prev, [storeId]: Number(rating) }));
      fetchStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting rating');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores();
  };

  const handleSortToggle = (field) => {
    if (sortBy === field) {
      if (sortOrder === 'asc') setSortOrder('desc');
      else { setSortBy(''); setSortOrder('asc'); }
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    const num = parseFloat(rating);
    return (
      <span className="stars">
        {[1,2,3,4,5].map(i => (i <= Math.round(num) ? '★' : '☆')).join('')}
        <span style={{ color: 'var(--text-light)', marginLeft: 6, fontSize: 14, fontWeight: 500 }}>{rating} / 5</span>
      </span>
    );
  };

  const renderUserStars = (rating) => {
    return (
      <span className="stars" style={{ fontSize: 18 }}>
        {[1,2,3,4,5].map(i => (i <= rating ? '★' : '☆')).join('')}
      </span>
    );
  };

  if (loading && stores.length === 0) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p>Loading stores...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">🏪 All Stores</h1>

      <div className="card" style={{ marginBottom: 24 }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 180 }}>
              <label className="form-label">Search by Name</label>
              <input className="form-input" placeholder="Store name..." value={searchName} onChange={e => setSearchName(e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 180 }}>
              <label className="form-label">Search by Address</label>
              <input className="form-input" placeholder="Address..." value={searchAddress} onChange={e => setSearchAddress(e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 180 }}>
              <label className="form-label">Search by User</label>
              <input className="form-input" placeholder="Owner name..." value={searchUser} onChange={e => setSearchUser(e.target.value)} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Sort</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <select className="form-select" value={sortBy} onChange={e => handleSortToggle(e.target.value)} style={{ minWidth: 120 }}>
                  <option value="">None</option>
                  <option value="name">Name</option>
                  <option value="email">Email</option>
                  <option value="address">Address</option>
                </select>
                {sortBy && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                    {sortOrder === 'asc' ? '▲' : '▼'}
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'end', paddingBottom: 1 }}>
              <button type="submit" className="btn btn-primary">Search</button>
              <button type="button" className="btn btn-outline" onClick={() => { setSearchName(''); setSearchAddress(''); setSearchUser(''); setSortBy(''); setSortOrder('asc'); }}>
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      {stores.length === 0 && !loading && (
        <div className="empty-state">
          <h3>No stores found</h3>
          <p>Try adjusting your search or filters.</p>
        </div>
      )}

      {loading && stores.length > 0 && (
        <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-light)' }}>
          <div className="spinner" style={{ width: 24, height: 24 }}></div>
        </div>
      )}

      <div className="store-grid">
        {stores.map(store => (
          <div key={store.id} className="store-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <h3>{store.name}</h3>
                <div className="store-meta">
                  <span>📍 {store.address}</span>
                  <span>📧 {store.email}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right', minWidth: 80 }}>
                <div style={{ fontSize: 12, color: 'var(--text-light)' }}>Overall</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--accent)' }}>{store.rating || '—'}</div>
              </div>
            </div>

            <div style={{ marginTop: 8 }}>
              {store.rating ? renderStars(store.rating) : <span style={{ color: 'var(--text-lighter)', fontSize: 13 }}>No ratings yet</span>}
            </div>

            {user?.role === 'normal' && (
              <div className="rating-section">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    {userRatings[store.id] ? 'Your rating:' : 'Rate this store:'}
                  </span>
                  {userRatings[store.id] && renderUserStars(userRatings[store.id])}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flex: 1 }}>
                  <select
                    className="form-select"
                    value={selectedRatings[store.id] || ''}
                    onChange={e => setSelectedRatings(prev => ({ ...prev, [store.id]: e.target.value }))}
                    style={{ width: 140 }}
                  >
                    <option value="">— Select —</option>
                    {[1,2,3,4,5].map(n => (
                      <option key={n} value={n}>{'★'.repeat(n)}{'☆'.repeat(5-n)} ({n})</option>
                    ))}
                  </select>
                  <button className={`btn ${userRatings[store.id] ? 'btn-outline' : 'btn-primary'} btn-sm`} onClick={() => submitRating(store.id)}>
                    {userRatings[store.id] ? 'Update' : 'Submit'}
                  </button>
                  {userRatings[store.id] && (
                    <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 500 }}>
                      ✓ {userRatings[store.id]}/5
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
