import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, XCircle, FileText, User, ArrowLeft, MessageSquare } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import ChatModule from '../components/ChatModule'

const FacultyResults = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [examRes, subRes] = await Promise.all([
          api.get(`/exams/faculty/${JSON.parse(localStorage.getItem('user')).facultyId}`),
          api.get(`/exams/${examId}/submissions`)
        ]);
        const currentExam = examRes.data.find(e => (e.exam_id || e._id).toString() === examId.toString());
        setExam(currentExam);
        setSubmissions(subRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [examId]);

  const calculateScore = (answers) => {
    let score = 0;
    answers.forEach(ans => {
      const question = exam.questions.find(q => (q.question_id || q._id).toString() === ans.questionId.toString());
      if (question && question.correct_answer === ans.selectedAnswer) {
        score++;
      }
    });
    return score;
  };

  if (loading) return <div>Loading results...</div>;

  return (
    <div className="bg-light min-h-screen">
      <Navbar role="faculty" />
      
      <div className="dashboard-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', cursor: 'pointer', color: '#4f46e5' }} onClick={() => navigate(-1)}>
              <ArrowLeft size={18} /> Back to Dashboard
            </div>
            <h1 className="title">{exam?.title} - Submissions</h1>
            <p className="subtitle">View and evaluate student performance for this examination.</p>
          </div>
          
          <button 
            className="logout-btn" 
            style={{ color: '#4f46e5', borderColor: '#4f46e5', background: '#f5f3ff' }}
            onClick={() => setIsChatOpen(!isChatOpen)}
          >
            <MessageSquare size={18} /> {isChatOpen ? 'Hide Chat' : 'Open Exam Chat'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '2rem' }}>
          <div style={{ flex: isChatOpen ? 0.6 : 1 }}>
            {submissions.length === 0 ? (
              <div className="exam-card" style={{ textAlign: 'center', padding: '4rem' }}>
                <FileText size={48} style={{ color: '#cbd5e1', marginBottom: '1rem' }} />
                <p style={{ color: '#64748b' }}>No submissions yet for this exam.</p>
              </div>
            ) : (
              submissions.map((sub, index) => (
                <div key={index} className="exam-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <User size={20} />
                      </div>
                      <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Roll No: {sub.student_roll_number}</h4>
                        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Submitted at {new Date(sub.submitted_at || sub.submittedAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#4f46e5' }}>
                        {calculateScore(sub.answers)} / {exam?.questions.length}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#64748b' }}>SCORE</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {isChatOpen && (
            <div style={{ flex: 0.4, height: '600px', borderRadius: '24px', overflow: 'hidden', border: '1px solid #e2e8f0', background: 'white' }}>
              <ChatModule examId={examId} onClose={() => setIsChatOpen(false)} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default FacultyResults
