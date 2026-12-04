import express from 'express';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, 'hrm.db');
const db = new Database(dbPath);

// Initialize Database Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS positions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    department TEXT NOT NULL,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    position_id INTEGER,
    daily_salary REAL NOT NULL DEFAULT 150000,
    phone TEXT,
    address TEXT,
    joined_date TEXT,
    avatar TEXT,
    status TEXT DEFAULT 'Active',
    FOREIGN KEY (position_id) REFERENCES positions(id)
  );

  CREATE TABLE IF NOT EXISTS work_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    work_days TEXT NOT NULL, -- JSON array e.g. ["Senin","Selasa","Rabu","Kamis","Jumat"]
    start_time TEXT NOT NULL DEFAULT '08:00',
    end_time TEXT NOT NULL DEFAULT '17:00',
    late_tolerance_minutes INTEGER DEFAULT 15
  );

  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    date TEXT NOT NULL, -- DD-MMM-YYYY format
    clock_in_time TEXT,
    clock_in_selfie TEXT,
    clock_out_time TEXT,
    clock_out_selfie TEXT,
    status TEXT DEFAULT 'Hadir', -- Hadir, Terlambat, Izin, Cuti, Alpha
    notes TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
  );

  CREATE TABLE IF NOT EXISTS leaves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    leave_type TEXT NOT NULL, -- Cuti Tahunan, Sakit, Izin Khusus
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'Pending', -- Pending, Approved, Rejected
    created_at TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
  );

  CREATE TABLE IF NOT EXISTS payroll (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    period TEXT NOT NULL, -- e.g. December 2026
    total_days_present INTEGER DEFAULT 0,
    daily_salary REAL DEFAULT 0,
    total_amount REAL DEFAULT 0,
    status TEXT DEFAULT 'Unpaid', -- Unpaid, Paid
    paid_date TEXT,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
  );
`);

// Seed initial data if empty
const posCount = (db.prepare('SELECT COUNT(*) as count FROM positions').get() as { count: number }).count;
if (posCount === 0) {
  const insertPos = db.prepare('INSERT INTO positions (title, department, description) VALUES (?, ?, ?)');
  insertPos.run('Software Engineer', 'Engineering', 'Develops and maintains core web applications.');
  insertPos.run('HR Manager', 'Human Resources', 'Manages recruitment, payroll, and employee relations.');
  insertPos.run('UI/UX Designer', 'Product', 'Designs intuitive user interfaces and mobile experiences.');
  insertPos.run('Finance Staff', 'Finance', 'Handles accounting, petty cash, and daily reconciliation.');
}

const empCount = (db.prepare('SELECT COUNT(*) as count FROM employees').get() as { count: number }).count;
if (empCount === 0) {
  const insertEmp = db.prepare(`
    INSERT INTO employees (name, email, password, position_id, daily_salary, phone, address, joined_date, avatar, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertEmp.run('Budi Santoso', 'budi@hrm.com', 'password123', 1, 200000, '081234567890', 'Jl. Sudirman No. 10, Jakarta', '15-Jan-2024', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Active');
  insertEmp.run('Siti Rahma', 'siti@hrm.com', 'password123', 2, 250000, '081876543210', 'Jl. Gatot Subroto 45, Bandung', '01-Mar-2023', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', 'Active');
  insertEmp.run('Ahmad Fauzi', 'ahmad@hrm.com', 'password123', 3, 180000, '081398765432', 'Jl. Diponegoro 12, Surabaya', '10-Jul-2024', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Active');
}

const settingsCount = (db.prepare('SELECT COUNT(*) as count FROM work_settings').get() as { count: number }).count;
if (settingsCount === 0) {
  db.prepare(`
    INSERT INTO work_settings (work_days, start_time, end_time, late_tolerance_minutes)
    VALUES (?, ?, ?, ?)
  `).run(JSON.stringify(['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']), '08:00', '17:00', 15);
}

// Seed sample attendance for today / recent dates if needed
const attCount = (db.prepare('SELECT COUNT(*) as count FROM attendance').get() as { count: number }).count;
if (attCount === 0) {
  const insertAtt = db.prepare(`
    INSERT INTO attendance (employee_id, date, clock_in_time, clock_in_selfie, clock_out_time, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertAtt.run(1, '03-Dec-2026', '07:55', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', '17:05', 'Hadir', 'Tepat waktu');
  insertAtt.run(2, '03-Dec-2026', '08:10', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', '17:00', 'Hadir', 'Masuk normal');
}

const app = express();
app.use(express.json({ limit: '10mb' }));

// API Routes
// 1. Auth
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;
  if (role === 'admin') {
    if (email === 'admin@hrm.com' && password === 'admin123') {
      return res.json({ success: true, role: 'admin', user: { name: 'Super Admin', email: 'admin@hrm.com' } });
    }
    return res.status(401).json({ success: false, message: 'Email atau password admin salah (default: admin@hrm.com / admin123)' });
  } else {
    const employee = db.prepare('SELECT * FROM employees WHERE email = ? AND password = ?').get(email, password) as any;
    if (employee) {
      const pos = db.prepare('SELECT * FROM positions WHERE id = ?').get(employee.position_id) as any;
      return res.json({
        success: true,
        role: 'employee',
        user: {
          ...employee,
          position: pos ? pos.title : 'Karyawan',
          department: pos ? pos.department : 'Umum'
        }
      });
    }
    return res.status(401).json({ success: false, message: 'Email atau password karyawan salah' });
  }
});

// 2. Positions
app.get('/api/positions', (req, res) => {
  const rows = db.prepare('SELECT * FROM positions').all();
  res.json(rows);
});

app.post('/api/positions', (req, res) => {
  const { title, department, description } = req.body;
  const info = db.prepare('INSERT INTO positions (title, department, description) VALUES (?, ?, ?)').run(title, department, description);
  res.json({ success: true, id: info.lastInsertRowid });
});

app.delete('/api/positions/:id', (req, res) => {
  db.prepare('DELETE FROM positions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// 3. Employees
app.get('/api/employees', (req, res) => {
  const rows = db.prepare(`
    SELECT e.*, p.title as position_title, p.department 
    FROM employees e 
    LEFT JOIN positions p ON e.position_id = p.id
  `).all();
  res.json(rows);
});

app.post('/api/employees', (req, res) => {
  const { name, email, password, position_id, daily_salary, phone, address, joined_date, avatar, status } = req.body;
  try {
    const info = db.prepare(`
      INSERT INTO employees (name, email, password, position_id, daily_salary, phone, address, joined_date, avatar, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, password || 'password123', position_id, daily_salary || 150000, phone, address, joined_date || '03-Dec-2026', avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', status || 'Active');
    res.json({ success: true, id: info.lastInsertRowid });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.put('/api/employees/:id', (req, res) => {
  const { name, email, password, position_id, daily_salary, phone, address, joined_date, avatar, status } = req.body;
  try {
    if (password && password.trim() !== '') {
      db.prepare(`
        UPDATE employees SET name=?, email=?, password=?, position_id=?, daily_salary=?, phone=?, address=?, joined_date=?, avatar=?, status=?
        WHERE id=?
      `).run(name, email, password, position_id, daily_salary, phone, address, joined_date, avatar, status, req.params.id);
    } else {
      db.prepare(`
        UPDATE employees SET name=?, email=?, position_id=?, daily_salary=?, phone=?, address=?, joined_date=?, avatar=?, status=?
        WHERE id=?
      `).run(name, email, position_id, daily_salary, phone, address, joined_date, avatar, status, req.params.id);
    }
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

app.delete('/api/employees/:id', (req, res) => {
  db.prepare('DELETE FROM employees WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// 4. Work Settings
app.get('/api/settings', (req, res) => {
  const settings = db.prepare('SELECT * FROM work_settings LIMIT 1').get() as any;
  if (settings) {
    settings.work_days = JSON.parse(settings.work_days);
  }
  res.json(settings || { work_days: ['Senin','Selasa','Rabu','Kamis','Jumat'], start_time: '08:00', end_time: '17:00', late_tolerance_minutes: 15 });
});

app.put('/api/settings', (req, res) => {
  const { work_days, start_time, end_time, late_tolerance_minutes } = req.body;
  db.prepare('DELETE FROM work_settings').run();
  db.prepare(`
    INSERT INTO work_settings (work_days, start_time, end_time, late_tolerance_minutes)
    VALUES (?, ?, ?, ?)
  `).run(JSON.stringify(work_days), start_time, end_time, late_tolerance_minutes);
  res.json({ success: true });
});

// 5. Attendance
app.get('/api/attendance', (req, res) => {
  const { employee_id, date } = req.query;
  let query = `
    SELECT a.*, e.name as employee_name, p.title as position_title 
    FROM attendance a 
    JOIN employees e ON a.employee_id = e.id 
    LEFT JOIN positions p ON e.position_id = p.id
  `;
  const params: any[] = [];
  const conditions: string[] = [];
  if (employee_id) {
    conditions.push('a.employee_id = ?');
    params.push(employee_id);
  }
  if (date) {
    conditions.push('a.date = ?');
    params.push(date);
  }
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  query += ' ORDER BY a.id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post('/api/attendance/clock-in', (req, res) => {
  const { employee_id, date, time, selfie, notes } = req.body;
  // Check if already clocked in today
  const existing = db.prepare('SELECT * FROM attendance WHERE employee_id = ? AND date = ?').get(employee_id, date) as any;
  if (existing && existing.clock_in_time) {
    return res.status(400).json({ success: false, message: 'Anda sudah melakukan Clock-In hari ini.' });
  }

  // Determine if late (e.g. after 08:15)
  const settings = db.prepare('SELECT * FROM work_settings LIMIT 1').get() as any;
  const startTime = settings ? settings.start_time : '08:00';
  const tolerance = settings ? settings.late_tolerance_minutes : 15;
  
  // simple time comparison (HH:MM)
  const [startH, startM] = startTime.split(':').map(Number);
  const [currH, currM] = time.split(':').map(Number);
  const startTotalMinutes = startH * 60 + startM + tolerance;
  const currTotalMinutes = currH * 60 + currM;
  const status = currTotalMinutes > startTotalMinutes ? 'Terlambat' : 'Hadir';

  if (existing) {
    db.prepare(`
      UPDATE attendance SET clock_in_time = ?, clock_in_selfie = ?, status = ?, notes = ?
      WHERE id = ?
    `).run(time, selfie, status, notes || (status === 'Terlambat' ? 'Terlambat hadir' : 'Tepat waktu'), existing.id);
    res.json({ success: true, status });
  } else {
    const info = db.prepare(`
      INSERT INTO attendance (employee_id, date, clock_in_time, clock_in_selfie, status, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(employee_id, date, time, selfie, status, notes || (status === 'Terlambat' ? 'Terlambat hadir' : 'Tepat waktu'));
    res.json({ success: true, id: info.lastInsertRowid, status });
  }
});

app.post('/api/attendance/clock-out', (req, res) => {
  const { employee_id, date, time, selfie } = req.body;
  const existing = db.prepare('SELECT * FROM attendance WHERE employee_id = ? AND date = ?').get(employee_id, date) as any;
  if (!existing || !existing.clock_in_time) {
    return res.status(400).json({ success: false, message: 'Anda belum melakukan Clock-In hari ini.' });
  }
  if (existing.clock_out_time) {
    return res.status(400).json({ success: false, message: 'Anda sudah melakukan Clock-Out hari ini.' });
  }

  db.prepare(`
    UPDATE attendance SET clock_out_time = ?, clock_out_selfie = ? WHERE id = ?
  `).run(time, selfie, existing.id);
  res.json({ success: true });
});

// 6. Leaves (Cuti)
app.get('/api/leaves', (req, res) => {
  const { employee_id } = req.query;
  let query = `
    SELECT l.*, e.name as employee_name, p.title as position_title 
    FROM leaves l 
    JOIN employees e ON l.employee_id = e.id 
    LEFT JOIN positions p ON e.position_id = p.id
  `;
  const params: any[] = [];
  if (employee_id) {
    query += ' WHERE l.employee_id = ?';
    params.push(employee_id);
  }
  query += ' ORDER BY l.id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post('/api/leaves', (req, res) => {
  const { employee_id, leave_type, start_date, end_date, reason } = req.body;
  const created_at = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
  const info = db.prepare(`
    INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, 'Pending', ?)
  `).run(employee_id, leave_type, start_date, end_date, reason, created_at);
  res.json({ success: true, id: info.lastInsertRowid });
});

app.put('/api/leaves/:id/status', (req, res) => {
  const { status } = req.body; // Approved / Rejected
  db.prepare('UPDATE leaves SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// 7. Payroll (Gajian Harian)
app.get('/api/payroll', (req, res) => {
  const { period } = req.query;
  let query = `
    SELECT pr.*, e.name as employee_name, e.email, p.title as position_title, e.daily_salary 
    FROM payroll pr 
    JOIN employees e ON pr.employee_id = e.id 
    LEFT JOIN positions p ON e.position_id = p.id
  `;
  const params: any[] = [];
  if (period) {
    query += ' WHERE pr.period = ?';
    params.push(period);
  }
  query += ' ORDER BY pr.id DESC';
  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post('/api/payroll/generate', (req, res) => {
  const { period } = req.body; // e.g. "December 2026"
  // Get all active employees
  const employees = db.prepare('SELECT * FROM employees WHERE status = ?').all('Active') as any[];
  
  for (const emp of employees) {
    // Count attendance with status 'Hadir' or 'Terlambat' for this period
    // Since period is e.g. "December 2026", let's match date containing "-Dec-2026"
    const monthYearStr = period.split(' ')[0]; // e.g. "December" -> "Dec" or match year
    const yearStr = period.split(' ')[1] || '2026';
    const monthMap: Record<string, string> = {
      'January': 'Jan', 'February': 'Feb', 'March': 'Mar', 'April': 'Apr', 'May': 'May', 'June': 'Jun',
      'July': 'Jul', 'August': 'Aug', 'September': 'Sep', 'October': 'Oct', 'November': 'Nov', 'December': 'Dec'
    };
    const mCode = monthMap[monthYearStr] || 'Dec';
    
    const countRow = db.prepare(`
      SELECT COUNT(*) as cnt FROM attendance 
      WHERE employee_id = ? AND (status = 'Hadir' OR status = 'Terlambat') AND date LIKE ?
    `).get(emp.id, `%-${mCode}-${yearStr}%`) as { cnt: number };

    const totalDays = countRow.cnt;
    const totalAmount = totalDays * emp.daily_salary;

    // Check if payroll record exists for this employee and period
    const existing = db.prepare('SELECT * FROM payroll WHERE employee_id = ? AND period = ?').get(emp.id, period) as any;
    if (existing) {
      db.prepare(`
        UPDATE payroll SET total_days_present = ?, daily_salary = ?, total_amount = ? WHERE id = ?
      `).run(totalDays, emp.daily_salary, totalAmount, existing.id);
    } else {
      db.prepare(`
        INSERT INTO payroll (employee_id, period, total_days_present, daily_salary, total_amount, status)
        VALUES (?, ?, ?, ?, ?, 'Unpaid')
      `).run(emp.id, period, totalDays, emp.daily_salary, totalAmount);
    }
  }
  res.json({ success: true });
});

app.put('/api/payroll/:id/pay', (req, res) => {
  const paid_date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
  db.prepare('UPDATE payroll SET status = ?, paid_date = ? WHERE id = ?').run('Paid', paid_date, req.params.id);
  res.json({ success: true });
});

// Setup Vite middleware in development
const vite = await createViteServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'spa'
});
app.use(vite.middlewares);

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`HRM server running on http://0.0.0.0:${PORT}`);
});
