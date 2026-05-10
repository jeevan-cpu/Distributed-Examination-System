const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  studentId: { type: String, required: true }, // rollNumber
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  answers: [{ 
    questionId: { type: mongoose.Schema.Types.ObjectId },
    selectedAnswer: { type: String }
  }],
  submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
