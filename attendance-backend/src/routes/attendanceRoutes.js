const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

// POST /api/attendance/clock-in
router.post('/clock-in', attendanceController.clockIn);

// POST /api/attendance/clock-out
router.post('/clock-out', attendanceController.clockOut);

module.exports = router;