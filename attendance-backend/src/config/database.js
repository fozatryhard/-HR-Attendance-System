const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'attendance.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    employee_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Employee' CHECK(role IN ('Employee', 'Manager'))
  );

  CREATE TABLE IF NOT EXISTS shifts (
    shift_id INTEGER PRIMARY KEY AUTOINCREMENT,
    shift_name TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    grace_minutes INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS shift_assignments (
    assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    shift_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id),
    FOREIGN KEY (shift_id) REFERENCES shifts(shift_id),
    UNIQUE(employee_id, date)
  );

  CREATE TABLE IF NOT EXISTS time_clock_entries (
    entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    clock_in TEXT NOT NULL,
    clock_out TEXT,
    status TEXT NOT NULL DEFAULT 'normal' CHECK(status IN ('normal', 'late')),
    calculated_work_minutes INTEGER,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
  );

  CREATE TABLE IF NOT EXISTS leave_requests (
    leave_id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
      leave_type TEXT NOT NULL CHECK(leave_type IN ('sick', 'annual', 'personal')),
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id)
  );
`);

// Seed default data if tables are empty
const employeeCount = db.prepare('SELECT COUNT(*) as count FROM employees').get();
if (employeeCount.count === 0) {
  db.exec(`
    INSERT INTO employees (employee_id, name, role) VALUES
      (1, 'Nguyễn Văn A', 'Employee'),
      (2, 'Trần Thị B', 'Manager');

    INSERT INTO shifts (shift_name, start_time, end_time, grace_minutes) VALUES
      ('Ca hành chính', '08:00:00', '17:00:00', 15);

    INSERT INTO shift_assignments (employee_id, shift_id, date) VALUES
      (1, 1, date('now')),
      (2, 1, date('now'));
  `);
  console.log('[DB] Seeded default employees and shifts.');
}

console.log(`[DB] SQLite database connected at: ${DB_PATH}`);

module.exports = db;