import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, Briefcase, Calendar, Clock, DollarSign, Shield, LogOut, 
  CheckCircle2, XCircle, AlertCircle, Camera, UserCheck, FileText, 
  Settings, ChevronRight, Lock, Mail, Phone, MapPin, Plus, Edit, Trash2, 
  Smartphone, Monitor, RefreshCw, Check, ArrowRight, Eye
} from 'lucide-react';

// Default Seed Data for 100% Robust Fallback
const DEFAULT_POSITIONS = [
  { id: 1, title: 'Software Engineer', department: 'Engineering', description: 'Develops and maintains core web applications.' },
  { id: 2, title: 'HR Manager', department: 'Human Resources', description: 'Manages recruitment, payroll, and employee relations.' },
  { id: 3, title: 'UI/UX Designer', department: 'Product', description: 'Designs intuitive user interfaces and mobile experiences.' },
  { id: 4, title: 'Finance Staff', department: 'Finance', description: 'Handles accounting, petty cash, and daily reconciliation.' }
];

const DEFAULT_EMPLOYEES = [
  { id: 1, name: 'Budi Santoso', email: 'budi@hrm.com', password: 'password123', position_id: 1, position_title: 'Software Engineer', department: 'Engineering', daily_salary: 200000, phone: '081234567890', address: 'Jl. Sudirman No. 10, Jakarta', joined_date: '15-Jan-2024', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', status: 'Active' },
  { id: 2, name: 'Siti Rahma', email: 'siti@hrm.com', password: 'password123', position_id: 2, position_title: 'HR Manager', department: 'Human Resources', daily_salary: 250000, phone: '081876543210', address: 'Jl. Gatot Subroto 45, Bandung', joined_date: '01-Mar-2023', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', status: 'Active' },
  { id: 3, name: 'Ahmad Fauzi', email: 'ahmad@hrm.com', password: 'password123', position_id: 3, position_title: 'UI/UX Designer', department: 'Product', daily_salary: 180000, phone: '081398765432', address: 'Jl. Diponegoro 12, Surabaya', joined_date: '10-Jul-2024', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', status: 'Active' }
];

const DEFAULT_SETTINGS = { work_days: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'], start_time: '08:00', end_time: '17:00', late_tolerance_minutes: 15 };

const DEFAULT_ATTENDANCE = [
  { id: 1, employee_id: 1, employee_name: 'Budi Santoso', position_title: 'Software Engineer', date: '03-Dec-2026', clock_in_time: '07:55', clock_in_selfie: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', clock_out_time: '17:05', status: 'Hadir', notes: 'Tepat waktu' },
  { id: 2, employee_id: 2, employee_name: 'Siti Rahma', position_title: 'HR Manager', date: '03-Dec-2026', clock_in_time: '08:10', clock_in_selfie: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', clock_out_time: '17:00', status: 'Hadir', notes: 'Masuk normal' }
];

const DEFAULT_LEAVES = [
  { id: 1, employee_id: 1, employee_name: 'Budi Santoso', position_title: 'Software Engineer', leave_type: 'Cuti Tahunan', start_date: '10-Dec-2026', end_date: '12-Dec-2026', reason: 'Acara keluarga di kampung halaman', status: 'Pending', created_at: '03-Dec-2026' }
];

const DEFAULT_PAYROLL = [
  { id: 1, employee_id: 1, employee_name: 'Budi Santoso', email: 'budi@hrm.com', position_title: 'Software Engineer', daily_salary: 200000, period: 'December 2026', total_days_present: 2, total_amount: 400000, status: 'Unpaid' },
  { id: 2, employee_id: 2, employee_name: 'Siti Rahma', email: 'siti@hrm.com', position_title: 'HR Manager', daily_salary: 250000, period: 'December 2026', total_days_present: 2, total_amount: 500000, status: 'Unpaid' },
  { id: 3, employee_id: 3, employee_name: 'Ahmad Fauzi', email: 'ahmad@hrm.com', position_title: 'UI/UX Designer', daily_salary: 180000, period: 'December 2026', total_days_present: 1, total_amount: 180000, status: 'Unpaid' }
];

export default function App() {
  const [currentView, setCurrentView] = useState<'selector' | 'admin' | 'employee'>('selector');
  const [userRole, setUserRole] = useState<'admin' | 'employee' | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Login Form States
  const [loginEmail, setLoginEmail] = useState('admin@hrm.com');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [loginType, setLoginType] = useState<'admin' | 'employee'>('admin');
  const [loginError, setLoginError] = useState('');

  // Global App Data (with LocalStorage persistence as robust fallback)
  const [employees, setEmployees] = useState<any[]>(() => {
    const saved = localStorage.getItem('hrm_employees');
    return saved ? JSON.parse(saved) : DEFAULT_EMPLOYEES;
  });

  const [positions, setPositions] = useState<any[]>(() => {
    const saved = localStorage.getItem('hrm_positions');
    return saved ? JSON.parse(saved) : DEFAULT_POSITIONS;
  });

  const [workSettings, setWorkSettings] = useState<any>(() => {
    const saved = localStorage.getItem('hrm_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [attendance, setAttendance] = useState<any[]>(() => {
    const saved = localStorage.getItem('hrm_attendance');
    return saved ? JSON.parse(saved) : DEFAULT_ATTENDANCE;
  });

  const [leaves, setLeaves] = useState<any[]>(() => {
    const saved = localStorage.getItem('hrm_leaves');
    return saved ? JSON.parse(saved) : DEFAULT_LEAVES;
  });

  const [payroll, setPayroll] = useState<any[]>(() => {
    const saved = localStorage.getItem('hrm_payroll');
    return saved ? JSON.parse(saved) : DEFAULT_PAYROLL;
  });

  // Save to localStorage whenever data changes
  useEffect(() => { localStorage.setItem('hrm_employees', JSON.stringify(employees)); }, [employees]);
  useEffect(() => { localStorage.setItem('hrm_positions', JSON.stringify(positions)); }, [positions]);
  useEffect(() => { localStorage.setItem('hrm_settings', JSON.stringify(workSettings)); }, [workSettings]);
  useEffect(() => { localStorage.setItem('hrm_attendance', JSON.stringify(attendance)); }, [attendance]);
  useEffect(() => { localStorage.setItem('hrm_leaves', JSON.stringify(leaves)); }, [leaves]);
  useEffect(() => { localStorage.setItem('hrm_payroll', JSON.stringify(payroll)); }, [payroll]);

  // Try fetching from server API, fallback gracefully to localStorage if network fails
  const loadData = async () => {
    try {
      const [empRes, posRes, setRes, attRes, leaveRes, payRes] = await Promise.all([
        fetch('/api/employees').then(r => r.json()).catch(() => null),
        fetch('/api/positions').then(r => r.json()).catch(() => null),
        fetch('/api/settings').then(r => r.json()).catch(() => null),
        fetch('/api/attendance').then(r => r.json()).catch(() => null),
        fetch('/api/leaves').then(r => r.json()).catch(() => null),
        fetch('/api/payroll?period=December 2026').then(r => r.json()).catch(() => null),
      ]);
      if (empRes && Array.isArray(empRes)) setEmployees(empRes);
      if (posRes && Array.isArray(posRes)) setPositions(posRes);
      if (setRes && setRes.work_days) setWorkSettings(setRes);
      if (attRes && Array.isArray(attRes)) setAttendance(attRes);
      if (leaveRes && Array.isArray(leaveRes)) setLeaves(leaveRes);
      if (payRes && Array.isArray(payRes)) setPayroll(payRes);
    } catch (err) {
      console.log('Using local state storage fallback.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (loginType === 'admin') {
      if (loginEmail === 'admin@hrm.com' && loginPassword === 'admin123') {
        setUserRole('admin');
        setCurrentUser({ name: 'Super Admin', email: 'admin@hrm.com' });
        setCurrentView('admin');
        return;
      } else {
        setLoginError('Email atau password admin salah (default: admin@hrm.com / admin123)');
        return;
      }
    } else {
      // Check against current employees state first (fully synced with Backoffice)
      const emp = employees.find((item: any) => item.email === loginEmail && item.password === loginPassword);
      if (emp) {
        const pos = positions.find((p: any) => p.id === Number(emp.position_id));
        setUserRole('employee');
        setCurrentUser({
          ...emp,
          position: pos ? pos.title : (emp.position_title || 'Karyawan'),
          department: pos ? pos.department : (emp.department || 'Umum')
        });
        setCurrentView('employee');
        return;
      }

      // Fallback to server API if not found in local state
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword, role: loginType })
        });
        const data = await res.json();
        if (data.success) {
          setUserRole(data.role);
          setCurrentUser(data.user);
          setCurrentView(data.role === 'admin' ? 'admin' : 'employee');
          return;
        }
      } catch (err) {}

      setLoginError('Email atau password karyawan salah. Pastikan akun terdaftar di Backoffice Admin.');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentUser(null);
    setCurrentView('selector');
  };

  // Helper format IDR
  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  if (currentView === 'selector') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 text-emerald-400">
              <Shield className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">HRM Nusantara</h1>
            <p className="text-sm text-slate-400 mt-1">Sistem Manajemen Sumber Daya Manusia & Mobile PWA</p>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-800/50 p-1 rounded-xl flex">
              <button
                type="button"
                onClick={() => { setLoginType('admin'); setLoginEmail('admin@hrm.com'); setLoginPassword('admin123'); setLoginError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2 ${loginType === 'admin' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Monitor className="w-4 h-4" /> Backoffice Admin
              </button>
              <button
                type="button"
                onClick={() => { setLoginType('employee'); setLoginEmail('budi@hrm.com'); setLoginPassword('password123'); setLoginError(''); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2 ${loginType === 'employee' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Smartphone className="w-4 h-4" /> Mobile PWA Karyawan
              </button>
            </div>

            {loginError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    placeholder="nama@email.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-3 rounded-xl transition shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
              >
                <span>Masuk ke {loginType === 'admin' ? 'Backoffice Admin' : 'Mobile PWA Karyawan'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-4 border-t border-slate-800 text-center text-xs text-slate-500">
              {loginType === 'admin' ? (
                <p>Default Admin: <span className="text-slate-300">admin@hrm.com</span> / <span className="text-slate-300">admin123</span></p>
              ) : (
                <p>Contoh Karyawan ESS: <span className="text-slate-300">budi@hrm.com</span> / <span className="text-slate-300">password123</span></p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Admin Backoffice
  if (currentView === 'admin') {
    return <AdminBackoffice 
      employees={employees} 
      setEmployees={setEmployees}
      positions={positions} 
      setPositions={setPositions}
      workSettings={workSettings} 
      setWorkSettings={setWorkSettings}
      attendance={attendance} 
      setAttendance={setAttendance}
      leaves={leaves} 
      setLeaves={setLeaves}
      payroll={payroll}
      setPayroll={setPayroll}
      onLogout={handleLogout}
      onRefresh={loadData}
      formatIDR={formatIDR}
      onSwitchToEmployee={(emp: any) => {
        setCurrentUser(emp);
        setCurrentView('employee');
      }}
    />;
  }

  // Render Mobile PWA Karyawan
  return <EmployeeMobilePWA 
    currentUser={currentUser} 
    onLogout={handleLogout} 
    onRefresh={loadData}
    attendance={attendance}
    setAttendance={setAttendance}
    leaves={leaves}
    setLeaves={setLeaves}
    payroll={payroll}
    formatIDR={formatIDR}
    onSwitchToAdmin={() => setCurrentView('admin')}
  />;
}

// ==========================================
// BACKOFFICE ADMIN COMPONENT
// ==========================================
function AdminBackoffice({ 
  employees, setEmployees, positions, setPositions, workSettings, setWorkSettings, 
  attendance, setAttendance, leaves, setLeaves, payroll, setPayroll, 
  onLogout, onRefresh, formatIDR, onSwitchToEmployee 
}: any) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'employees' | 'positions' | 'settings' | 'attendance' | 'leaves' | 'payroll'>('dashboard');

  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editingEmp, setEditingEmp] = useState<any>(null);
  const [empForm, setEmpForm] = useState<any>({
    name: '', email: '', password: 'password123', position_id: 1, daily_salary: 150000, phone: '', address: '', joined_date: '03-Dec-2026', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', status: 'Active'
  });

  const [showPosModal, setShowPosModal] = useState(false);
  const [posForm, setPosForm] = useState({ title: '', department: '', description: '' });

  const [settingsForm, setSettingsForm] = useState({
    work_days: workSettings.work_days || ['Senin','Selasa','Rabu','Kamis','Jumat'],
    start_time: workSettings.start_time || '08:00',
    end_time: workSettings.end_time || '17:00',
    late_tolerance_minutes: workSettings.late_tolerance_minutes || 15
  });

  useEffect(() => {
    if (workSettings) {
      setSettingsForm({
        work_days: workSettings.work_days || ['Senin','Selasa','Rabu','Kamis','Jumat'],
        start_time: workSettings.start_time || '08:00',
        end_time: workSettings.end_time || '17:00',
        late_tolerance_minutes: workSettings.late_tolerance_minutes || 15
      });
    }
  }, [workSettings]);

  // Handle Save Employee (API + Local State)
  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingEmp ? `/api/employees/${editingEmp.id}` : '/api/employees';
      const method = editingEmp ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowEmpModal(false);
        setEditingEmp(null);
        onRefresh();
        return;
      }
    } catch (err) {
      // Fallback local update
    }

    const selectedPos = positions.find((p: any) => p.id === Number(empForm.position_id));
    if (editingEmp) {
      setEmployees(employees.map((emp: any) => emp.id === editingEmp.id ? {
        ...emp,
        ...empForm,
        position_title: selectedPos ? selectedPos.title : emp.position_title,
        department: selectedPos ? selectedPos.department : emp.department
      } : emp));
    } else {
      const newEmp = {
        ...empForm,
        id: Date.now(),
        position_title: selectedPos ? selectedPos.title : 'Karyawan',
        department: selectedPos ? selectedPos.department : 'Umum'
      };
      setEmployees([...employees, newEmp]);
    }
    setShowEmpModal(false);
    setEditingEmp(null);
  };

  const handleDeleteEmployee = async (id: number) => {
    if (confirm('Yakin ingin menghapus karyawan ini?')) {
      try {
        await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      } catch (err) {}
      setEmployees(employees.filter((e: any) => e.id !== id));
    }
  };

  // Handle Save Position
  const handleSavePosition = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/positions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(posForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowPosModal(false);
        setPosForm({ title: '', department: '', description: '' });
        onRefresh();
        return;
      }
    } catch (err) {}

    const newPos = { ...posForm, id: Date.now() };
    setPositions([...positions, newPos]);
    setShowPosModal(false);
    setPosForm({ title: '', department: '', description: '' });
  };

  const handleDeletePosition = async (id: number) => {
    if (confirm('Yakin ingin menghapus jabatan ini?')) {
      try {
        await fetch(`/api/positions/${id}`, { method: 'DELETE' });
      } catch (err) {}
      setPositions(positions.filter((p: any) => p.id !== id));
    }
  };

  // Handle Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm)
      });
    } catch (err) {}
    setWorkSettings(settingsForm);
    alert('Pengaturan jam kerja berhasil disimpan!');
  };

  // Handle Leave Approval
  const handleLeaveStatus = async (id: number, status: string) => {
    try {
      await fetch(`/api/leaves/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
    } catch (err) {}
    setLeaves(leaves.map((l: any) => l.id === id ? { ...l, status } : l));
  };

  // Generate Payroll
  const handleGeneratePayroll = async () => {
    try {
      await fetch('/api/payroll/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: 'December 2026' })
      });
      onRefresh();
      alert('Payroll periode December 2026 berhasil dihitung otomatis!');
      return;
    } catch (err) {}

    // Local payroll generation fallback
    const period = 'December 2026';
    const newPayroll = employees.filter((e: any) => e.status === 'Active').map((emp: any) => {
      const empAttendance = attendance.filter((a: any) => a.employee_id === emp.id && (a.status === 'Hadir' || a.status === 'Terlambat'));
      const totalDays = empAttendance.length;
      return {
        id: emp.id,
        employee_id: emp.id,
        employee_name: emp.name,
        email: emp.email,
        position_title: emp.position_title || 'Karyawan',
        daily_salary: emp.daily_salary || 150000,
        period,
        total_days_present: totalDays,
        total_amount: totalDays * (emp.daily_salary || 150000),
        status: 'Unpaid'
      };
    });
    setPayroll(newPayroll);
    alert('Payroll periode December 2026 berhasil dihitung secara lokal!');
  };

  const handlePayPayroll = async (id: number) => {
    try {
      await fetch(`/api/payroll/${id}/pay`, { method: 'PUT' });
    } catch (err) {}
    const paid_date = '03-Dec-2026';
    setPayroll(payroll.map((p: any) => p.id === id ? { ...p, status: 'Paid', paid_date } : p));
  };

  const todayDateStr = '03-Dec-2026';
  const todayAttendance = attendance.filter((a: any) => a.date === todayDateStr);
  const pendingLeaves = leaves.filter((l: any) => l.status === 'Pending');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-600/30">
            HR
          </div>
          <div>
            <h2 className="font-bold tracking-tight">HRM Nusantara</h2>
            <span className="text-xs text-emerald-400 font-medium">Backoffice Admin</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 text-sm">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: Shield },
            { id: 'employees', label: 'Data Karyawan', icon: Users },
            { id: 'positions', label: 'Jabatan & Departemen', icon: Briefcase },
            { id: 'settings', label: 'Hari & Jam Kerja', icon: Settings },
            { id: 'attendance', label: 'Kehadiran Karyawan', icon: Clock },
            { id: 'leaves', label: `Approval Cuti (${pendingLeaves.length})`, icon: Calendar },
            { id: 'payroll', label: 'Payroll & Gaji Harian', icon: DollarSign },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${isActive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'}`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-3 py-2 bg-slate-800/50 rounded-xl text-xs text-slate-400">
            <p className="font-medium text-slate-200">Admin Utama</p>
            <p className="truncate">admin@hrm.com</p>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-medium transition border border-red-500/20"
          >
            <LogOut className="w-4 h-4" /> Keluar Sistem
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold capitalize">
              {activeTab === 'dashboard' && 'Dashboard Utama'}
              {activeTab === 'employees' && 'Kelola Data Karyawan & Akun ESS'}
              {activeTab === 'positions' && 'Kelola Jabatan & Departemen'}
              {activeTab === 'settings' && 'Pengaturan Hari & Jam Kerja'}
              {activeTab === 'attendance' && 'Laporan Kehadiran & Foto Selfie'}
              {activeTab === 'leaves' && 'Persetujuan Cuti & Izin'}
              {activeTab === 'payroll' && 'Perhitungan Payroll Gaji Harian'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (employees.length > 0) {
                  onSwitchToEmployee(employees[0]);
                } else {
                  alert('Belum ada karyawan terdaftar.');
                }
              }}
              className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium transition flex items-center gap-2"
            >
              <Smartphone className="w-3.5 h-3.5" /> Preview Mobile PWA
            </button>
            <button
              onClick={onRefresh}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
              title="Refresh Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-400">Total Karyawan Aktif</span>
                    <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400"><Users className="w-5 h-5" /></div>
                  </div>
                  <h3 className="text-3xl font-bold">{employees.filter((e: any) => e.status === 'Active').length}</h3>
                  <p className="text-xs text-slate-500 mt-1">Dari {employees.length} total terdaftar</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-400">Hadir Hari Ini</span>
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400"><UserCheck className="w-5 h-5" /></div>
                  </div>
                  <h3 className="text-3xl font-bold">{todayAttendance.length}</h3>
                  <p className="text-xs text-slate-500 mt-1">Tanggal: 03-Dec-2026</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-400">Cuti Pending</span>
                    <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400"><Calendar className="w-5 h-5" /></div>
                  </div>
                  <h3 className="text-3xl font-bold">{pendingLeaves.length}</h3>
                  <p className="text-xs text-slate-500 mt-1">Menunggu persetujuan admin</p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-medium text-slate-400">Total Payroll Bulan Ini</span>
                    <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400"><DollarSign className="w-5 h-5" /></div>
                  </div>
                  <h3 className="text-xl font-bold mt-1">
                    {formatIDR(payroll.reduce((acc: number, p: any) => acc + (p.total_amount || 0), 0))}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Model gajian harian (Rp/hari)</p>
                </div>
              </div>

              {/* Recent Attendance & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold">Kehadiran Terbaru Hari Ini (03-Dec-2026)</h3>
                    <button onClick={() => setActiveTab('attendance')} className="text-xs text-emerald-400 hover:underline">Lihat Semua</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-xs">
                          <th className="pb-3 font-medium">Karyawan</th>
                          <th className="pb-3 font-medium">Jam Masuk</th>
                          <th className="pb-3 font-medium">Jam Pulang</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium">Selfie</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {todayAttendance.length === 0 ? (
                          <tr><td colSpan={5} className="py-6 text-center text-slate-500 text-xs">Belum ada data kehadiran hari ini.</td></tr>
                        ) : (
                          todayAttendance.map((att: any) => (
                            <tr key={att.id} className="hover:bg-slate-800/30">
                              <td className="py-3 font-medium text-slate-200">{att.employee_name}</td>
                              <td className="py-3 text-emerald-400">{att.clock_in_time || '-'}</td>
                              <td className="py-3 text-slate-400">{att.clock_out_time || 'Belum Pulang'}</td>
                              <td className="py-3">
                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${att.status === 'Hadir' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                                  {att.status}
                                </span>
                              </td>
                              <td className="py-3">
                                {att.clock_in_selfie ? (
                                  <img src={att.clock_in_selfie} alt="selfie" className="w-8 h-8 rounded-full object-cover border border-slate-700" />
                                ) : '-'}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold mb-2">Panduan Sistem Ujian UAS</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-4">
                      Aplikasi ini mencakup Backoffice Admin & Mobile PWA Karyawan dengan ESS (Employee Self Service). Karyawan login menggunakan email dan password yang dikelola di panel ini. Presensi dilengkapi dengan foto selfie, dan penggajian dihitung secara otomatis berdasarkan nominal harian (Rp/hari).
                    </p>
                    <div className="space-y-2 text-xs text-slate-300">
                      <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Format tanggal global: DD-MMM-YYYY</div>
                      <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Real database SQLite / localStorage sync</div>
                      <div className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Mobile PWA fintech UI & Switcher</div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-800">
                    <button
                      onClick={() => setActiveTab('employees')}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition shadow-lg shadow-emerald-600/20"
                    >
                      Kelola Karyawan & Akun ESS
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'employees' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">Data Karyawan & Kredensial ESS</h3>
                  <p className="text-xs text-slate-400">Atur biodata, jabatan, gaji harian (Rp/hari), serta email dan password login karyawan.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingEmp(null);
                    setEmpForm({ name: '', email: '', password: 'password123', position_id: positions[0]?.id || 1, daily_salary: 150000, phone: '', address: '', joined_date: '03-Dec-2026', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', status: 'Active' });
                    setShowEmpModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4" /> Tambah Karyawan Baru
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs">
                      <th className="p-4 font-medium">Karyawan</th>
                      <th className="p-4 font-medium">Jabatan & Dept</th>
                      <th className="p-4 font-medium">Login ESS (Email / Pass)</th>
                      <th className="p-4 font-medium">Gaji Harian</th>
                      <th className="p-4 font-medium">Bergabung</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {employees.map((emp: any) => (
                      <tr key={emp.id} className="hover:bg-slate-800/30">
                        <td className="p-4 flex items-center gap-3">
                          <img src={emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                          <div>
                            <p className="font-bold text-slate-200">{emp.name}</p>
                            <p className="text-xs text-slate-400">{emp.phone || '-'}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <p className="font-medium text-slate-300">{emp.position_title || 'Belum diatur'}</p>
                          <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md">{emp.department || 'Umum'}</span>
                        </td>
                        <td className="p-4 text-xs font-mono">
                          <p className="text-emerald-400">{emp.email}</p>
                          <p className="text-slate-500">Pass: {emp.password}</p>
                        </td>
                        <td className="p-4 font-medium text-emerald-400">{formatIDR(emp.daily_salary)}/hari</td>
                        <td className="p-4 text-xs text-slate-400">{emp.joined_date}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                            {emp.status}
                          </span>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingEmp(emp);
                              setEmpForm({
                                name: emp.name,
                                email: emp.email,
                                password: emp.password,
                                position_id: emp.position_id,
                                daily_salary: emp.daily_salary,
                                phone: emp.phone,
                                address: emp.address,
                                joined_date: emp.joined_date,
                                avatar: emp.avatar,
                                status: emp.status
                              });
                              setShowEmpModal(true);
                            }}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(emp.id)}
                            className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'positions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">Kelola Jabatan & Departemen</h3>
                  <p className="text-xs text-slate-400">Daftar posisi jabatan di perusahaan.</p>
                </div>
                <button
                  onClick={() => setShowPosModal(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4" /> Tambah Jabatan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {positions.map((pos: any) => (
                  <div key={pos.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-medium rounded-full">{pos.department}</span>
                        <button onClick={() => handleDeletePosition(pos.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                      </div>
                      <h4 className="font-bold text-lg mb-1">{pos.title}</h4>
                      <p className="text-xs text-slate-400">{pos.description || 'Tidak ada deskripsi.'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8">
              <h3 className="text-lg font-bold mb-2">Pengaturan Hari & Jam Kerja</h3>
              <p className="text-xs text-slate-400 mb-6">Atur jam masuk, jam pulang, toleransi keterlambatan, dan hari kerja aktif.</p>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Jam Masuk Kerja</label>
                    <input
                      type="time"
                      value={settingsForm.start_time}
                      onChange={e => setSettingsForm({ ...settingsForm, start_time: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Jam Pulang Kerja</label>
                    <input
                      type="time"
                      value={settingsForm.end_time}
                      onChange={e => setSettingsForm({ ...settingsForm, end_time: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Toleransi Keterlambatan (Menit)</label>
                  <input
                    type="number"
                    value={settingsForm.late_tolerance_minutes}
                    onChange={e => setSettingsForm({ ...settingsForm, late_tolerance_minutes: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Hari Kerja Aktif</label>
                  <div className="flex flex-wrap gap-2">
                    {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'].map((day) => {
                      const isSelected = settingsForm.work_days.includes(day);
                      return (
                        <button
                          type="button"
                          key={day}
                          onClick={() => {
                            const updated = isSelected 
                              ? settingsForm.work_days.filter((d: string) => d !== day)
                              : [...settingsForm.work_days, day];
                            setSettingsForm({ ...settingsForm, work_days: updated });
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-medium transition ${isSelected ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition shadow-lg shadow-emerald-600/25"
                >
                  Simpan Pengaturan Kerja
                </button>
              </form>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold">Data Kehadiran & Foto Selfie Karyawan</h3>
                <p className="text-xs text-slate-400">Log clock-in dan clock-out beserta bukti foto selfie secara real-time.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs">
                      <th className="p-4 font-medium">Tanggal</th>
                      <th className="p-4 font-medium">Karyawan</th>
                      <th className="p-4 font-medium">Selfie Masuk</th>
                      <th className="p-4 font-medium">Jam Masuk</th>
                      <th className="p-4 font-medium">Jam Pulang</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {attendance.length === 0 ? (
                      <tr><td colSpan={7} className="p-6 text-center text-slate-500 text-xs">Belum ada data kehadiran.</td></tr>
                    ) : (
                      attendance.map((att: any) => (
                        <tr key={att.id} className="hover:bg-slate-800/30">
                          <td className="p-4 font-medium text-slate-300">{att.date}</td>
                          <td className="p-4">
                            <p className="font-bold text-slate-200">{att.employee_name}</p>
                            <p className="text-xs text-slate-400">{att.position_title || 'Karyawan'}</p>
                          </td>
                          <td className="p-4">
                            {att.clock_in_selfie ? (
                              <img src={att.clock_in_selfie} alt="selfie" className="w-12 h-12 rounded-xl object-cover border border-slate-700 shadow-md" />
                            ) : '-'}
                          </td>
                          <td className="p-4 text-emerald-400 font-medium">{att.clock_in_time || '-'}</td>
                          <td className="p-4 text-slate-400">{att.clock_out_time || 'Belum Pulang'}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${att.status === 'Hadir' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {att.status}
                            </span>
                          </td>
                          <td className="p-4 text-xs text-slate-400">{att.notes || '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'leaves' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold">Persetujuan Cuti & Izin Karyawan</h3>
                <p className="text-xs text-slate-400">Review dan berikan persetujuan cuti atau izin karyawan.</p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs">
                      <th className="p-4 font-medium">Tanggal Pengajuan</th>
                      <th className="p-4 font-medium">Karyawan</th>
                      <th className="p-4 font-medium">Jenis Cuti</th>
                      <th className="p-4 font-medium">Durasi Tanggal</th>
                      <th className="p-4 font-medium">Alasan</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {leaves.length === 0 ? (
                      <tr><td colSpan={7} className="p-6 text-center text-slate-500 text-xs">Belum ada pengajuan cuti.</td></tr>
                    ) : (
                      leaves.map((leave: any) => (
                        <tr key={leave.id} className="hover:bg-slate-800/30">
                          <td className="p-4 text-xs text-slate-400">{leave.created_at || '03-Dec-2026'}</td>
                          <td className="p-4">
                            <p className="font-bold text-slate-200">{leave.employee_name}</p>
                            <p className="text-xs text-slate-400">{leave.position_title || 'Karyawan'}</p>
                          </td>
                          <td className="p-4 font-medium text-slate-300">{leave.leave_type}</td>
                          <td className="p-4 text-xs text-slate-300">{leave.start_date} s/d {leave.end_date}</td>
                          <td className="p-4 text-xs text-slate-400 max-w-xs truncate">{leave.reason}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              leave.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                              leave.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {leave.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            {leave.status === 'Pending' && (
                              <>
                                <button
                                  onClick={() => handleLeaveStatus(leave.id, 'Approved')}
                                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition shadow"
                                >
                                  Setujui
                                </button>
                                <button
                                  onClick={() => handleLeaveStatus(leave.id, 'Rejected')}
                                  className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-medium transition shadow"
                                >
                                  Tolak
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'payroll' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold">Payroll & Penggajian Harian (Rp/Hari)</h3>
                  <p className="text-xs text-slate-400">Perhitungan otomatis berdasarkan kehadiran harian dikali nominal gaji harian karyawan.</p>
                </div>
                <button
                  onClick={handleGeneratePayroll}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition flex items-center gap-2 shadow-lg shadow-emerald-600/20"
                >
                  <RefreshCw className="w-4 h-4" /> Hitung & Generate Payroll Desember 2026
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-400 text-xs">
                      <th className="p-4 font-medium">Periode</th>
                      <th className="p-4 font-medium">Karyawan</th>
                      <th className="p-4 font-medium">Gaji Harian</th>
                      <th className="p-4 font-medium">Total Hadir</th>
                      <th className="p-4 font-medium">Total Gaji (Rp)</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium text-right">Aksi Pembayaran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {payroll.length === 0 ? (
                      <tr><td colSpan={7} className="p-6 text-center text-slate-500 text-xs">Belum ada data payroll. Klik tombol generate di atas.</td></tr>
                    ) : (
                      payroll.map((pay: any) => (
                        <tr key={pay.id} className="hover:bg-slate-800/30">
                          <td className="p-4 text-xs font-medium text-slate-300">{pay.period}</td>
                          <td className="p-4">
                            <p className="font-bold text-slate-200">{pay.employee_name}</p>
                            <p className="text-xs text-slate-400">{pay.position_title || 'Karyawan'}</p>
                          </td>
                          <td className="p-4 text-slate-300">{formatIDR(pay.daily_salary)}/hari</td>
                          <td className="p-4 font-bold text-emerald-400">{pay.total_days_present} Hari</td>
                          <td className="p-4 font-bold text-emerald-400 text-base">{formatIDR(pay.total_amount)}</td>
                          <td className="p-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pay.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                              {pay.status === 'Paid' ? `Dibayar (${pay.paid_date || '-'})` : 'Belum Dibayar'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {pay.status !== 'Paid' && (
                              <button
                                onClick={() => handlePayPayroll(pay.id)}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition shadow"
                              >
                                Bayar Gaji
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Employee Modal */}
      {showEmpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">{editingEmp ? 'Edit Data Karyawan' : 'Tambah Karyawan Baru'}</h3>
            <form onSubmit={handleSaveEmployee} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={empForm.name}
                  onChange={e => setEmpForm({ ...empForm, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Email (Login ESS)</label>
                  <input
                    type="email"
                    required
                    value={empForm.email}
                    onChange={e => setEmpForm({ ...empForm, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Password (Login ESS)</label>
                  <input
                    type="text"
                    required
                    value={empForm.password}
                    onChange={e => setEmpForm({ ...empForm, password: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Jabatan</label>
                  <select
                    value={empForm.position_id}
                    onChange={e => setEmpForm({ ...empForm, position_id: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  >
                    {positions.map((pos: any) => (
                      <option key={pos.id} value={pos.id}>{pos.title} ({pos.department})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Gaji Harian (Rp)</label>
                  <input
                    type="number"
                    required
                    value={empForm.daily_salary}
                    onChange={e => setEmpForm({ ...empForm, daily_salary: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Nomor Telepon</label>
                  <input
                    type="text"
                    value={empForm.phone}
                    onChange={e => setEmpForm({ ...empForm, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Tanggal Bergabung</label>
                  <input
                    type="text"
                    value={empForm.joined_date}
                    onChange={e => setEmpForm({ ...empForm, joined_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  value={empForm.address}
                  onChange={e => setEmpForm({ ...empForm, address: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">URL Avatar Foto</label>
                <input
                  type="text"
                  value={empForm.avatar}
                  onChange={e => setEmpForm({ ...empForm, avatar: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowEmpModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition shadow-lg shadow-emerald-600/20"
                >
                  Simpan Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Position Modal */}
      {showPosModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold mb-4">Tambah Jabatan Baru</h3>
            <form onSubmit={handleSavePosition} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Nama Jabatan</label>
                <input
                  type="text"
                  required
                  value={posForm.title}
                  onChange={e => setPosForm({ ...posForm, title: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  placeholder="Contoh: Senior Fullstack Developer"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Departemen</label>
                <input
                  type="text"
                  required
                  value={posForm.department}
                  onChange={e => setPosForm({ ...posForm, department: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  placeholder="Contoh: Engineering"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Deskripsi Tugas</label>
                <textarea
                  value={posForm.description}
                  onChange={e => setPosForm({ ...posForm, description: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPosModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition shadow-lg shadow-emerald-600/20"
                >
                  Simpan Jabatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// EMPLOYEE MOBILE PWA (ESS) COMPONENT
// ==========================================
function EmployeeMobilePWA({ currentUser, onLogout, onRefresh, attendance, setAttendance, leaves, setLeaves, payroll, formatIDR, onSwitchToAdmin }: any) {
  const [activeTab, setActiveTab] = useState<'beranda' | 'presensi' | 'cuti' | 'laporan' | 'profil'>('beranda');

  const [cameraActive, setCameraActive] = useState(false);
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [clockActionType, setClockActionType] = useState<'in' | 'out'>('in');
  const [actionLoading, setActionLoading] = useState(false);

  const [leaveType, setLeaveType] = useState('Cuti Tahunan');
  const [startDate, setStartDate] = useState('04-Dec-2026');
  const [endDate, setEndDate] = useState('05-Dec-2026');
  const [reason, setReason] = useState('');

  const todayDateStr = '03-Dec-2026';
  const myAttendanceToday = attendance.find((a: any) => a.employee_id === currentUser.id && a.date === todayDateStr);
  const myAttendanceList = attendance.filter((a: any) => a.employee_id === currentUser.id);
  const myLeavesList = leaves.filter((l: any) => l.employee_id === currentUser.id);
  const myPayroll = payroll.find((p: any) => p.employee_id === currentUser.id);

  const startCamera = async (type: 'in' | 'out') => {
    setClockActionType(type);
    setCapturedSelfie(null);
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert('Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 400;
      canvas.height = videoRef.current.videoHeight || 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedSelfie(dataUrl);
        stopCamera();
      }
    }
  };

  const submitClockAction = async () => {
    if (!capturedSelfie) {
      alert('Silakan ambil foto selfie terlebih dahulu.');
      return;
    }
    setActionLoading(true);
    const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
    const endpoint = clockActionType === 'in' ? '/api/attendance/clock-in' : '/api/attendance/clock-out';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: currentUser.id,
          date: todayDateStr,
          time: timeNow,
          selfie: capturedSelfie
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(clockActionType === 'in' ? `Clock-In Berhasil! Status: ${data.status || 'Hadir'}` : 'Clock-Out Berhasil!');
        setCapturedSelfie(null);
        onRefresh();
        setActiveTab('beranda');
        setActionLoading(false);
        return;
      }
    } catch (err) {}

    // Local attendance fallback
    if (clockActionType === 'in') {
      const newAtt = {
        id: Date.now(),
        employee_id: currentUser.id,
        employee_name: currentUser.name,
        position_title: currentUser.position,
        date: todayDateStr,
        clock_in_time: timeNow,
        clock_in_selfie: capturedSelfie,
        status: 'Hadir',
        notes: 'Tepat waktu'
      };
      setAttendance([newAtt, ...attendance]);
      alert('Clock-In Berhasil!');
    } else {
      setAttendance(attendance.map((a: any) => (a.employee_id === currentUser.id && a.date === todayDateStr) ? {
        ...a,
        clock_out_time: timeNow,
        clock_out_selfie: capturedSelfie
      } : a));
      alert('Clock-Out Berhasil!');
    }
    setCapturedSelfie(null);
    setActionLoading(false);
    setActiveTab('beranda');
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employee_id: currentUser.id,
          leave_type: leaveType,
          start_date: startDate,
          end_date: endDate,
          reason
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Pengajuan cuti berhasil dikirim ke Admin!');
        setReason('');
        onRefresh();
        return;
      }
    } catch (err) {}

    const newLeave = {
      id: Date.now(),
      employee_id: currentUser.id,
      employee_name: currentUser.name,
      position_title: currentUser.position,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason,
      status: 'Pending',
      created_at: todayDateStr
    };
    setLeaves([newLeave, ...leaves]);
    alert('Pengajuan cuti berhasil dikirim secara lokal!');
    setReason('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-0 md:p-6">
      <div className="w-full md:max-w-md h-screen md:h-[844px] bg-slate-900 md:border md:border-slate-800 md:rounded-[40px] shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* Mobile Header */}
        <div className="bg-slate-900/90 backdrop-blur-md px-6 py-4 border-b border-slate-800/60 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <img src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt="" className="w-9 h-9 rounded-full object-cover border border-emerald-500/30" />
            <div>
              <h3 className="font-bold text-sm tracking-tight">{currentUser.name}</h3>
              <p className="text-[11px] text-emerald-400 font-medium">{currentUser.position || 'Karyawan'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-medium transition"
          >
            Switch Admin
          </button>
        </div>

        {/* Mobile Body Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 pb-24">
          
          {activeTab === 'beranda' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-[-20px] bottom-[-20px] w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-emerald-100 font-medium">Estimasi Gaji Bulan Ini</span>
                    <h2 className="text-3xl font-extrabold mt-1">{formatIDR(myPayroll?.total_amount || (myAttendanceList.length * (currentUser.daily_salary || 150000)))}</h2>
                  </div>
                  <div className="p-2.5 bg-white/20 backdrop-blur-md rounded-2xl">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/20 text-xs">
                  <div>
                    <p className="text-emerald-100">Gaji Harian</p>
                    <p className="font-bold text-base mt-0.5">{formatIDR(currentUser.daily_salary || 150000)}/hr</p>
                  </div>
                  <div>
                    <p className="text-emerald-100">Kehadiran Valid</p>
                    <p className="font-bold text-base mt-0.5">{myPayroll?.total_days_present || myAttendanceList.length} Hari</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-5 shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Presensi Hari Ini</h4>
                      <p className="text-xs text-slate-400">03-Dec-2026</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${myAttendanceToday?.clock_in_time ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                    {myAttendanceToday?.clock_in_time ? (myAttendanceToday.clock_out_time ? 'Selesai' : 'Sudah Masuk') + ` (${myAttendanceToday.status})` : 'Belum Absen'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700/50 text-xs">
                  <div className="bg-slate-900/50 p-3 rounded-2xl">
                    <p className="text-slate-400">Jam Masuk</p>
                    <p className="font-bold text-emerald-400 text-sm mt-1">{myAttendanceToday?.clock_in_time || '--:--'}</p>
                  </div>
                  <div className="bg-slate-900/50 p-3 rounded-2xl">
                    <p className="text-slate-400">Jam Pulang</p>
                    <p className="font-bold text-slate-300 text-sm mt-1">{myAttendanceToday?.clock_out_time || '--:--'}</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-3">
                  {!myAttendanceToday?.clock_in_time && (
                    <button
                      type="button"
                      onClick={() => startCamera('in')}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl text-xs transition shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" /> Clock-In (Masuk)
                    </button>
                  )}
                  {myAttendanceToday?.clock_in_time && !myAttendanceToday?.clock_out_time && (
                    <button
                      type="button"
                      onClick={() => startCamera('out')}
                      className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-2xl text-xs transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" /> Clock-Out (Pulang)
                    </button>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-sm mb-3">Menu Cepat ESS</h4>
                <div className="grid grid-cols-3 gap-3">
                  <button type="button" onClick={() => setActiveTab('presensi')} className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 p-4 rounded-2xl flex flex-col items-center text-center transition">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 mb-2"><Camera className="w-5 h-5" /></div>
                    <span className="text-xs font-medium">Presensi</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab('cuti')} className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 p-4 rounded-2xl flex flex-col items-center text-center transition">
                    <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 mb-2"><Calendar className="w-5 h-5" /></div>
                    <span className="text-xs font-medium">Ajukan Cuti</span>
                  </button>
                  <button type="button" onClick={() => setActiveTab('profil')} className="bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 p-4 rounded-2xl flex flex-col items-center text-center transition">
                    <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 mb-2"><DollarSign className="w-5 h-5" /></div>
                    <span className="text-xs font-medium">Slip Gaji</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'presensi' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-5 text-center">
                <h3 className="font-bold text-base mb-1">Presensi Kehadiran</h3>
                <p className="text-xs text-slate-400 mb-4">Lakukan absensi dengan foto selfie langsung.</p>

                {!cameraActive && !capturedSelfie && (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => startCamera('in')}
                      className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                    >
                      <Camera className="w-5 h-5" /> Ambil Foto Clock-In (Masuk)
                    </button>
                    <button
                      type="button"
                      onClick={() => startCamera('out')}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2"
                    >
                      <Camera className="w-5 h-5" /> Ambil Foto Clock-Out (Pulang)
                    </button>
                  </div>
                )}

                {cameraActive && (
                  <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden bg-black aspect-[3/4] border border-slate-700 shadow-2xl">
                      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover"></video>
                      <div className="absolute inset-x-0 bottom-4 flex justify-center">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="w-16 h-16 bg-white rounded-full border-4 border-emerald-500 shadow-2xl flex items-center justify-center active:scale-95 transition"
                        >
                          <div className="w-12 h-12 bg-emerald-600 rounded-full"></div>
                        </button>
                      </div>
                    </div>
                    <button type="button" onClick={stopCamera} className="text-xs text-red-400 underline">Batalkan Kamera</button>
                  </div>
                )}

                {capturedSelfie && (
                  <div className="space-y-4">
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] border border-emerald-500/50 shadow-2xl">
                      <img src={capturedSelfie} alt="Selfie" className="w-full h-full object-cover" />
                      <div className="absolute top-3 right-3 bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                        Selfie Terambil ({clockActionType === 'in' ? 'Clock-In' : 'Clock-Out'})
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => startCamera(clockActionType)}
                        className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl text-xs font-medium"
                      >
                        Ulangi Foto
                      </button>
                      <button
                        type="button"
                        onClick={submitClockAction}
                        disabled={actionLoading}
                        className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2"
                      >
                        {actionLoading ? 'Menyimpan...' : 'Kirim Presensi'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'cuti' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-5">
                <h3 className="font-bold text-sm mb-3">Formulir Pengajuan Cuti / Izin</h3>
                <form onSubmit={submitLeave} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Jenis Cuti</label>
                    <select
                      value={leaveType}
                      onChange={e => setLeaveType(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-slate-100"
                    >
                      <option value="Cuti Tahunan">Cuti Tahunan</option>
                      <option value="Sakit">Sakit (Surat Dokter)</option>
                      <option value="Izin Khusus">Izin Keperluan Khusus</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Tanggal Mulai</label>
                      <input
                        type="text"
                        value={startDate}
                        onChange={e => setStartDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Tanggal Selesai</label>
                      <input
                        type="text"
                        value={endDate}
                        onChange={e => setEndDate(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Alasan Cuti</label>
                    <textarea
                      required
                      value={reason}
                      onChange={e => setReason(e.target.value)}
                      placeholder="Tuliskan alasan cuti..."
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-4 py-2.5 text-xs text-slate-100"
                      rows={3}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-2xl text-xs transition shadow-lg shadow-emerald-600/25"
                  >
                    Kirim Pengajuan Cuti
                  </button>
                </form>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-sm">Riwayat Pengajuan Cuti</h4>
                {myLeavesList.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">Belum ada riwayat cuti.</p>
                ) : (
                  myLeavesList.map((l: any) => (
                    <div key={l.id} className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="font-bold text-xs">{l.leave_type}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{l.start_date} s/d {l.end_date}</p>
                        <p className="text-[11px] text-slate-500 mt-1">{l.reason}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                        l.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' :
                        l.status === 'Rejected' ? 'bg-red-500/10 text-red-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {l.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'laporan' && (
            <div className="space-y-4 animate-fadeIn">
              <h3 className="font-bold text-sm">Laporan Riwayat Kehadiran</h3>
              {myAttendanceList.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">Belum ada catatan kehadiran.</p>
              ) : (
                myAttendanceList.map((att: any) => (
                  <div key={att.id} className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl flex items-center gap-4">
                    {att.clock_in_selfie ? (
                      <img src={att.clock_in_selfie} alt="selfie" className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-slate-700 flex items-center justify-center text-xs">No Photo</div>
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-xs">{att.date}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${att.status === 'Hadir' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                          {att.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">Masuk: <span className="text-emerald-400 font-medium">{att.clock_in_time || '-'}</span> | Pulang: <span className="text-slate-300 font-medium">{att.clock_out_time || 'Belum'}</span></p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'profil' && (
            <div className="space-y-5 animate-fadeIn">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-3xl p-6 text-center">
                <img src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} alt="" className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500 mx-auto mb-3 shadow-lg" />
                <h3 className="font-bold text-base">{currentUser.name}</h3>
                <p className="text-xs text-emerald-400 font-medium">{currentUser.position || 'Karyawan'}</p>
                <span className="inline-block mt-2 px-3 py-0.5 bg-slate-900 text-slate-400 text-[11px] rounded-full">{currentUser.department || 'Umum'}</span>
              </div>

              <div className="bg-slate-800/60 border border-slate-700/60 rounded-3xl p-5 space-y-3 text-xs">
                <h4 className="font-bold text-sm text-slate-200 border-b border-slate-700/50 pb-2">Biodata Karyawan</h4>
                <div className="flex justify-between"><span className="text-slate-400">Email ESS</span><span className="font-mono text-emerald-400">{currentUser.email}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Nomor Telepon</span><span className="font-medium">{currentUser.phone || '-'}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Tanggal Bergabung</span><span className="font-medium">{currentUser.joined_date || '-'}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Alamat</span><span className="font-medium text-right max-w-[180px] truncate">{currentUser.address || '-'}</span></div>
              </div>

              <div className="bg-gradient-to-br from-emerald-900/40 to-teal-900/40 border border-emerald-500/30 rounded-3xl p-5 space-y-3 text-xs">
                <h4 className="font-bold text-sm text-emerald-300 border-b border-emerald-500/20 pb-2">Informasi Gaji & Payroll Harian</h4>
                <div className="flex justify-between"><span className="text-slate-300">Tarif Gaji Harian</span><span className="font-bold text-emerald-400">{formatIDR(currentUser.daily_salary || 150000)} / hari</span></div>
                <div className="flex justify-between"><span className="text-slate-300">Total Hari Masuk</span><span className="font-bold">{myAttendanceList.length} Hari</span></div>
                <div className="flex justify-between pt-2 border-t border-emerald-500/20 text-sm">
                  <span className="font-bold text-white">Total Pendapatan</span>
                  <span className="font-extrabold text-emerald-400">{formatIDR(myAttendanceList.length * (currentUser.daily_salary || 150000))}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="w-full py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium rounded-2xl text-xs transition border border-red-500/20 flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Keluar dari Aplikasi
              </button>
            </div>
          )}

        </div>

        {/* Mobile Bottom Navigation Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 px-4 py-3 flex items-center justify-around z-20">
          {[
            { id: 'beranda', label: 'Beranda', icon: Shield },
            { id: 'presensi', label: 'Presensi', icon: Camera },
            { id: 'cuti', label: 'Cuti', icon: Calendar },
            { id: 'laporan', label: 'Laporan', icon: FileText },
            { id: 'profil', label: 'Profil', icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex flex-col items-center gap-1 transition ${isActive ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </div>
  );
}
