const mongoose = require('mongoose');
const { Sequelize } = require('sequelize');
require('dotenv').config();

// MongoDB Connection (for Authentication)
const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/exam_auth');
    console.log('MongoDB connected for Authentication');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

// RDS MySQL Connections
// 1. Primary Instance (Read/Write - for Faculty)
const sequelize = new Sequelize(
  process.env.DB_NAME || 'exam_system',
  process.env.DB_USER || 'admin',
  process.env.DB_PASS || 'password',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

// 2. Read Replica Instance (Read-only - for Students)
const sequelizeReplica = new Sequelize(
  process.env.DB_NAME || 'exam_system',
  process.env.DB_USER || 'admin',
  process.env.DB_PASS || 'password',
  {
    host: process.env.DB_REPLICA_HOST || process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false
  }
);

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    // This will create the tables if they don't exist
    await sequelize.sync({ alter: true }); 
    console.log('Main RDS MySQL connected and synced');
    
    // Test Replica connection
    if (process.env.DB_REPLICA_HOST) {
      await sequelizeReplica.authenticate();
      console.log('RDS Read Replica connected');
    }

    // Sync models on primary instance
    await sequelize.sync({ alter: true });
  } catch (err) {
    console.error('MySQL connection error:', err);
    process.exit(1);
  }
};

module.exports = { connectMongoDB, connectMySQL, sequelize, sequelizeReplica };
