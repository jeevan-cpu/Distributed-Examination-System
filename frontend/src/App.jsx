import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import StudentLogin from './pages/StudentLogin'
import StudentSignup from './pages/StudentSignup'
import FacultyLogin from './pages/FacultyLogin'
import FacultySignup from './pages/FacultySignup'
import StudentDashboard from './pages/StudentDashboard'
import FacultyDashboard from './pages/FacultyDashboard'
import CreateExam from './pages/CreateExam'
import ExamPortal from './pages/ExamPortal'
import FacultyResults from './pages/FacultyResults'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/signup" element={<StudentSignup />} />
        <Route path="/faculty/login" element={<FacultyLogin />} />
        <Route path="/faculty/signup" element={<FacultySignup />} />
        
        {/* Protected Routes (Dashboard & Exams) */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/faculty/dashboard" element={<FacultyDashboard />} />
        <Route path="/faculty/create-exam" element={<CreateExam />} />
        <Route path="/faculty/exam/:examId/results" element={<FacultyResults />} />
        <Route path="/student/exam/:examId" element={<ExamPortal />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  )
}

export default App
