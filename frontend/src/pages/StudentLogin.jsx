import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, ArrowRight, AlertCircle, Loader2 } from 'lucide-react'
import api from '../utils/api'
import './AuthPages.css'

const StudentLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ rollNumber: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.rollNumber || !formData.password) {
      setError('Please provide both roll number and password.');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/student/login', formData);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      alert('Welcome back, ' + response.data.user.name + '!');
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid Roll Number or Password.');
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
            <GraduationCap size={36} strokeWidth={1.5} />
          </div>
          <h1 className="auth-title">Student Login</h1>
          <p className="auth-subtitle">Sign in to access your examinations and results.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="auth-form-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          <div className="auth-form-group">
            <label className="auth-label">Roll Number</label>
            <input
              className="auth-input"
              placeholder="1602-23-737-xxx"
              value={formData.rollNumber}
              onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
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
            {loading ? <Loader2 className="animate-spin" /> : <>Log In <ArrowRight size={20} /></>}
          </button>
        </form>

        <div className="auth-footer-text">
          New to the system? 
          <Link to="/student/signup" className="auth-footer-link">Create an account</Link>
        </div>
      </div>
    </div>
  )
}

export default StudentLogin
