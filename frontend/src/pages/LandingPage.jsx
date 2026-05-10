import React from 'react'
import { useNavigate } from 'react-router-dom'
import { GraduationCap, Briefcase, GraduationCap as StudentIcon, Presentation as FacultyIcon } from 'lucide-react'
import './LandingPage.css'

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <div className="landing-hero">
        <h1 className="landing-title">
          Online Examination System
        </h1>
        <p className="landing-subtitle">
          A secure, scalable and distributed platform for modern educational evaluations.
        </p>
      </div>

      <div className="role-grid">
        <div className="role-option" onClick={() => navigate('/student/login')}>
          <div className="role-icon-wrapper">
            <StudentIcon size={48} strokeWidth={1.5} />
          </div>
          <h2 className="role-name">Student</h2>
          <p className="role-desc"> Access your examinations, view instructions, and submit your answers securely.</p>
          <button className="role-btn">
            Student Portal
          </button>
        </div>

        <div className="role-option" onClick={() => navigate('/faculty/login')}>
          <div className="role-icon-wrapper">
            <FacultyIcon size={48} strokeWidth={1.5} />
          </div>
          <h2 className="role-name">Faculty</h2>
          <p className="role-desc"> Create exams, manage question banks, and monitor student progress in real-time.</p>
          <button className="role-btn">
            Faculty Portal
          </button>
        </div>
      </div>
    </div>
  )
}

export default LandingPage
