const { DataTypes, Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const Student = sequelize.define('student', {
  roll_number: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  dept: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING }
}, { timestamps: false });

const Faculty = sequelize.define('faculty', {
  faculty_id: { type: DataTypes.STRING(5), primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: false });

const Exam = sequelize.define('exam', {
  exam_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  start_time: { type: DataTypes.DATE, allowNull: false },
  end_time: { type: DataTypes.DATE, allowNull: false },
  duration: { type: DataTypes.INTEGER, allowNull: false },
  created_by: {
    type: DataTypes.STRING(5),
    references: { model: Faculty, key: 'faculty_id' }
  }
}, { timestamps: false });

const Question = sequelize.define('question', {
  question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: {
    type: DataTypes.INTEGER,
    references: { model: Exam, key: 'exam_id' }
  },
  question_text: { type: DataTypes.TEXT, allowNull: false },
  options: { type: DataTypes.JSON, allowNull: false }, // Store options as JSON array
  correct_answer: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: false });

const ExamAssignment = sequelize.define('exam_assignment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: {
    type: DataTypes.INTEGER,
    references: { model: Exam, key: 'exam_id' }
  },
  student_roll_number: {
    type: DataTypes.STRING,
    references: { model: Student, key: 'roll_number' }
  }
}, { timestamps: false });

const Submission = sequelize.define('submission', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: {
    type: DataTypes.INTEGER,
    references: { model: Exam, key: 'exam_id' }
  },
  student_roll_number: {
    type: DataTypes.STRING,
    references: { model: Student, key: 'roll_number' }
  },
  answers: { type: DataTypes.JSON, allowNull: false }, // Store student answers as JSON
  submitted_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { timestamps: false });

const Result = sequelize.define('result', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: {
    type: DataTypes.INTEGER,
    references: { model: Exam, key: 'exam_id' }
  },
  student_roll_number: {
    type: DataTypes.STRING,
    references: { model: Student, key: 'roll_number' }
  },
  score: { type: DataTypes.DECIMAL(5, 2), allowNull: false }
}, { timestamps: false });

const Message = sequelize.define('message', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sender_id: { type: DataTypes.STRING, allowNull: false },
  receiver_group: { type: DataTypes.STRING, allowNull: false }, // e.g. 'exam_123' or 'all_students'
  message: { type: DataTypes.TEXT, allowNull: false },
  timestamp: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { timestamps: false });

// Relationships
Exam.hasMany(Question, { foreignKey: 'exam_id' });
Question.belongsTo(Exam, { foreignKey: 'exam_id' });

Exam.hasMany(ExamAssignment, { foreignKey: 'exam_id' });
ExamAssignment.belongsTo(Exam, { foreignKey: 'exam_id' });

Student.hasMany(ExamAssignment, { foreignKey: 'student_roll_number', targetKey: 'roll_number' });
ExamAssignment.belongsTo(Student, { foreignKey: 'student_roll_number', targetKey: 'roll_number' });

// This function will be called by server.js or database.js
const syncMySQL = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('All MySQL Tables synced successfully');
  } catch (err) {
    console.error('Error syncing MySQL Tables:', err);
  }
};

module.exports = {
  sequelize,
  Student,
  Faculty,
  Exam,
  Question,
  ExamAssignment,
  Submission,
  Result,
  Message,
  syncMySQL
};
