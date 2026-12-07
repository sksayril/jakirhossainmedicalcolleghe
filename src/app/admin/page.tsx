'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Menu,
  RefreshCw,
  AlertCircle,
  Loader2,
  Database,
  LogOut,
} from 'lucide-react';
import AdminAuthScreen from '@/components/admin/AdminAuthScreen';
import AdminSidebar from '@/components/admin/AdminSidebar';
import OverviewView from '@/components/admin/views/OverviewView';
import LeadsView from '@/components/admin/views/LeadsView';
import StudentsView from '@/components/admin/views/StudentsView';
import AdmissionsVerificationView from '@/components/admin/views/AdmissionsVerificationView';
import FeesView from '@/components/admin/views/FeesView';
import AttendanceView from '@/components/admin/views/AttendanceView';
import FacultyView from '@/components/admin/views/FacultyView';
import HostelView from '@/components/admin/views/HostelView';
import NoticesView from '@/components/admin/views/NoticesView';
import SettingsView from '@/components/admin/views/SettingsView';
import type {
  AdminUser,
  AttendanceRecord,
  AttendanceSession,
  CrmTab,
  EnquiryLead,
  FacultyMember,
  FeeRecord,
  HostelRoom,
  NoticeItem,
  OverviewData,
  StudentRecord,
} from '@/components/admin/types';

const TAB_TITLES: Record<CrmTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'CRM Dashboard Overview',
    subtitle: 'Live student enrollment, admission pipeline & financial pulse',
  },
  leads: {
    title: 'Admission Leads CRM',
    subtitle: 'Track NEET enquiries, counselor notes & convert applicants to students',
  },
  students: {
    title: 'Student Directory',
    subtitle: 'Manage MBBS batches, WBUHS registrations, profiles & academic phases',
  },
  admissions: {
    title: 'Admissions & Document Verification',
    subtitle: 'Verify NEET score cards, marksheets, domicile & WBUHS onboarding checklists',
  },
  fees: {
    title: 'Fees & Accounts Ledger',
    subtitle: 'Track tuition fees, hostel dues, payment modes & printable receipts',
  },
  attendance: {
    title: 'Attendance & Clinical Register',
    subtitle: 'Mark daily batch attendance across Pre-Clinical, Para-Clinical & Clinical postings',
  },
  faculty: {
    title: 'Faculty & Departments',
    subtitle: 'Manage HODs, professors, NMC faculty IDs & department rosters',
  },
  hostel: {
    title: 'Hostel & Room Allocation',
    subtitle: 'Manage boys & girls hostel blocks, bed capacities & student room assignments',
  },
  notices: {
    title: 'Notices & Circulars',
    subtitle: 'Publish and pin official academic, examination & admission circulars',
  },
  settings: {
    title: 'Settings & Admin Team',
    subtitle: 'Manage administrator accounts, profile credentials & MongoDB data',
  },
};

export default function AdminPage() {
  const [authChecking, setAuthChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [hasAdminAccounts, setHasAdminAccounts] = useState(true);

  const [activeTab, setActiveTab] = useState<CrmTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // CRM State
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [leads, setLeads] = useState<EnquiryLead[]>([]);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [feeSummary, setFeeSummary] = useState({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
  });
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>([]);
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);

  // Check session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (data.authenticated && data.admin) {
          setAdmin(data.admin);
        } else {
          setHasAdminAccounts(Boolean(data.hasAdminAccounts));
        }
      } catch (err) {
        console.error('Session check failed:', err);
      } finally {
        if (active) setAuthChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const fetchAllCrmData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        ovRes,
        leadsRes,
        studentsRes,
        feesRes,
        attRes,
        facRes,
        hostelsRes,
        noticesRes,
        adminsRes,
      ] = await Promise.all([
        fetch('/api/crm/overview', { cache: 'no-store' }),
        fetch('/api/enquiry', { cache: 'no-store' }),
        fetch('/api/crm/students', { cache: 'no-store' }),
        fetch('/api/crm/fees', { cache: 'no-store' }),
        fetch('/api/crm/attendance', { cache: 'no-store' }),
        fetch('/api/crm/faculty', { cache: 'no-store' }),
        fetch('/api/crm/hostels', { cache: 'no-store' }),
        fetch('/api/crm/notices', { cache: 'no-store' }),
        fetch('/api/crm/admins', { cache: 'no-store' }),
      ]);

      if (ovRes.status === 401) {
        setAdmin(null);
        return;
      }

      const [
        ovData,
        leadsData,
        studentsData,
        feesData,
        attData,
        facData,
        hostelsData,
        noticesData,
        adminsData,
      ] = await Promise.all([
        ovRes.json(),
        leadsRes.json(),
        studentsRes.json(),
        feesRes.json(),
        attRes.json(),
        facRes.json(),
        hostelsRes.json(),
        noticesRes.json(),
        adminsRes.json(),
      ]);

      if (ovData.success) setOverview(ovData);
      if (leadsData.success) setLeads(leadsData.enquiries || []);
      if (studentsData.success) setStudents(studentsData.students || []);
      if (feesData.success) {
        setFees(feesData.fees || []);
        if (feesData.summary) setFeeSummary(feesData.summary);
      }
      if (attData.success) {
        setAttendanceRecords(attData.records || []);
        setAttendanceSessions(attData.sessions || []);
      }
      if (facData.success) setFaculty(facData.faculty || []);
      if (hostelsData.success) setRooms(hostelsData.rooms || []);
      if (noticesData.success) setNotices(noticesData.notices || []);
      if (adminsData.success) setAdminsList(adminsData.admins || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to synchronize with MongoDB.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!admin) return;
    const timer = setTimeout(() => {
      void fetchAllCrmData();
    }, 0);
    return () => clearTimeout(timer);
  }, [admin, fetchAllCrmData]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAdmin(null);
  };

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/crm/seed', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to populate data');
      await fetchAllCrmData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Seed failed');
    } finally {
      setSeeding(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
          <p className="text-xs font-semibold text-slate-300">
            Verifying Admin Session &amp; MongoDB Connection...
          </p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <AdminAuthScreen
        hasAdminAccounts={hasAdminAccounts}
        onAuthenticated={(loggedInAdmin) => setAdmin(loggedInAdmin)}
      />
    );
  }

  const headerInfo = TAB_TITLES[activeTab];
  const newLeadCount = leads.filter((l) => l.status === 'New').length;

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900">
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        admin={admin}
        onLogout={handleLogout}
        badges={{
          newLeads: newLeadCount,
          totalStudents: students.length,
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-xl border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-black text-slate-900 truncate">
                {headerInfo.title}
              </h1>
              <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                {headerInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Database className="w-3.5 h-3.5" />
              <span>jakirhossiandata</span>
            </div>

            <button
              type="button"
              onClick={fetchAllCrmData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{loading ? 'Syncing...' : 'Sync DB'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Content Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto space-y-5">
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">MongoDB Sync Notice</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewView
              data={overview}
              loading={loading}
              seeding={seeding}
              onSeedData={handleSeedData}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'leads' && (
            <LeadsView
              leads={leads}
              onRefresh={fetchAllCrmData}
              onConvertedToStudent={() => setActiveTab('students')}
            />
          )}

          {activeTab === 'students' && (
            <StudentsView students={students} onRefresh={fetchAllCrmData} />
          )}

          {activeTab === 'admissions' && (
            <AdmissionsVerificationView students={students} onRefresh={fetchAllCrmData} />
          )}

          {activeTab === 'fees' && (
            <FeesView
              fees={fees}
              summary={feeSummary}
              students={students}
              onRefresh={fetchAllCrmData}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceView
              students={students}
              sessions={attendanceSessions}
              existingRecords={attendanceRecords}
              onRefresh={fetchAllCrmData}
            />
          )}

          {activeTab === 'faculty' && (
            <FacultyView faculty={faculty} onRefresh={fetchAllCrmData} />
          )}

          {activeTab === 'hostel' && (
            <HostelView
              rooms={rooms}
              students={students}
              onRefresh={fetchAllCrmData}
            />
          )}

          {activeTab === 'notices' && (
            <NoticesView notices={notices} onRefresh={fetchAllCrmData} />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              currentAdmin={admin}
              adminsList={adminsList}
              seeding={seeding}
              onSeedData={handleSeedData}
              onProfileUpdated={setAdmin}
              onRefresh={fetchAllCrmData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
