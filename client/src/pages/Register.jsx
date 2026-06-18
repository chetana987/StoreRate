import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (errs.length) return;
    setSubmitting(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div style={{ position: 'absolute', top: 24, left: 32, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 24 }}>⭐</span>
        <span style={{ fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>StoreRate</span>
      </div>
      <div className="auth-card">
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 48 }}>⭐</span>
        </div>
        <h2 style={{ textAlign: 'center' }}>Create Account</h2>
        <p className="auth-subtitle" style={{ textAlign: 'center' }}>Join StoreRate today</p>
        {errors.length > 0 && errors.map((e, i) => (
          <div key={i} className="alert alert-error">{e}</div>
        ))}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name (20-60 characters)</label>
            <input name="name" className="form-input" placeholder="Chetana Mahajan" value={form.name} onChange={handleChange} required disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" name="email" className="form-input" placeholder="chetana@gmail.com" value={form.email} onChange={handleChange} required disabled={submitting} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className="form-input" placeholder="8-16 chars, 1 uppercase, 1 special" value={form.password} onChange={handleChange} required disabled={submitting} />
            <div className="password-hint">8-16 characters with at least one uppercase letter and one special character</div>
          </div>
          <div className="form-group">
            <label className="form-label">Address (max 400 characters)</label>
            <input name="address" className="form-input" placeholder="123 Main Street, City" value={form.address} onChange={handleChange} required disabled={submitting} />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Creating account...</> : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
