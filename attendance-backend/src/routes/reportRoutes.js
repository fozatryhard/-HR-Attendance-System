const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');

// GET /api/reports/attendance?employee_id=1&start_date=2023-10-01&end_date=2023-10-31
router.get('/attendance', reportController.getAttendanceSummary);

// GET /api/reports/dashboard-stats?employee_id=1
router.get('/dashboard-stats', reportController.getDashboardStats);

module.exports = router;