import React, { useState, useEffect, useRef } from 'react'
import { Send, X, User, MessageCircle, AlertCircle } from 'lucide-react'
import io from 'socket.io-client'
import api from '../utils/api'

// Connect to socket server (hit the NGINX Load Balancer)
const socket = io('http://localhost');

const ChatModule = ({ examId, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Join private room for this exam
    socket.emit('join_exam_room', examId);

    // Fetch message history
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/exams/messages/${examId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('History Error:', err);
      }
    };
    fetchHistory();

    // Listen for new messages
    socket.on('receive_message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => {
      socket.off('receive_message');
    };
  }, [examId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      examId,
      senderId: user.rollNumber || user.facultyId,
      senderRole: user.role,
      message: newMessage,
      timestamp: new Date()
    };

    socket.emit('send_message', messageData);
    setNewMessage('');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      {/* Header */}
      <div className="p-4 border-bottom flex justify-between items-center bg-primary text-white">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} />
          <h4 className="font-bold">Exam Chat Room</h4>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-primary-hover rounded">
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.map((msg, index) => {
           const isMe = msg.senderId === (user.rollNumber || user.facultyId);
           const isFaculty = msg.senderRole === 'faculty';
           
           return (
             <div key={index} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
               <div className={`
                 max-width-[80%] p-3 rounded-2xl 
                 ${isMe ? 'bg-primary text-white rounded-br-none' : 'bg-light text-text rounded-bl-none'}
                 ${isFaculty && !isMe ? 'border-2 border-indigo-200' : ''}
               `}>
                 <p className="text-sm font-semibold mb-1" style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                   {isFaculty ? '(FACULTY)' : ''} {msg.senderId}
                 </p>
                 <p className="text-[0.9375rem] leading-relaxed">{msg.message}</p>
                 <p className="text-[0.625rem] mt-1 text-right italic" style={{ opacity: 0.6 }}>
                   {new Date(msg.timestamp || msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </p>
               </div>
             </div>
           );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 border-top bg-light flex gap-2">
        <input 
          className="auth-input"
          placeholder="Type a message..."
          style={{ padding: '0.75rem 1rem', borderRadius: '12px' }}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" className="auth-submit-btn" style={{ width: 'auto', marginTop: 0, padding: '0.5rem 1.25rem', borderRadius: '12px' }}>
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}

export default ChatModule
