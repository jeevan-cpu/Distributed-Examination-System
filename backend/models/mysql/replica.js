const { DataTypes } = require('sequelize');
const { sequelizeReplica } = require('../../config/database');

// We re-define the models bound to the REPLICA connection for read-only Ops
const Student = sequelizeReplica.define('student', {
  roll_number: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  dept: { type: DataTypes.STRING },
  phone: { type: DataTypes.STRING }
}, { timestamps: false });

const Exam = sequelizeReplica.define('exam', {
  exam_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING, allowNull: false },
  start_time: { type: DataTypes.DATE, allowNull: false },
  end_time: { type: DataTypes.DATE, allowNull: false },
  duration: { type: DataTypes.INTEGER, allowNull: false },
  created_by: { type: DataTypes.STRING(5) }
}, { timestamps: false });

const Question = sequelizeReplica.define('question', {
  question_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: { type: DataTypes.INTEGER },
  question_text: { type: DataTypes.TEXT, allowNull: false },
  options: { type: DataTypes.JSON, allowNull: false },
  correct_answer: { type: DataTypes.STRING, allowNull: false }
}, { timestamps: false });

const ExamAssignment = sequelizeReplica.define('exam_assignment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  exam_id: { type: DataTypes.INTEGER },
  student_roll_number: { type: DataTypes.STRING }
}, { timestamps: false });

const Message = sequelizeReplica.define('message', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  sender_id: { type: DataTypes.STRING, allowNull: false },
  receiver_group: { type: DataTypes.STRING, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  timestamp: { type: DataTypes.DATE }
}, { timestamps: false });

// Relationships
Exam.hasMany(Question, { foreignKey: 'exam_id' });
Question.belongsTo(Exam, { foreignKey: 'exam_id' });

Exam.hasMany(ExamAssignment, { foreignKey: 'exam_id' });
ExamAssignment.belongsTo(Exam, { foreignKey: 'exam_id' });

Student.hasMany(ExamAssignment, { foreignKey: 'student_roll_number', targetKey: 'roll_number' });
ExamAssignment.belongsTo(Student, { foreignKey: 'student_roll_number', targetKey: 'roll_number' });

module.exports = { Student, Exam, Question, ExamAssignment, Message };
