const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderId: { type: String, required: true }, // rollNumber or facultyId
  senderRole: { type: String, enum: ['student', 'faculty'], required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  message: { type: String, required: true },
  room: { type: String, required: true } // Could be examId
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
