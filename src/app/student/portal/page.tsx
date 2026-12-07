'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  GraduationCap,
  IdCard,
  BookOpen,
  CalendarCheck2,
  IndianRupee,
  Megaphone,
  LogOut,
  Lock,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  Printer,
  Search,
  KeyRound,
  Pin,
  Clock,
} from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';
import StudentIdCard from '@/components/student/StudentIdCard';
import { MBBS_SYLLABUS_PHASES } from '@/components/student/syllabusData';
import {
  AttendanceRecord,
  FeeRecord,
  NoticeItem,
  StudentRecord,
  formatINR,
} from '@/components/admin/types';

type PortalTab = 'overview' | 'idcard' | 'syllabus' | 'attendance' | 'fees' | 'notices';

export default function StudentPortalPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');

  // Login form
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard data
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [feeSummary, setFeeSummary] = useState({ totalBilled: 0, totalPaid: 0, totalPending: 0 });
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [attSummary, setAttSummary] = useState({
    totalClasses: 0,
    attendedClasses: 0,
    percentage: 0,
  });
  const [notices, setNotices] = useState<NoticeItem[]>([]);

  // Syllabus UI
  const [selectedPhaseKey, setSelectedPhaseKey] = useState<string>('Phase I (Pre-Clinical)');
  const [syllabusSearch, setSyllabusSearch] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/student/me', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (data.authenticated && data.student) {
          setStudent(data.student);
          if (data.student.phase) setSelectedPhaseKey(data.student.phase);
        }
      } catch (err) {
        console.error('Student auth check failed:', err);
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadPortalData = useCallback(async () => {
    try {
      const res = await fetch('/api/student/dashboard', { cache: 'no-store' });
      if (res.status === 401) {
        setStudent(null);
        return;
      }
      const data = await res.json();
      if (data.success) {
        if (data.student) setStudent(data.student);
        setFees(data.fees || []);
        if (data.feeSummary) setFeeSummary(data.feeSummary);
        setAttendance(data.attendance || []);
        if (data.attendanceSummary) setAttSummary(data.attendanceSummary);
        setNotices(data.notices || []);
      }
    } catch (err) {
      console.error('Failed to load student portal data:', err);
    }
  }, []);

  useEffect(() => {
    if (!student) return;
    const timer = setTimeout(() => {
      void loadPortalData();
    }, 0);
    return () => clearTimeout(timer);
  }, [student?._id, loadPortalData, student]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await fetch('/api/student/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Login failed');
      }
      setStudent(data.student);
      if (data.student?.phase) setSelectedPhaseKey(data.student.phase);
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/student/logout', { method: 'POST' });
    setStudent(null);
    setPassword('');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    setPwError(null);
    try {
      const res = await fetch('/api/student/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update password');
      setPwMessage('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: unknown) {
      setPwError(err instanceof Error ? err.message : 'Error updating password');
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
          <p className="text-xs text-slate-300 font-semibold">Loading Student Portal...</p>
        </div>
      </div>
    );
  }

  // STUDENT LOGIN VIEW
  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 text-white relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative w-full max-w-md p-7 sm:p-9 rounded-3xl bg-slate-900/85 backdrop-blur-2xl border border-white/15 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="relative h-10 w-44">
              <Image
                src={SITE_INFO.logo}
                alt={SITE_INFO.shortName}
                fill
                priority
                className="object-contain object-left brightness-0 invert"
              />
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 text-[10px] font-bold border border-teal-500/30">
              Student Portal
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black tracking-tight text-white">
              MBBS Student Sign In
            </h1>
            <p className="text-xs text-slate-300">
              Access your Digital Student ID Card, WBUHS Syllabus, Attendance &amp; Fee Receipts.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Roll Number or Registered Email
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. JHMCRI-2026-001"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Student Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password provided by College Admin"
                  className="w-full pl-10 pr-11 py-3 bg-white/5 border border-white/15 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Enter Student Portal'
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-1 text-teal-300 hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              College Website
            </Link>
            <Link href="/admin" className="text-slate-300 hover:text-white">
              Admin Login →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeSyllabusPhase =
    MBBS_SYLLABUS_PHASES.find((p) => p.key === selectedPhaseKey) || MBBS_SYLLABUS_PHASES[0];

  const filteredSubjects = activeSyllabusPhase.subjects.filter((s) => {
    if (!syllabusSearch) return true;
    const q = syllabusSearch.toLowerCase();
    return (
      s.subject.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q) ||
      s.topics.some((t) => t.toLowerCase().includes(q))
    );
  });

  const navItems: { id: PortalTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'My Dashboard', icon: GraduationCap },
    { id: 'idcard', label: 'Student ID Card', icon: IdCard },
    { id: 'syllabus', label: 'MBBS Syllabus', icon: BookOpen },
    { id: 'attendance', label: 'My Attendance', icon: CalendarCheck2 },
    { id: 'fees', label: 'Fee Receipts', icon: IndianRupee },
    { id: 'notices', label: 'Notice Board', icon: Megaphone },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Top Portal Header */}
      <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="relative h-9 w-40 shrink-0">
              <Image
                src={SITE_INFO.logo}
                alt={SITE_INFO.shortName}
                fill
                className="object-contain object-left brightness-0 invert"
              />
            </Link>
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-[11px] font-bold">
              Student Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white">{student.name}</p>
              <p className="text-[10px] font-mono text-teal-300">{student.rollNo}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Pill Strip */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Portal Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  {student.course} • Batch {student.batch} • {student.quota}
                </p>
                <h2 className="text-2xl sm:text-3xl font-black">{student.name}</h2>
                <p className="text-xs text-slate-300">
                  Roll No: <strong className="font-mono text-white">{student.rollNo}</strong> •{' '}
                  {student.phase}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('idcard')}
                  className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer"
                >
                  <IdCard className="w-4 h-4" />
                  View My ID Card
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('syllabus')}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-2 cursor-pointer border border-white/15"
                >
                  <BookOpen className="w-4 h-4" />
                  My Phase Syllabus
                </button>
              </div>
            </div>

            {/* KPI Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-bold uppercase text-slate-500">Attendance Rate</p>
                <p className="text-3xl font-black text-teal-700 mt-1">{attSummary.percentage}%</p>
                <p className="text-xs text-slate-500 mt-1">
                  {attSummary.attendedClasses} of {attSummary.totalClasses} classes attended
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-bold uppercase text-slate-500">Fees Paid</p>
                <p className="text-3xl font-black text-emerald-700 mt-1">
                  {formatINR(feeSummary.totalPaid)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Pending Dues: {formatINR(feeSummary.totalPending)}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <p className="text-xs font-bold uppercase text-slate-500">Campus Accommodation</p>
                <p className="text-xl font-black text-slate-900 mt-2">{student.hostelStatus}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {student.hostelRoom || 'Day Scholar / No room assigned'}
                </p>
              </div>
            </div>

            {/* Profile & Password Change */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 text-xs">
                <h3 className="text-base font-black text-slate-900">Academic &amp; Personal Profile</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">WBUHS Registration</span>
                    <strong className="font-mono">{student.wbuhsRegNo || 'Pending Allotment'}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">NEET Score / AIR</span>
                    <strong>{student.neetScore || '—'} {student.neetAir ? `(AIR ${student.neetAir})` : ''}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">Phone &amp; Email</span>
                    <strong>{student.phone}</strong>
                    <p className="text-slate-500 truncate">{student.email || '—'}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 font-bold uppercase text-[10px] block">Guardian</span>
                    <strong>{student.guardianName || '—'}</strong>
                    <p className="text-slate-500">{student.guardianPhone || '—'}</p>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 text-xs"
              >
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-teal-600" />
                  Update Portal Password
                </h3>
                {pwMessage && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
                    {pwMessage}
                  </div>
                )}
                {pwError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                    {pwError}
                  </div>
                )}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
                >
                  Change Password
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'idcard' && <StudentIdCard student={student} />}

        {activeTab === 'syllabus' && (
          <div className="space-y-5">
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  NMC &amp; WBUHS CBME MBBS Syllabus
                </h2>
                <p className="text-xs text-slate-500">
                  Your current enrolled phase:{' '}
                  <strong className="text-teal-700">{student.phase}</strong>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={syllabusSearch}
                    onChange={(e) => setSyllabusSearch(e.target.value)}
                    placeholder="Search topic or subject..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer print:hidden"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Syllabus
                </button>
              </div>
            </div>

            {/* Phase Selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar print:hidden">
              {MBBS_SYLLABUS_PHASES.map((phase) => {
                const isCurrentStudentPhase = phase.key === student.phase;
                const isSelected = phase.key === activeSyllabusPhase.key;
                return (
                  <button
                    key={phase.key}
                    type="button"
                    onClick={() => setSelectedPhaseKey(phase.key)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    <span>{phase.key}</span>
                    {isCurrentStudentPhase && (
                      <span className="px-1.5 py-0.2 rounded bg-teal-500 text-slate-950 text-[9px] font-black">
                        YOU
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Phase Header */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-900 to-slate-900 text-white space-y-1">
              <h3 className="text-base sm:text-lg font-black">{activeSyllabusPhase.title}</h3>
              <p className="text-xs text-teal-200">
                Duration: {activeSyllabusPhase.duration} • Exam: {activeSyllabusPhase.universityExam}
              </p>
            </div>

            {/* Subjects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSubjects.map((sub) => (
                <div
                  key={sub.code}
                  className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 font-mono text-[10px] font-bold">
                        {sub.code}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {sub.department}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-slate-900">{sub.subject}</h4>
                    <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 inline-block">
                      {sub.hours}
                    </p>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
                      {sub.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black text-slate-900">My Attendance Record</h2>
                <p className="text-xs text-slate-500">
                  Overall: <strong>{attSummary.percentage}%</strong> ({attSummary.attendedClasses}/
                  {attSummary.totalClasses} sessions)
                </p>
              </div>
            </div>
            {attendance.length === 0 ? (
              <p className="p-10 text-center text-xs text-slate-400">
                No attendance entries recorded for your roll number yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Session Type</th>
                      <th className="py-3 px-4">Faculty</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendance.map((rec, idx) => (
                      <tr key={rec._id || idx}>
                        <td className="py-3 px-4 font-mono font-semibold">{rec.date}</td>
                        <td className="py-3 px-4 font-bold text-slate-800">{rec.department}</td>
                        <td className="py-3 px-4 text-slate-600">{rec.sessionType || 'Lecture'}</td>
                        <td className="py-3 px-4 text-slate-600">{rec.facultyName || 'Faculty'}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              rec.status === 'Present' || rec.status === 'On Duty'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rec.status === 'Late'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'fees' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-black text-slate-900">Fee Ledger &amp; Receipts</h2>
                <p className="text-xs text-slate-500">
                  Paid: <strong className="text-emerald-700">{formatINR(feeSummary.totalPaid)}</strong>{' '}
                  • Pending:{' '}
                  <strong className="text-amber-700">{formatINR(feeSummary.totalPending)}</strong>
                </p>
              </div>
            </div>
            {fees.length === 0 ? (
              <p className="p-10 text-center text-xs text-slate-400">
                No fee receipts recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-3 px-4">Receipt No</th>
                      <th className="py-3 px-4">Fee Type</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Paid</th>
                      <th className="py-3 px-4">Mode</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fees.map((fee) => (
                      <tr key={fee._id}>
                        <td className="py-3 px-4 font-mono font-bold">{fee.receiptNo}</td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-800">{fee.feeType}</p>
                          <p className="text-[11px] text-slate-500">{fee.semester}</p>
                        </td>
                        <td className="py-3 px-4 font-bold">{formatINR(fee.amount)}</td>
                        <td className="py-3 px-4 font-bold text-emerald-700">
                          {formatINR(fee.paidAmount)}
                        </td>
                        <td className="py-3 px-4">{fee.paymentMode}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                              fee.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {fee.status === 'Paid' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {fee.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'notices' && (
          <div className="space-y-4">
            {notices.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-400">
                No notices published at this time.
              </div>
            ) : (
              notices.map((n) => (
                <div
                  key={n._id}
                  className={`p-5 rounded-2xl bg-white border shadow-sm space-y-2 ${
                    n.pinned ? 'border-teal-300' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {n.pinned && (
                      <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold inline-flex items-center gap-1">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {n.category}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-slate-900">{n.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{n.content}</p>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
