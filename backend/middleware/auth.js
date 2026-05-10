const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'exam_secret_key';

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access Denied: No Token Provided' });

  try {
    const verified = jwt.verify(token, SECRET_KEY);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

const isFaculty = (req, res, next) => {
  if (req.user.role !== 'faculty') return res.status(403).json({ message: 'Access Forbidden: Faculty only' });
  next();
};

const isStudent = (req, res, next) => {
  if (req.user.role !== 'student') return res.status(403).json({ message: 'Access Forbidden: Students only' });
  next();
};

module.exports = { verifyToken, isFaculty, isStudent };
