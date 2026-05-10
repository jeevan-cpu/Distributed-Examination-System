import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GraduationCap, UserCheck, AlertCircle, Loader2 } from 'lucide-react'
import api from '../utils/api'
import './AuthPages.css'

const DEPARTMENTS = [
  'Computer Science Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical & Electronics',
  'Mechanical Engineering',
  'Civil Engineering'
];

const StudentSignup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ rollNumber: '', name: '', department: '', phoneNumber: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    if (!formData.rollNumber || !formData.name || !formData.department || !formData.phoneNumber || !formData.password) {
      setErrors({ server: 'Please fill all required fields.' });
      return;
    }

    const rollPattern = /^1602-23-737-\d{3}$/;
    if (!rollPattern.test(formData.rollNumber)) {
      setErrors({ rollNumber: 'Format must be 1602-23-737-xxx' });
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/student/signup', formData);
      alert('Registration successful! Please log in.');
      navigate('/student/login');
    } catch (err) {
      console.error('Registration API Error:', err);
      const msg = err.response?.data?.message || err.message || 'Registration failed.';
      setErrors({ server: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-blob auth-blob-1"></div>
      <div className="auth-blob auth-blob-2"></div>

      <div className="auth-wrapper" style={{ maxWidth: '540px' }}>
        <div className="auth-header">
          <div className="auth-icon-circle">
            <GraduationCap size={36} strokeWidth={1.5} />
          </div>
          <h1 className="auth-title">Student Signup</h1>
          <p className="auth-subtitle">Create your student profile to start taking exams.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {errors.server && (
            <div className="auth-form-error">
              <AlertCircle size={18} />
              {errors.server}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="auth-form-group">
              <label className="auth-label">Roll Number</label>
              <input
                className="auth-input"
                placeholder="1602-23-737-xxx"
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                required
              />
              {errors.rollNumber && <p style={{color: '#ef4444', fontSize: '0.75rem', marginTop: '0.4rem'}}>{errors.rollNumber}</p>}
            </div>
            <div className="auth-form-group">
              <label className="auth-label">Full Name</label>
              <input
                className="auth-input"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Department</label>
            <select
              className="auth-input"
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              required
            >
              <option value="">Select Department</option>
              {DEPARTMENTS.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="auth-form-group">
              <label className="auth-label">Phone Number</label>
              <input
                className="auth-input"
                placeholder="+91 98765 43210"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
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
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" /> : <>Create Account <UserCheck size={20} /></>}
          </button>
        </form>

        <div className="auth-footer-text">
          Already registered? 
          <Link to="/student/login" className="auth-footer-link">Login here</Link>
        </div>
      </div>
    </div>
  )
}

export default StudentSignup
