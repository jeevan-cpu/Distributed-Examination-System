import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Presentation as FacultyIcon, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import api from '../utils/api'
import './AuthPages.css'

const FacultySignup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ facultyId: '', name: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errorMessages = {};
    if (!formData.facultyId) {
      errorMessages.facultyId = 'Faculty ID is required.';
    } else if (!/^\d{5}$/.test(formData.facultyId)) {
      errorMessages.facultyId = 'Faculty ID must be exactly 5 digits.';
    }
    if (!formData.name) errorMessages.name = 'Full name is required.';
    if (!formData.password || formData.password.length < 6) {
      errorMessages.password = 'Password must be at least 6 characters.';
    }
    return errorMessages;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setErrors({});
    
    try {
      await api.post('/auth/faculty/signup', formData);
      alert('Faculty registration successful! Please log in.');
      navigate('/faculty/login');
    } catch (err) {
      setErrors({ server: err.response?.data?.message || 'Signup failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-blob auth-blob-1"></div>
      <div className="auth-blob auth-blob-2"></div>

      <div className="auth-wrapper">
        <div className="auth-header">
          <div className="auth-icon-circle">
            <FacultyIcon size={36} strokeWidth={1.5} />
          </div>
          <h1 className="auth-title">Faculty Signup</h1>
          <p className="auth-subtitle">Create your account to manage examinations.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {errors.server && (
            <div className="auth-form-error">
              <AlertCircle size={18} />
              {errors.server}
            </div>
          )}

          <div className="auth-form-group">
            <label className="auth-label">Faculty ID (5 Digits)</label>
            <input
              className="auth-input"
              placeholder="e.g. 54321"
              value={formData.facultyId}
              onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
              required
            />
            {errors.facultyId && <p style={{color: '#ef4444', fontSize: '0.75rem', marginTop: '0.4rem'}}>{errors.facultyId}</p>}
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Full Name</label>
            <input
              className="auth-input"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Password</label>
            <input
              type="password"
              className="auth-input"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
            {errors.password && <p style={{color: '#ef4444', fontSize: '0.75rem', marginTop: '0.4rem'}}>{errors.password}</p>}
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <>Register Faculty Account <CheckCircle2 size={20} /></>}
          </button>
        </form>

        <div className="auth-footer-text">
          Already have access? 
          <Link to="/faculty/login" className="auth-footer-link">Login here</Link>
        </div>
      </div>
    </div>
  )
}

export default FacultySignup
