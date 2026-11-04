'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Users,
  Search,
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Trash2,
  Edit3,
  ExternalLink,
  Shield,
  KeyRound,
  LogOut,
  MessageCircle,
  Award,
  ChevronRight,
  Filter,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';

interface Enquiry {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  neetScore?: string;
  state?: string;
  course?: string;
  message?: string;
  source?: string;
  status: 'New' | 'Contacted' | 'Follow-Up' | 'Admitted' | 'Closed';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface Stats {
  total: number;
  new: number;
  contacted: number;
  admitted: number;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, new: 0, contacted: 0, admitted: 0 });
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sourceFilter, setSourceFilter] = useState<string>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<string>('');

  // Check stored auth session
  useEffect(() => {
    const saved = localStorage.getItem('jhmcri_admin_session');
    if (saved === 'authenticated') {
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch enquiries from MongoDB API
  const fetchEnquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/enquiry', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load records from MongoDB');
      }
      setEnquiries(data.enquiries || []);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err: any) {
      console.error('Fetch enquiries error:', err);
      setError(err.message || 'Database error occurred. Check connection string.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchEnquiries();
    }
  }, [isAuthenticated]);

  // Handle Admin Passcode Login
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default passcodes for effortless access
    if (passwordInput === 'admin' || passwordInput === 'admin123' || passwordInput === 'jhmcri2026') {
      setIsAuthenticated(true);
      localStorage.setItem('jhmcri_admin_session', 'authenticated');
      setLoginError(null);
    } else {
      setLoginError('Invalid Passcode! Try "admin" or "admin123"');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('jhmcri_admin_session');
    setPasswordInput('');
  };

  // Update Status in MongoDB
  const handleStatusChange = async (id: string, newStatus: Enquiry['status']) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update status');

      // Optimistic state update
      setEnquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status: newStatus } : item))
      );
      // Refresh stats
      fetchEnquiries();
    } catch (err: any) {
      alert(`Error updating status: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Save Counseling Remark / Note
  const handleSaveNotes = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: notesDraft }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save notes');

      setEnquiries((prev) =>
        prev.map((item) => (item._id === id ? { ...item, notes: notesDraft } : item))
      );
      setEditingNotesId(null);
    } catch (err: any) {
      alert(`Error saving notes: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete Enquiry
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete the enquiry from "${name}"?`)) {
      return;
    }
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete');

      setEnquiries((prev) => prev.filter((item) => item._id !== id));
      fetchEnquiries();
    } catch (err: any) {
      alert(`Error deleting record: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Export to CSV
  const handleExportCSV = () => {
    if (enquiries.length === 0) {
      alert('No enquiries to export.');
      return;
    }

    const headers = [
      'ID',
      'Name',
      'Phone',
      'Email',
      'NEET Score',
      'State',
      'Stream / Course',
      'Status',
      'Source',
      'Counseling Notes',
      'Candidate Message',
      'Created At'
    ];

    const rows = filteredEnquiries.map((e) => [
      `"${e._id}"`,
      `"${(e.name || '').replace(/"/g, '""')}"`,
      `"${e.phone || ''}"`,
      `"${e.email || ''}"`,
      `"${e.neetScore || ''}"`,
      `"${e.state || ''}"`,
      `"${(e.course || '').replace(/"/g, '""')}"`,
      `"${e.status || 'New'}"`,
      `"${e.source || ''}"`,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`,
      `"${new Date(e.createdAt).toLocaleString('en-IN')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `JHMCRI_Admissions_Enquiries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered & Searched list
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesSearch =
        search === '' ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.phone.includes(search) ||
        (item.email && item.email.toLowerCase().includes(search.toLowerCase())) ||
        (item.state && item.state.toLowerCase().includes(search.toLowerCase())) ||
        (item.neetScore && item.neetScore.toLowerCase().includes(search.toLowerCase())) ||
        (item.course && item.course.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesSource = sourceFilter === 'All' || item.source === sourceFilter;

      return matchesSearch && matchesStatus && matchesSource;
    });
  }, [enquiries, search, statusFilter, sourceFilter]);

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-teal-500/10 via-transparent to-transparent pointer-events-none" />

        <div className="relative w-full max-w-md p-8 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl text-center space-y-6">
          <div className="flex justify-center">
            <div className="relative h-14 w-60 aspect-[312/67]">
              <Image
                src={SITE_INFO.logo}
                alt={SITE_INFO.name}
                fill
                priority
                className="object-contain brightness-0 invert"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30">
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Authentication Portal</span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              JHMCRI Admissions Desk
            </h2>
            <p className="text-xs text-slate-300">
              Enter admin passcode to access candidate leads &amp; enquiries
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-left space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Passcode / Secret PIN</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="Enter passcode (e.g. admin)"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:bg-white/15 transition-all text-sm"
                  autoFocus
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-teal-500/25 transition-all cursor-pointer"
            >
              Unlock Admin Dashboard
            </button>
          </form>

          <div className="pt-2 text-xs text-slate-400 space-y-1 border-t border-white/10">
            <p>💡 Quick Access Passcode: <strong className="text-teal-300 font-mono">admin</strong></p>
            <p>MongoDB Database: <strong className="text-amber-300 font-mono">jakirhossain / enquiries</strong></p>
            <Link href="/" className="inline-block mt-3 text-teal-400 hover:underline">
              ← Return to College Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // MAIN ADMIN DASHBOARD
  return (
    <div className="min-h-screen bg-slate-100/90 text-slate-900 flex flex-col selection:bg-teal-700 selection:text-white">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative h-10 w-44 aspect-[312/67]">
                <Image
                  src={SITE_INFO.logo}
                  alt={SITE_INFO.name}
                  fill
                  priority
                  className="object-contain brightness-0 invert"
                />
              </div>
            </Link>
            <div className="h-6 w-px bg-slate-700 hidden sm:block" />
            <div className="hidden sm:flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-bold border border-teal-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                MongoDB Connected
              </span>
              <span className="text-xs text-slate-400 font-mono">/jakirhossain</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={fetchEnquiries}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer transition-all"
              title="Reload data from MongoDB"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
              <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md cursor-pointer transition-all"
              title="Download spreadsheet"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Website</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-xs font-semibold border border-rose-800/60 cursor-pointer transition-all"
              title="Sign out of Admin session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Welcome & Database Status Notice */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Admissions Lead &amp; Enquiry Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Real-time synchronization with MongoDB Atlas database for MBBS 2026 aspirant enquiries.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-medium self-start sm:self-auto">
            Total in Database: <strong className="text-teal-800 font-bold">{enquiries.length}</strong> leads
          </div>
        </div>

        {/* Database Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3 shadow-sm">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm">MongoDB Connection Notice</h4>
              <p className="text-xs leading-relaxed">{error}</p>
              <p className="text-[11px] text-rose-600">
                Tip: Make sure the MongoDB cluster IP access list allows connections (e.g. 0.0.0.0/0).
              </p>
            </div>
          </div>
        )}

        {/* 4 Overview Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <div className="neu-flat p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 border border-blue-200">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enquiries</p>
              <h3 className="text-2xl font-black text-slate-900">{stats.total || enquiries.length}</h3>
            </div>
          </div>

          <div className="neu-flat p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">New / Pending</p>
              <h3 className="text-2xl font-black text-amber-700">
                {stats.new || enquiries.filter((e) => e.status === 'New').length}
              </h3>
            </div>
          </div>

          <div className="neu-flat p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 border border-purple-200">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contacted</p>
              <h3 className="text-2xl font-black text-purple-700">
                {stats.contacted || enquiries.filter((e) => e.status === 'Contacted').length}
              </h3>
            </div>
          </div>

          <div className="neu-flat p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Admitted</p>
              <h3 className="text-2xl font-black text-emerald-700">
                {stats.admitted || enquiries.filter((e) => e.status === 'Admitted').length}
              </h3>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="neu-flat p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            {/* Search input */}
            <div className="relative w-full md:flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search candidate name, mobile, email, NEET score, state..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-600 transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-700"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Status Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {['All', 'New', 'Contacted', 'Follow-Up', 'Admitted', 'Closed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                    statusFilter === tab
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Enquiries List / Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
            <span>Showing {filteredEnquiries.length} matching enquiries</span>
            <span>Sorted by newest submission</span>
          </div>

          {filteredEnquiries.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-white border border-slate-200/80 shadow-sm space-y-3">
              <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">No Enquiries Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {search || statusFilter !== 'All'
                  ? 'No records match your active search or status filters. Try clearing your search filters.'
                  : 'Candidate submissions from the "Enquiry Now" popup or Contact form will appear here automatically.'}
              </p>
              {(search || statusFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold shadow-sm"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredEnquiries.map((enquiry) => {
                const rawPhone = (enquiry.phone || '').replace(/\D/g, '');
                const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

                const statusColors = {
                  New: 'bg-amber-100 text-amber-800 border-amber-300',
                  Contacted: 'bg-blue-100 text-blue-800 border-blue-300',
                  'Follow-Up': 'bg-purple-100 text-purple-800 border-purple-300',
                  Admitted: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                  Closed: 'bg-slate-100 text-slate-800 border-slate-300',
                };

                return (
                  <div
                    key={enquiry._id}
                    className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-4 relative"
                  >
                    {/* Top Row: Candidate details & Action Buttons */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                            {enquiry.name}
                          </h3>

                          {/* Status Pill Badge */}
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              statusColors[enquiry.status] || 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {enquiry.status}
                          </span>

                          {/* Source Tag */}
                          <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                            {enquiry.source || 'Enquiry Form'}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(enquiry.createdAt).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            })}
                          </span>
                          {enquiry.state && (
                            <span className="flex items-center gap-1 text-slate-600">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {enquiry.state}
                            </span>
                          )}
                          {enquiry.neetScore && (
                            <span className="flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                              <Award className="w-3.5 h-3.5 text-amber-600" />
                              NEET: {enquiry.neetScore}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quick Communication Actions (Call, WhatsApp, Email, Delete) */}
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Direct Call */}
                        <a
                          href={`tel:${enquiry.phone}`}
                          className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition-colors flex items-center gap-1 text-xs font-bold"
                          title="Call Candidate"
                        >
                          <Phone className="w-4 h-4" />
                          <span className="hidden md:inline">Call</span>
                        </a>

                        {/* WhatsApp Direct */}
                        <a
                          href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                            `Hello ${enquiry.name}, this is Jakir Hossain Medical College & Research Institute Admissions Counseling Desk regarding your MBBS enquiry.`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors flex items-center gap-1 text-xs font-bold"
                          title="WhatsApp Candidate"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span className="hidden md:inline">WhatsApp</span>
                        </a>

                        {/* Email if available */}
                        {enquiry.email && (
                          <a
                            href={`mailto:${enquiry.email}?subject=${encodeURIComponent(
                              'MBBS Admission 2026 - Jakir Hossain Medical College'
                            )}`}
                            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 transition-colors flex items-center gap-1 text-xs font-bold"
                            title="Email Candidate"
                          >
                            <Mail className="w-4 h-4" />
                          </a>
                        )}

                        {/* Delete button */}
                        <button
                          onClick={() => handleDelete(enquiry._id, enquiry.name)}
                          disabled={updatingId === enquiry._id}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                          title="Delete Lead"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Middle Grid: Phone, Email, Interested Course */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Phone Number</span>
                        <a href={`tel:${enquiry.phone}`} className="font-mono font-bold text-slate-800 hover:text-teal-700">
                          {enquiry.phone}
                        </a>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Email Address</span>
                        <span className="text-slate-800 font-medium truncate block">
                          {enquiry.email || '—'}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Interested Stream</span>
                        <span className="text-teal-800 font-bold truncate block">
                          {enquiry.course || 'MBBS Program'}
                        </span>
                      </div>
                    </div>

                    {/* Candidate Query / Message (if provided) */}
                    {enquiry.message && (
                      <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 text-xs text-slate-700 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Candidate&apos;s Message:
                        </span>
                        <p className="leading-relaxed italic">&ldquo;{enquiry.message}&rdquo;</p>
                      </div>
                    )}

                    {/* Bottom Status Changer & Counselor Notes */}
                    <div className="pt-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs border-t border-slate-100">
                      {/* Status Dropdown */}
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-600">Update Status:</span>
                        <select
                          value={enquiry.status}
                          disabled={updatingId === enquiry._id}
                          onChange={(e) =>
                            handleStatusChange(enquiry._id, e.target.value as Enquiry['status'])
                          }
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer shadow-sm"
                        >
                          <option value="New">🟡 New Lead</option>
                          <option value="Contacted">🔵 Contacted</option>
                          <option value="Follow-Up">🟣 Follow-Up Needed</option>
                          <option value="Admitted">🟢 Admitted / Enrolled</option>
                          <option value="Closed">⚪ Closed / Inactive</option>
                        </select>
                      </div>

                      {/* Counselor Notes / Remark */}
                      <div className="flex-1 max-w-md w-full">
                        {editingNotesId === enquiry._id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={notesDraft}
                              onChange={(e) => setNotesDraft(e.target.value)}
                              placeholder="Write counselor note / call summary..."
                              className="w-full px-2.5 py-1 text-xs bg-white border border-teal-500 rounded-lg outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveNotes(enquiry._id)}
                              className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold text-xs shrink-0 cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingNotesId(null)}
                              className="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs shrink-0 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => {
                              setEditingNotesId(enquiry._id);
                              setNotesDraft(enquiry.notes || '');
                            }}
                            className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 cursor-pointer text-slate-600 transition-colors"
                            title="Click to edit counseling notes"
                          >
                            <span className="truncate text-[11px]">
                              {enquiry.notes ? (
                                <span>📝 <strong>Note:</strong> {enquiry.notes}</span>
                              ) : (
                                <span className="text-slate-400 italic">+ Add counselor note...</span>
                              )}
                            </span>
                            <Edit3 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Admin Footer */}
      <footer className="mt-12 py-4 px-6 border-t border-slate-200 bg-white text-center text-xs text-slate-500">
        Jakir Hossain Medical College &amp; Research Institute — Admissions Administration Portal • Connected to MongoDB Cluster0
      </footer>
    </div>
  );
}

