const express = require('express');
const router = express.Router();
const { 
  Exam, Question, Student, Message, Submission, ExamAssignment, Result 
} = require('../models/mysql/index'); // ALWAYS use the primary index
const { verifyToken, isFaculty, isStudent } = require('../middleware/auth');

// Create Exam (Faculty)
router.post('/create', verifyToken, isFaculty, async (req, res) => {
  try {
    const { title, startTime, endTime, start_time, end_time, duration, questions, assignedStudents } = req.body;
    
    // Create Exam
    const exam = await Exam.create({
      title,
      start_time: start_time || startTime,
      end_time: end_time || endTime,
      duration,
      created_by: req.user.facultyId 
    });

    // Create Questions
    if (questions && questions.length > 0) {
      const questionData = questions.map(q => ({
        exam_id: exam.exam_id,
        question_text: q.questionText || q.question_text,
        options: q.options,
        correct_answer: q.correctAnswer || q.correct_answer
      }));
      await Question.bulkCreate(questionData);
    }

    // Create Assignments
    if (assignedStudents && assignedStudents.length > 0) {
      const assignmentData = assignedStudents
        .filter(student => student !== null && student !== undefined)
        .map(student => ({
          exam_id: exam.exam_id,
          student_roll_number: typeof student === 'object' ? (student.roll_number || student.rollNumber || student.id) : student
        }));
      
      console.log('DEBUG: Creating assignments for:', assignmentData.length, 'students');
      await ExamAssignment.bulkCreate(assignmentData);
    }

    res.status(201).json(exam);
  } catch (error) {
    console.error('CRITICAL ERROR during Exam Creation:', error);
    // Print the full error stack to the EC2 terminal
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: 'Error: One or more selected students do not exist in the database.' });
    }
    res.status(500).json({ message: 'Error creating exam', error: error.message });
  }
});

// Update Exam (Faculty)
router.put('/:id', verifyToken, isFaculty, async (req, res) => {
  try {
    const { title, startTime, endTime, start_time, end_time, duration } = req.body;
    const exam = await Exam.update(
      { 
        title, 
        start_time: start_time || startTime, 
        end_time: end_time || endTime, 
        duration 
      },
      { where: { exam_id: req.params.id } }
    );
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Error updating exam', error: error.message });
  }
});

// Get Faculty Exams
router.get('/faculty/:facultyId', verifyToken, isFaculty, async (req, res) => {
  try {
    const exams = await Exam.findAll({ 
      where: { created_by: req.params.facultyId },
      include: [Question]
    });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching exams', error: error.message });
  }
});

// Get Student Exams (Only assigned)
router.get('/student/:rollNumber', verifyToken, isStudent, async (req, res) => {
  try {
    const assignments = await ExamAssignment.findAll({
      where: { student_roll_number: req.params.rollNumber },
      include: [{
        model: Exam,
        include: [Question]
      }]
    });
    // Safely extract exams from assignments
    const exams = assignments.map(a => a.exam).filter(e => e !== null);
    res.json(exams);
  } catch (error) {
    console.error('Fetch Student Exams Error:', error);
    res.status(500).json({ message: 'Error fetching exams', error: error.message });
  }
});

// Submit Exam (Student)
// Submit Exam (Student) - Calculates score and saves to Results
router.post('/submit', verifyToken, isStudent, async (req, res) => {
  try {
    const { examId, answers } = req.body;
    const studentRoll = req.user.rollNumber || req.user.roll_number;

    // 1. Fetch correct answers from DB
    const questions = await Question.findAll({ where: { exam_id: examId } });
    
    // 2. Calculate score on server side
    let score = 0;
    if (answers && answers.length > 0) {
      answers.forEach(ans => {
        const q = questions.find(quest => (quest.question_id || quest._id).toString() === ans.questionId.toString());
        if (q && q.correct_answer === ans.selectedAnswer) {
          score++;
        }
      });
    }

    // 3. Save Submission details
    await Submission.create({ 
      exam_id: examId, 
      answers, 
      student_roll_number: studentRoll
    });

    // 4. Save Final Result
    await Result.create({
      exam_id: examId,
      student_roll_number: studentRoll,
      score: score
    });

    res.status(201).json({ message: 'Submission successful', score });
  } catch (error) {
    console.error('Submit error:', error);
    res.status(500).json({ message: 'Error submitting answers', error: error.message });
  }
});

// Get all students (Faculty)
router.get('/students', verifyToken, isFaculty, async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: ['roll_number', 'name', 'dept']
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
});

// Fetch Chat Messages for an Exam
router.get('/messages/:examId', verifyToken, async (req, res) => {
  try {
    const messages = await Message.findAll({ 
      where: { receiver_group: `exam_${req.params.examId}` },
      order: [['timestamp', 'ASC']]
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching messages' });
  }
});

// Send Chat Message
router.post('/messages', verifyToken, async (req, res) => {
  try {
    const { examId, message } = req.body;
    const newMessage = await Message.create({
      sender_id: req.user.rollNumber || req.user.facultyId,
      receiver_group: `exam_${examId}`,
      message
    });
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message' });
  }
});

// Fetch Submissions for an Exam (Faculty only)
router.get('/:examId/submissions', verifyToken, isFaculty, async (req, res) => {
  try {
    const submissions = await Submission.findAll({ where: { exam_id: req.params.examId } });
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submissions' });
  }
});

// Fetch Student's Submission for an Exam
router.get('/submission/:examId', verifyToken, isStudent, async (req, res) => {
  try {
    const submission = await Submission.findOne({ 
      where: { 
        exam_id: req.params.examId, 
        student_roll_number: req.user.rollNumber 
      } 
    });
    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching submission' });
  }
});

// Publish Results (Faculty only) - Also sends a chat message
router.post('/publish-results', verifyToken, isFaculty, async (req, res) => {
  try {
    const { examId, studentResults } = req.body;
    
    // studentResults = [{ rollNumber: '...', score: 90 }, ...]
    const resultData = studentResults.map(r => ({
      exam_id: examId,
      student_roll_number: r.rollNumber,
      score: r.score
    }));
    
    await Result.bulkCreate(resultData);

    // Send a public message to the exam group
    await Message.create({
      sender_id: req.user.facultyId,
      receiver_group: `exam_${examId}`,
      message: `Results for Exam ID ${examId} have been published. Check your scores!`
    });

    res.json({ message: 'Results published and notifications sent' });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing results', error: error.message });
  }
});

module.exports = router;
