const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');

// GET /api/leave?employee_id=1 - Employee views own leave history
router.get('/', leaveController.getMyLeaveHistory);

// GET /api/leave/all - Manager views all leave requests
router.get('/all', leaveController.getAllLeaveRequests);

// POST /api/leave - Employee submits a leave request
router.post('/', leaveController.submitLeaveRequest);

// PUT /api/leave/:id/status - Manager approves/rejects
router.put('/:id/status', leaveController.updateLeaveStatus);

module.exports = router;