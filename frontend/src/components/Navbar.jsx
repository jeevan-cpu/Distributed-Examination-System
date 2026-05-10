import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, User, Server } from 'lucide-react'
import api from '../utils/api'

const Navbar = ({ role }) => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [serverInfo, setServerInfo] = useState({ id: '...', ip: '...' });

  useEffect(() => {
    const fetchServerInfo = async () => {
      try {
        const res = await api.get('/server-info');
        if (res.data) {
          setServerInfo({ 
            id: res.data.server_id || 'AWS-Node-Instance', 
            ip: res.data.ip?.replace('::ffff:', '') || 'Proxy' 
          });
        }
      } catch (err) {
        setServerInfo({ id: 'Offline', ip: 'Unknown' });
      }
    };
    fetchServerInfo();
  }, []);

  const logout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => navigate(`/${role}/dashboard`)}>
        ExamPro <span>{role === 'faculty' ? 'Faculty' : 'Student'}</span>
      </div>
      <div className="nav-links">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1px solid #dcfce7', background: '#f0fdf4', padding: '0.4rem 0.8rem', borderRadius: '12px', color: '#166534', fontSize: '0.75rem', fontWeight: 700 }}>
          <Server size={14} />
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }}></span>
          {serverInfo.id} | {serverInfo.ip}
        </div>
        <div className="nav-user">
          <User size={18} /> {user?.name}
        </div>
        <button onClick={logout} className="logout-btn">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </nav>
  )
}

export default Navbar
