require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Import routes
const attendanceRoutes = require('./routes/attendanceRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Import controllers for inline routes
const db = require('./config/database');

// Auth endpoint - verify employee_id and return role
app.post('/api/auth/login', (req, res) => {
  try {
    const employeeId = parseInt(req.body.employee_id, 10);

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'employee_id is required' });
    }

    const employee = db.prepare('SELECT employee_id, name, role FROM employees WHERE employee_id = ?').get(employeeId);

    if (!employee) {
      return res.status(401).json({ success: false, error: 'Invalid employee ID' });
    }

    res.json({
      success: true,
      employee_id: employee.employee_id,
      name: employee.name,
      role: employee.role
    });
  } catch (error) {
    console.error('[Auth Error]', error.message);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Mount routes
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/reports', reportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'SQLite' });
});

// Global error handler (P1 fix: sanitize error output in production)
app.use((err, req, res, next) => {
  const isProduction = process.env.NODE_ENV === 'production';
  console.error(`[Error] ${err.message}`);
  if (!isProduction) console.error(err.stack);

  res.status(err.status || 500).json({
    success: false,
    error: isProduction ? 'Internal server error' : err.message
  });
});

app.listen(PORT, () => {
  const db = require('./config/database');
  console.log('='.repeat(50));
  console.log(`🚀 HR System Backend running on http://localhost:${PORT}`);
  console.log(`📦 Database: SQLite (local)`);
  console.log('='.repeat(50));
});