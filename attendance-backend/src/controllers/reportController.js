const db = require('../config/database');

const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.query.employee_id, 10);
    const { start_date, end_date } = req.query;

    if (!employeeId || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        error: 'employee_id, start_date, and end_date are required in query params'
      });
    }

    const entries = db.prepare(`
      SELECT * FROM time_clock_entries
      WHERE employee_id = ?
        AND clock_in >= ?
        AND clock_in <= ?
      ORDER BY clock_in ASC
    `).all(employeeId, `${start_date}T00:00:00.000Z`, `${end_date}T23:59:59.999Z`);

    let totalWorkMinutes = 0;
    let lateCount = 0;

    entries.forEach(entry => {
      if (entry.calculated_work_minutes) {
        totalWorkMinutes += entry.calculated_work_minutes;
      }
      if (entry.status === 'late') {
        lateCount++;
      }
    });

    res.status(200).json({
      success: true,
      summary: {
        total_entries: entries.length,
        total_work_minutes: totalWorkMinutes,
        total_work_hours: (totalWorkMinutes / 60).toFixed(2),
        late_count: lateCount
      },
      data: entries
    });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    const employeeId = parseInt(req.query.employee_id, 10);

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'employee_id is required in query params' });
    }

    const today = getTodayString();
    const [currentYear, currentMonth] = today.split('-');
    const monthStart = `${currentYear}-${currentMonth}-01`;
    const monthEnd = `${currentYear}-${currentMonth}-31`;

    // Count work days in current month
    const workDaysResult = db.prepare(`
      SELECT COUNT(DISTINCT date) as count FROM shift_assignments
      WHERE employee_id = ? AND date >= ? AND date <= ?
    `).get(employeeId, monthStart, monthEnd);
    const workDays = workDaysResult ? workDaysResult.count : 0;

    // Count late arrivals this month
    const lateCountResult = db.prepare(`
      SELECT COUNT(*) as count FROM time_clock_entries
      WHERE employee_id = ? AND status = 'late' AND clock_in >= ?
    `).get(employeeId, `${monthStart}T00:00:00.000Z`);
    const lateCount = lateCountResult ? lateCountResult.count : 0;

    // Count remaining leave days (approved leave requests in future or today)
    const leaveCountResult = db.prepare(`
      SELECT COUNT(*) as count FROM leave_requests
      WHERE employee_id = ? AND status = 'approved' AND end_date >= ?
    `).get(employeeId, today);
    const remainingLeave = 12 - (leaveCountResult ? leaveCountResult.count : 0);

    res.status(200).json({
      success: true,
      data: {
        work_days: workDays,
        late_count: lateCount,
        remaining_leave: remainingLeave
      }
    });
  } catch (error) {
    next(error);
  }
};