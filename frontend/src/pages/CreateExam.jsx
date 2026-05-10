import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, Users, Save, X, CheckCircle2, ChevronRight, GraduationCap } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/Navbar'

const CreateExam = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    duration: 30,
    questions: [],
    assignedStudents: []
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get('/exams/students');
        setStudents(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchStudents();
  }, []);

  const addQuestion = () => {
    setExamData({
      ...examData,
      questions: [...examData.questions, { question_text: '', options: ['', '', '', ''], correct_answer: '' }]
    });
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...examData.questions];
    updatedQuestions[index][field] = value;
    setExamData({ ...examData, questions: updatedQuestions });
  };

  const updateOption = (qIndex, oIndex, value) => {
    const updatedQuestions = [...examData.questions];
    updatedQuestions[qIndex].options[oIndex] = value;
    setExamData({ ...examData, questions: updatedQuestions });
  };

  const removeQuestion = (index) => {
    setExamData({
      ...examData,
      questions: examData.questions.filter((_, i) => i !== index)
    });
  };

  const handleStudentSelect = (rollNumber) => {
    const updated = examData.assignedStudents.includes(rollNumber)
      ? examData.assignedStudents.filter(id => id !== rollNumber)
      : [...examData.assignedStudents, rollNumber];
    setExamData({ ...examData, assignedStudents: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (examData.questions.length === 0) {
      alert('Please add at least one question.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/exams/create', examData);
      alert('Exam created and published successfully!');
      navigate('/faculty/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create exam.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-light min-h-screen">
      <Navbar role="faculty" />
      
      <div className="dashboard-container" style={{ maxWidth: '1000px' }}>
        <h1 className="title">Create New Examination</h1>
        <p className="subtitle">Design your exam, add questions and assign students.</p>

        <form onSubmit={handleSubmit}>
          {/* Exam Details */}
          <div className="exam-card">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>General Details</h3>
            <div className="auth-form-group">
              <label className="auth-label">Exam Title</label>
              <input 
                className="auth-input" 
                placeholder="Final Semester Exam - DS"
                value={examData.title}
                onChange={(e) => setExamData({...examData, title: e.target.value})}
                required
              />
            </div>
            <div className="auth-form-group">
              <label className="auth-label">Description</label>
              <textarea 
                className="auth-input" 
                style={{ height: '100px', resize: 'none' }}
                placeholder="Optional description of the exam rules or syllabus."
                value={examData.description}
                onChange={(e) => setExamData({...examData, description: e.target.value})}
              ></textarea>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="auth-form-group">
                <label className="auth-label">Start Time</label>
                <input 
                  type="datetime-local" 
                  className="auth-input" 
                  value={examData.start_time}
                  onChange={(e) => setExamData({...examData, start_time: e.target.value})}
                  required 
                />
              </div>
              <div className="auth-form-group">
                <label className="auth-label">End Time</label>
                <input 
                  type="datetime-local" 
                  className="auth-input" 
                  value={examData.end_time}
                  onChange={(e) => setExamData({...examData, end_time: e.target.value})}
                  required 
                />
              </div>
              <div className="auth-form-group">
                <label className="auth-label">Duration (Minutes)</label>
                <input 
                  type="number" 
                  className="auth-input" 
                  value={examData.duration}
                  onChange={(e) => setExamData({...examData, duration: e.target.value})}
                  required 
                />
              </div>
            </div>
          </div>

          {/* Question Creation */}
          <div className="exam-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Questions ({examData.questions.length})</h3>
              <button type="button" onClick={addQuestion} className="logout-btn" style={{ color: '#4f46e5', borderColor: '#4f46e5', background: '#f5f3ff' }}>
                <Plus size={18} /> Add Question
              </button>
            </div>

            {examData.questions.map((q, qIndex) => (
              <div key={qIndex} style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '16px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <label className="auth-label">Question {qIndex + 1}</label>
                    <input 
                      className="auth-input" 
                      placeholder="Enter your question here..."
                      value={q.question_text}
                      onChange={(e) => updateQuestion(qIndex, 'question_text', e.target.value)}
                      required
                    />
                  </div>
                  <button type="button" onClick={() => removeQuestion(qIndex)} className="logout-btn" style={{ height: '48px', marginTop: '1.8rem', padding: '0 0.75rem' }}>
                    <Trash2 size={20} />
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {q.options.map((opt, oIndex) => (
                    <div key={oIndex}>
                      <label className="auth-label">Option {oIndex + 1}</label>
                      <input 
                        className="auth-input" 
                        placeholder={`Option ${oIndex + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                        required
                      />
                    </div>
                  ))}
                </div>

                <div className="auth-form-group" style={{ marginTop: '1rem' }}>
                  <label className="auth-label">Correct Answer</label>
                  <select 
                    className="auth-input"
                    value={q.correct_answer}
                    onChange={(e) => updateQuestion(qIndex, 'correct_answer', e.target.value)}
                    required
                  >
                    <option value="">Select correct answer</option>
                    {q.options.map((opt, idx) => opt && (
                      <option key={idx} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Student Selection */}
          <div className="exam-card">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Assign Students</h3>
            <p className="subtitle" style={{ marginBottom: '1.5rem' }}>Select which students can view and attempt this exam.</p>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '16px' }}>
              {students.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>No students registered yet.</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                  {students.map(student => (
                    <div 
                      key={student.roll_number} 
                      onClick={() => handleStudentSelect(student.roll_number)}
                      style={{ 
                        padding: '1rem', 
                        borderRadius: '12px', 
                        border: '1px solid',
                        borderColor: examData.assignedStudents.includes(student.roll_number) ? '#4f46e5' : '#e2e8f0',
                        background: examData.assignedStudents.includes(student.roll_number) ? '#f5f3ff' : 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center' }}>
                          <GraduationCap size={16} />
                        </div>
                        <div>
                          <p style={{ fontSize: '0.875rem', fontWeight: 700 }}>{student.name}</p>
                          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{student.roll_number}</p>
                        </div>
                      </div>
                      {examData.assignedStudents.includes(student.roll_number) && (
                        <CheckCircle2 size={18} style={{ color: '#4f46e5' }} />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginBottom: '4rem' }}>
            <button type="button" onClick={() => navigate(-1)} className="logout-btn" style={{ width: 'auto', padding: '0.8rem 2rem' }}>
              Discard
            </button>
            <button type="submit" className="auth-submit-btn" style={{ width: 'auto', marginTop: 0, padding: '0.8rem 3rem' }} disabled={loading}>
              <Save size={20} /> {loading ? 'Saving...' : 'Publish Exam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateExam
