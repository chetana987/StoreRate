import { useState, useEffect } from 'react';
import api from '../api';

export default function MyRatings() {
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/ratings/my').then(res => setRatings(res.data)).finally(() => setLoading(false));
  }, []);

  const renderStars = (rating) => {
    return (
      <span className="stars" style={{ fontSize: 20 }}>
        {[1,2,3,4,5].map(i => (i <= rating ? '★' : '☆')).join('')}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner"></div>
        <p>Loading ratings...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">⭐ My Ratings</h1>

      {ratings.length === 0 && (
        <div className="empty-state">
          <h3>No ratings yet</h3>
          <p>Browse stores and submit your first rating!</p>
        </div>
      )}

      <div className="store-grid">
        {ratings.map(r => (
          <div key={r.id} className="store-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <h3 style={{ marginBottom: 4 }}>{r.Store?.name || `Store #${r.storeId}`}</h3>
                <div style={{ fontSize: 13, color: 'var(--text-light)' }}>
                  Submitted on {new Date(r.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 2 }}>Your Rating</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)' }}>{r.rating}</div>
                <div style={{ fontSize: 11, color: 'var(--text-lighter)' }}>/ 5</div>
              </div>
            </div>
            <div style={{ marginTop: 8 }}>{renderStars(r.rating)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
