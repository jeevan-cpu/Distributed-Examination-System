require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectMongoDB, connectMySQL } = require('./config/database');
const { syncMySQL } = require('./models/mysql/index');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const examRoutes = require('./routes/exam');

const app = express();

// Middleware
const corsOptions = {
  exposedHeaders: ['X-Server-Port']
};
app.use(cors(corsOptions));
app.use(express.json());

// Load Balancer Identification (Simulated for local)
app.use((req, res, next) => {
  res.setHeader('X-Server-Port', process.env.PORT || 5000);
  next();
});

// 1. Serve static files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Routes
// Server Identity Route for Load Balancer Demo
app.get('/api/server-info', (req, res) => {
  res.json({ 
    server_id: process.env.SERVER_ID || 'AWS-Node-Instance',
    ip: req.socket.localAddress
  });
});

// Dedicated Health Check for ALB
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    server_id: process.env.SERVER_ID || 'AWS-Node-Instance',
    timestamp: new Date()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/exams', examRoutes);

// 2. Handle React Routing (Catch-all for everything else)
app.use((req, res, next) => {
  // If it's an API or Health check, we shouldn't be here (avoid infinite loop)
  if (req.path.startsWith('/api') || req.path === '/health') return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use('/api/exams', examRoutes);

// Database Connections
const startServer = async () => {
  try {
    // 1. Connect MongoDB (for JWT Auth)
    await connectMongoDB();
    
    // 2. Connect MySQL (for App Data)
    await connectMySQL();
    
    // 3. Sync MySQL Tables
    await syncMySQL();

    const PORT = process.env.PORT || 5000;
    const server = http.createServer(app);
    const io = new Server(server, { cors: corsOptions });

    io.on('connection', (socket) => {
      console.log('Client connected to ' + (process.env.SERVER_ID || 'AWS-Node'));
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server instance ${process.env.SERVER_ID || 'AWS'} running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
  }
};

startServer();
