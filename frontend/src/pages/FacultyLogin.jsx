import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Presentation as FacultyIcon, ArrowRight, AlertCircle, Loader2 } from 'lucide-react'
import api from '../utils/api'
import './AuthPages.css'

const FacultyLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ facultyId: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.facultyId || !formData.password) {
      setError('Please provide your ID and Password.');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/faculty/login', formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      alert('Welcome back, Faculty member!');
      navigate('/faculty/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Credentials.');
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
          <h1 className="auth-title">Faculty Login</h1>
          <p className="auth-subtitle">Welcome back. Please sign in to manage your exams.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="auth-form-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="auth-form-group">
            <label className="auth-label">Faculty ID</label>
            <input
              className="auth-input"
              placeholder="e.g. 10245"
              value={formData.facultyId}
              onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
              required
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Password</label>
            <input
              type="password"
              className="auth-input"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <>Access Dashboard <ArrowRight size={20} /></>}
          </button>
        </form>

        <div className="auth-footer-text">
          Don't have access? 
          <Link to="/faculty/signup" className="auth-footer-link">Apply for Portal Access</Link>
        </div>
      </div>
    </div>
  )
}

export default FacultyLogin
