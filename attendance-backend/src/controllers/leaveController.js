const db = require('../config/database');

exports.submitLeaveRequest = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.body.employee_id, 10);
    const { leave_type, start_date, end_date, reason } = req.body;

    if (!employeeId || !leave_type || !start_date || !end_date) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Validate leave_type
    if (!['sick', 'annual', 'personal'].includes(leave_type)) {
      return res.status(400).json({ success: false, error: 'Invalid leave type' });
    }

    // Validate start_date <= end_date (P2 fix)
    if (start_date > end_date) {
      return res.status(400).json({ success: false, error: 'Start date must be before or equal to end date' });
    }

    // Verify employee exists
    const employee = db.prepare('SELECT * FROM employees WHERE employee_id = ?').get(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const result = db.prepare(`
      INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `).run(employeeId, leave_type, start_date, end_date, reason || null);

    const newLeave = db.prepare('SELECT * FROM leave_requests WHERE leave_id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, message: 'Leave request submitted', data: newLeave });
  } catch (error) {
    next(error);
  }
};

exports.updateLeaveStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }

    const leaveId = parseInt(id, 10);
    const result = db.prepare(`
      UPDATE leave_requests SET status = ? WHERE leave_id = ?
    `).run(status, leaveId);

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Leave request not found' });
    }

    const updatedLeave = db.prepare('SELECT * FROM leave_requests WHERE leave_id = ?').get(leaveId);

    res.status(200).json({ success: true, message: `Leave request ${status}`, data: updatedLeave });
  } catch (error) {
    next(error);
  }
};

exports.getMyLeaveHistory = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.query.employee_id, 10);

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'employee_id is required in query params' });
    }

    const leaveRequests = db.prepare(
      'SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY leave_id DESC'
    ).all(employeeId);

    res.json(leaveRequests);
  } catch (error) {
    next(error);
  }
};

exports.getAllLeaveRequests = async (req, res, next) => {
  try {
    const allLeaveRequests = db.prepare(
      `SELECT lr.*, e.name as employee_name
       FROM leave_requests lr
       JOIN employees e ON lr.employee_id = e.employee_id
       ORDER BY lr.leave_id DESC`
    ).all();

    res.json(allLeaveRequests);
  } catch (error) {
    next(error);
  }
};
