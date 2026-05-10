import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Clock, Info, Save, Loader2, MessageSquare, CheckCircle, ArrowLeft } from 'lucide-react'
import api from '../utils/api'
import Navbar from '../components/Navbar'
import ChatModule from '../components/ChatModule'

const ExamPortal = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState(null);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    const fetchExamAndSubmission = async () => {
      try {
        const [examsRes, subRes] = await Promise.all([
          api.get(`/exams/student/${user.rollNumber || user.roll_number}`),
          api.get(`/exams/submission/${examId}`)
        ]);

        const currentExam = examsRes.data.find(e => (e.exam_id || e._id).toString() === examId.toString());
        if (!currentExam) {
          alert('Exam not found or not assigned.');
          navigate('/student/dashboard');
          return;
        }

        setExam(currentExam);
        setExistingSubmission(subRes.data);
        
        if (subRes.data) {
          setAnswers(subRes.data.answers);
        } else {
          setAnswers(currentExam.questions.map(q => ({ questionId: q.question_id || q._id, selectedAnswer: '' })));
          
          // Timer Logic (Only if not submitted)
          const endTime = new Date(currentExam.end_time || currentExam.endTime);
          const diff = Math.floor((endTime - new Date()) / 1000);
          setTimeLeft(Math.min(diff, currentExam.duration * 60));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchExamAndSubmission();
  }, [examId, user.rollNumber, navigate]);

  useEffect(() => {
    if (timeLeft === 0 && !existingSubmission) {
      handleSubmit();
      return;
    }
    if (timeLeft === null || existingSubmission) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, existingSubmission]);

  const handleAnswerSelect = (qIndex, value) => {
    if (existingSubmission) return;
    const updatedAnswers = [...answers];
    updatedAnswers[qIndex].selectedAnswer = value;
    setAnswers(updatedAnswers);
  };

  const handleSubmit = async () => {
    if (submitting || existingSubmission) return;
    setSubmitting(true);
    try {
      await api.post('/exams/submit', { examId, answers });
      alert('Examination submitted successfully!');
      navigate('/student/dashboard');
    } catch (err) {
      alert('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const calculateScore = () => {
    if (!existingSubmission || !exam) return 0;
    let score = 0;
    existingSubmission.answers.forEach(ans => {
      const q = exam.questions.find(quest => (quest.question_id || quest._id).toString() === ans.questionId.toString());
      if (q && q.correct_answer === ans.selectedAnswer) score++;
    });
    return score;
  };

  const formatTime = (seconds) => {
    if (seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="animate-spin text-primary" size={48} />
    </div>
  );

  return (
    <div className="min-h-screen bg-light">
      <Navbar role="student" />
      
      <div className="flex dashboard-container" style={{ position: 'relative', gap: '2rem' }}>
        {/* Main Content */}
        <div style={{ flex: 1 }}>
          {/* Header Card */}
          <div className="exam-card" style={{ position: 'sticky', top: '5rem', zIndex: 10, background: 'white', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#4f46e5', cursor: 'pointer' }} onClick={() => navigate('/student/dashboard')}>
                  <ArrowLeft size={16} /> Back
                </div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{exam?.title}</h2>
              </div>
              
              <div style={{ textAlign: 'right' }}>
                {existingSubmission ? (
                  <div style={{ padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '16px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534' }}>YOUR SCORE</p>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534' }}>
                      {calculateScore()} / {exam?.questions.length}
                    </div>
                  </div>
                ) : (
                  <>
                    <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#64748b', marginBottom: '0.25rem' }}>TIME REMAINING</p>
                    <div style={{ 
                      fontSize: '1.5rem', fontWeight: 800, 
                      color: timeLeft < 300 ? '#ef4444' : '#4f46e5',
                      padding: '0.5rem 1rem', background: timeLeft < 300 ? '#fef2f2' : '#f5f3ff',
                      borderRadius: '12px', border: '1px solid', borderColor: timeLeft < 300 ? '#fee2e2' : '#e0e7ff'
                    }}>
                      {formatTime(timeLeft)}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Question List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {exam?.questions.map((q, qIndex) => {
              const selected = answers.find(a => a.questionId === (q.question_id || q._id))?.selectedAnswer;
              const isCorrect = existingSubmission && selected === q.correct_answer;
              
              return (
                <div key={qIndex} className="exam-card">
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ 
                      width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#4f46e5'
                    }}>{qIndex + 1}</div>
                    <h4 style={{ fontSize: '1.125rem', fontWeight: 600, color: '#1e293b', flex: 1 }}>{q.question_text || q.questionText}</h4>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {q.options.map((option, oIndex) => {
                      const isSelected = selected === option;
                      let borderColor = isSelected ? '#4f46e5' : '#e2e8f0';
                      let bgColor = isSelected ? '#f5f3ff' : 'white';
                      
                      if (existingSubmission && isSelected) {
                        borderColor = isCorrect ? '#22c55e' : '#ef4444';
                        bgColor = isCorrect ? '#f0fdf4' : '#fef2f2';
                      }

                      return (
                        <div 
                          key={oIndex}
                          onClick={() => handleAnswerSelect(qIndex, option)}
                          style={{ 
                            padding: '1.25rem', borderRadius: '16px', border: '1px solid',
                            borderColor, background: bgColor,
                            cursor: existingSubmission ? 'default' : 'pointer',
                            display: 'flex', alignItems: 'center', gap: '1rem'
                          }}
                        >
                          <div style={{ 
                            width: '20px', height: '20px', borderRadius: '50%', border: '2px solid',
                            borderColor: isSelected ? borderColor : '#cbd5e1',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {isSelected && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: borderColor }}></div>}
                          </div>
                          <span>{option}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {!existingSubmission && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '3rem', marginBottom: '6rem' }}>
               <button className="auth-submit-btn" style={{ width: 'auto', padding: '1rem 4rem' }} onClick={() => { if(window.confirm('Submit your examination?')) handleSubmit() }} disabled={submitting}>
                 {submitting ? 'Submitting...' : <>Finish and Submit <Save size={20} /></>}
               </button>
            </div>
          )}
        </div>

        {/* Chat Toggle */}
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ position: 'fixed', bottom: '2rem', right: '2rem', width: '64px', height: '64px', borderRadius: '50%', background: '#4f46e5', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(79, 70, 229, 0.4)', zIndex: 100 }}>
          <MessageSquare size={32} />
        </button>

        {isSidebarOpen && (
          <div style={{ position: 'fixed', top: '5rem', right: '2rem', width: '400px', height: 'calc(100vh - 7rem)', background: 'white', borderRadius: '24px', boxShadow: 'var(--shadow-xl)', border: '1px solid #e2e8f0', zIndex: 100, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <ChatModule examId={examId} onClose={() => setIsSidebarOpen(false)} />
          </div>
        )}
      </div>
    </div>
  )
}

export default ExamPortal
