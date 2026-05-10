import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Calendar, Clock, Users, ArrowRight } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const res = await api.get(`/exams/faculty/${user.facultyId}`);
        setExams(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchExams();
  }, [user.facultyId]);

  return (
    <div className="bg-light min-h-screen">
      <Navbar role="faculty" />
      
      <div className="dashboard-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
          <div>
            <h1 className="title">Faculty Dashboard</h1>
            <p className="subtitle">Manage your exams and student assignments.</p>
          </div>
          <button 
            className="auth-submit-btn" 
            style={{ width: 'auto', marginTop: 0, padding: '0.8rem 1.5rem' }}
            onClick={() => navigate('/faculty/create-exam')}
          >
            <Plus size={20} /> Create New Exam
          </button>
        </div>

        <div className="exam-grid">
          {exams.length === 0 ? (
            <div className="exam-card" style={{ textAlign: 'center', padding: '4rem' }}>
              <Calendar size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
              <p style={{ color: '#64748b' }}>No exams created yet. Start by creating one!</p>
            </div>
          ) : (
            exams.map(exam => (
              <div key={exam._id} className="exam-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>{exam.title}</h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{exam.description}</p>
                  </div>
                  <span className="status-badge status-active">Published</span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                    <Calendar size={16} /> {new Date(exam.startTime).toLocaleDateString()}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                    <Clock size={16} /> {exam.duration} mins
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                    <Users size={16} /> {exam.assignedStudents?.length || 0} Students
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button className="logout-btn" style={{ background: '#f1f5f9', color: '#475569', borderColor: '#e2e8f0', flex: 1 }}>
                    Edit Exam
                  </button>
                  <button 
                    className="auth-submit-btn" 
                    style={{ marginTop: 0, padding: '0.6rem', flex: 1 }}
                    onClick={() => navigate(`/faculty/exam/${exam.exam_id || exam._id}/results`)}
                  >
                    View Submissions <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default FacultyDashboard
