const db = require('../config/database');

// Helper function to calculate minutes between two Date objects
const getMinutesBetweenDates = (startDate, endDate) => {
  const diff = endDate.getTime() - startDate.getTime();
  return Math.floor(diff / 60000);
};

// Helper to get today's date string in YYYY-MM-DD format
const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

exports.clockIn = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.body.employee_id, 10);

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'employee_id is required' });
    }

    // Verify employee exists
    const employee = db.prepare('SELECT * FROM employees WHERE employee_id = ?').get(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found' });
    }

    const now = new Date();
    const todayString = getTodayString();

    // Check if employee is on approved leave today
    const approvedLeave = db.prepare(`
      SELECT * FROM leave_requests
      WHERE employee_id = ?
        AND status = 'approved'
        AND start_date <= ?
        AND end_date >= ?
      LIMIT 1
    `).get(employeeId, todayString, todayString);

    if (approvedLeave) {
      return res.status(400).json({
        success: false,
        error: 'Hôm nay bạn đang trong thời gian nghỉ phép đã được duyệt. Không thể điểm danh!'
      });
    }

    // Check if already clocked in today without clocking out
    const existingEntry = db.prepare(`
      SELECT * FROM time_clock_entries
      WHERE employee_id = ?
        AND clock_in >= ?
        AND clock_out IS NULL
      LIMIT 1
    `).get(employeeId, `${todayString}T00:00:00.000Z`);

    if (existingEntry) {
      return res.status(400).json({ success: false, error: 'You are already clocked in.' });
    }

    // Fetch today's shift assignment to determine late/normal status
    const assignment = db.prepare(`
      SELECT sa.*, s.start_time, s.grace_minutes
      FROM shift_assignments sa
      JOIN shifts s ON s.shift_id = sa.shift_id
      WHERE sa.employee_id = ? AND sa.date = ?
      LIMIT 1
    `).get(employeeId, todayString);

    let status = 'normal';

    if (assignment && assignment.start_time) {
      const graceMinutes = assignment.grace_minutes || 0;
      const [hours, minutes, seconds] = assignment.start_time.split(':');
      const expectedStartTime = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(),
          parseInt(hours), parseInt(minutes), parseInt(seconds))
      );
      expectedStartTime.setUTCMinutes(expectedStartTime.getUTCMinutes() + graceMinutes);

      if (now > expectedStartTime) {
        status = 'late';
      }
    }

    // Insert clock-in entry
    const clockInISO = now.toISOString();
    const result = db.prepare(`
      INSERT INTO time_clock_entries (employee_id, clock_in, status)
      VALUES (?, ?, ?)
    `).run(employeeId, clockInISO, status);

    const newEntry = db.prepare('SELECT * FROM time_clock_entries WHERE entry_id = ?').get(result.lastInsertRowid);

    res.status(201).json({ success: true, message: 'Clocked in successfully', data: newEntry });
  } catch (error) {
    next(error);
  }
};

exports.clockOut = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.body.employee_id, 10);

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'employee_id is required' });
    }

    const todayString = getTodayString();

    // Find the active clock-in entry for TODAY only (P2 fix: filter by date)
    const activeEntry = db.prepare(`
      SELECT * FROM time_clock_entries
      WHERE employee_id = ?
        AND clock_out IS NULL
        AND clock_in >= ?
      ORDER BY clock_in DESC
      LIMIT 1
    `).get(employeeId, `${todayString}T00:00:00.000Z`);

    if (!activeEntry) {
      return res.status(404).json({ success: false, error: 'No active clock-in found to clock out from.' });
    }

    const clockOutTime = new Date();
    const clockInTime = new Date(activeEntry.clock_in);
    const calculatedWorkMinutes = getMinutesBetweenDates(clockInTime, clockOutTime);

    // Update the entry with clock_out time and calculated minutes
    db.prepare(`
      UPDATE time_clock_entries
      SET clock_out = ?, calculated_work_minutes = ?
      WHERE entry_id = ?
    `).run(clockOutTime.toISOString(), calculatedWorkMinutes, activeEntry.entry_id);

    const updatedEntry = db.prepare('SELECT * FROM time_clock_entries WHERE entry_id = ?').get(activeEntry.entry_id);

    res.status(200).json({ success: true, message: 'Clocked out successfully', data: updatedEntry });
  } catch (error) {
    next(error);
  }
};
