import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, Clock, AlertCircle, ArrowRight, BookOpen } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await api.get(`/exams/student/${user.rollNumber}`);
        setExams(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchExams();
  }, [user.rollNumber]);

  return (
    <div className="bg-light min-h-screen">
      <Navbar role="student" />
      
      <div className="dashboard-container">
        <h1 className="title">Welcome, {user.name}</h1>
        <p className="subtitle">View and attempt your assigned examinations.</p>

        <div className="exam-grid">
          {exams.length === 0 ? (
            <div className="exam-card" style={{ textAlign: 'center', padding: '4rem' }}>
              <BookOpen size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
              <p style={{ color: '#64748b' }}>No exams assigned yet. Check back later!</p>
            </div>
          ) : (
            exams.map(exam => {
              const now = new Date();
              const startTime = new Date(exam.start_time);
              const endTime = new Date(exam.end_time);
              const isActive = now >= startTime && now <= endTime;
              const isUpcoming = now < startTime;
              const isOver = now > endTime;

              return (
                <div key={exam._id} className="exam-card" style={{ borderLeft: `6px solid ${isActive ? '#22c55e' : (isUpcoming ? '#f59e0b' : '#94a3b8')}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>{exam.title}</h3>
                      <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{exam.description}</p>
                    </div>
                    <span className={`status-badge ${isActive ? 'status-active' : (isUpcoming ? 'status-upcoming' : 'status-finished')}`}>
                      {isActive ? 'Active Now' : (isUpcoming ? 'Upcoming' : 'Closed')}
                    </span>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                      <Calendar size={16} /> Starts: {startTime.toLocaleString()}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                      <Clock size={16} /> Duration: {exam.duration} mins
                    </div>
                  </div>

                  {isUpcoming ? (
                    <div style={{ padding: '0.75rem', background: '#fffbeb', color: '#b45309', borderRadius: '12px', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <AlertCircle size={16} /> Available to start at {startTime.toLocaleTimeString()}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button 
                        className="auth-submit-btn" 
                        style={{ marginTop: 0, padding: '0.8rem', opacity: isOver ? 0.6 : 1, flex: 2 }}
                        disabled={false}
                        onClick={() => navigate(`/student/exam/${exam.exam_id || exam._id}`)}
                      >
                        {isOver ? 'View Result & Chat' : 'Start Examination'}
                      </button>
                      <button 
                        className="logout-btn" 
                        style={{ border: '1px solid #e2e8f0', background: 'white', color: '#4f46e5', marginTop: 0, flex: 1 }}
                        onClick={() => navigate(`/student/exam/${exam.exam_id || exam._id}`)}
                      >
                        Chat Portal
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard
