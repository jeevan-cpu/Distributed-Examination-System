const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User'); // MongoDB User for auth
const { Student, Faculty } = require('../models/mysql'); // MySQL for profile data

const SECRET_KEY = process.env.JWT_SECRET || 'exam_secret_key';

const generateToken = (payload) => {
  return jwt.sign(payload, SECRET_KEY, { expiresIn: '1d' });
};

// Student Signup
router.post('/student/signup', async (req, res) => {
  try {
    const { rollNumber, name, department, phoneNumber, password } = req.body;
    
    // Check if user already exists in MongoDB
    let user = await User.findOne({ userId: rollNumber });
    if (user) return res.status(400).json({ message: 'Roll number already exists' });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save to MongoDB (Auth)
    user = new User({ 
      userId: rollNumber, 
      password: hashedPassword,
      role: 'student'
    });
    await user.save();

    // Save to MySQL (Profile)
    await Student.create({
      roll_number: rollNumber,
      name,
      dept: department,
      phone: phoneNumber
    });

    const token = generateToken({ id: user._id, role: 'student', rollNumber });
    res.status(201).json({ token, user: { rollNumber, name, department, phoneNumber, role: 'student' } });
  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Student Login
router.post('/student/login', async (req, res) => {
  try {
    const { rollNumber, password } = req.body;
    
    // Verify via MongoDB
    const user = await User.findOne({ userId: rollNumber, role: 'student' });
    if (!user) return res.status(401).json({ message: 'Invalid Roll Number or Password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid Roll Number or Password' });

    // Fetch details from MySQL
    const student = await Student.findByPk(rollNumber);
    
    const profile = student ? student.toJSON() : { name: 'Student', roll_number: rollNumber };

    const token = generateToken({ id: user._id, role: 'student', rollNumber });
    res.status(200).json({ token, user: { ...profile, role: 'student', rollNumber } });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Faculty Signup
router.post('/faculty/signup', async (req, res) => {
  try {
    const { facultyId, name, password } = req.body;
    
    let user = await User.findOne({ userId: facultyId });
    if (user) return res.status(400).json({ message: 'Faculty ID already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Save to MongoDB (Auth)
    user = new User({ 
      userId: facultyId, 
      password: hashedPassword,
      role: 'faculty'
    });
    await user.save();

    // Save to MySQL (Profile)
    await Faculty.create({
      faculty_id: facultyId,
      name
    });

    const token = generateToken({ id: user._id, role: 'faculty', facultyId });
    res.status(201).json({ token, user: { facultyId, name, role: 'faculty' } });
  } catch (error) {
    console.error('Signup Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Faculty Login
router.post('/faculty/login', async (req, res) => {
  try {
    const { facultyId, password } = req.body;
    
    // Verify via MongoDB
    const user = await User.findOne({ userId: facultyId, role: 'faculty' });
    if (!user) return res.status(401).json({ message: 'Invalid Faculty ID or Password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid Faculty ID or Password' });

    // Fetch details from MySQL
    const faculty = await Faculty.findByPk(facultyId);
    
    const profile = faculty ? faculty.toJSON() : { name: 'Faculty Member', facultyId };

    const token = generateToken({ id: user._id, role: 'faculty', facultyId });
    res.status(200).json({ token, user: { ...profile, role: 'faculty', facultyId } });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
