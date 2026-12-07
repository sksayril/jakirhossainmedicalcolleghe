'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Download,
  Edit3,
  Trash2,
  Eye,
  GraduationCap,
  Phone,
  Mail,
  Building,
  Award,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import {
  BATCH_OPTIONS,
  PHASE_OPTIONS,
  QUOTA_OPTIONS,
  StudentRecord,
} from '../types';
import { SharedModal } from './SharedModal';

interface StudentsViewProps {
  students: StudentRecord[];
  onRefresh: () => void;
}

const EMPTY_STUDENT = {
  rollNo: '',
  wbuhsRegNo: '',
  name: '',
  email: '',
  phone: '',
  guardianName: '',
  guardianPhone: '',
  dob: '',
  gender: 'Male',
  bloodGroup: 'O+',
  category: 'General',
  quota: 'State Quota',
  course: 'MBBS',
  batch: '2026-27',
  phase: 'Phase I (Pre-Clinical)',
  neetScore: '',
  neetAir: '',
  neetRollNo: '',
  state: 'West Bengal',
  address: '',
  hostelStatus: 'Day Scholar',
  hostelRoom: '',
  admissionStage: 'Enrolled',
  status: 'Active' as StudentRecord['status'],
  password: '',
  notes: '',
};

export default function StudentsView({ students, onRefresh }: StudentsViewProps) {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [quotaFilter, setQuotaFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [saving, setSaving] = useState(false);

  const [viewStudent, setViewStudent] = useState<StudentRecord | null>(null);

  const filtered = useMemo(() => {
    return students.filter((st) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        st.name.toLowerCase().includes(q) ||
        st.rollNo.toLowerCase().includes(q) ||
        st.phone.includes(search) ||
        (st.email && st.email.toLowerCase().includes(q)) ||
        (st.wbuhsRegNo && st.wbuhsRegNo.toLowerCase().includes(q));
      const matchesBatch = batchFilter === 'All' || st.batch === batchFilter;
      const matchesQuota = quotaFilter === 'All' || st.quota === quotaFilter;
      const matchesStatus = statusFilter === 'All' || st.status === statusFilter;
      return matchesSearch && matchesBatch && matchesQuota && matchesStatus;
    });
  }, [students, search, batchFilter, quotaFilter, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_STUDENT);
    setFormOpen(true);
  };

  const openEdit = (st: StudentRecord) => {
    setEditingId(st._id);
    setForm({
      rollNo: st.rollNo || '',
      wbuhsRegNo: st.wbuhsRegNo || '',
      name: st.name || '',
      email: st.email || '',
      phone: st.phone || '',
      guardianName: st.guardianName || '',
      guardianPhone: st.guardianPhone || '',
      dob: st.dob || '',
      gender: st.gender || 'Male',
      bloodGroup: st.bloodGroup || 'O+',
      category: st.category || 'General',
      quota: st.quota || 'State Quota',
      course: st.course || 'MBBS',
      batch: st.batch || '2026-27',
      phase: st.phase || 'Phase I (Pre-Clinical)',
      neetScore: st.neetScore || '',
      neetAir: st.neetAir || '',
      neetRollNo: st.neetRollNo || '',
      state: st.state || 'West Bengal',
      address: st.address || '',
      hostelStatus: st.hostelStatus || 'Day Scholar',
      hostelRoom: st.hostelRoom || '',
      admissionStage: st.admissionStage || 'Enrolled',
      status: st.status || 'Active',
      password: '',
      notes: st.notes || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/crm/students/${editingId}` : '/api/crm/students';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save student');
      setFormOpen(false);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Permanently delete student "${name}"?`)) return;
    try {
      const res = await fetch(`/api/crm/students/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const headers = [
      'Roll No',
      'WBUHS Reg No',
      'Name',
      'Phone',
      'Email',
      'Batch',
      'Phase',
      'Quota',
      'NEET Score',
      'Hostel',
      'Status',
    ];
    const rows = filtered.map((s) =>
      [
        s.rollNo,
        s.wbuhsRegNo || '',
        s.name,
        s.phone,
        s.email || '',
        s.batch,
        s.phase,
        s.quota,
        s.neetScore || '',
        s.hostelRoom ? `${s.hostelStatus} (${s.hostelRoom})` : s.hostelStatus,
        s.status,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `JHMCRI_Students_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Filter & Action Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, roll no, WBUHS ID, phone..."
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            />
          </div>

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
          >
            <option value="All">All Batches</option>
            {BATCH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                Batch {b}
              </option>
            ))}
          </select>

          <select
            value={quotaFilter}
            onChange={(e) => setQuotaFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
          >
            <option value="All">All Quotas</option>
            {QUOTA_OPTIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Graduated">Graduated</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Enroll Student
          </button>
        </div>
      </div>

      {/* Students Table */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Student &amp; Roll No</th>
                <th className="py-3.5 px-4">Batch &amp; Phase</th>
                <th className="py-3.5 px-4">Quota &amp; NEET</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Hostel</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <GraduationCap className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    No student records match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((st) => (
                  <tr key={st._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-black text-slate-900 text-sm">{st.name}</p>
                      <p className="font-mono text-[11px] text-teal-700 font-semibold">
                        {st.rollNo}
                        {st.wbuhsRegNo ? ` • ${st.wbuhsRegNo}` : ''}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-800">MBBS {st.batch}</p>
                      <p className="text-[11px] text-slate-500">{st.phase}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 font-semibold border border-blue-200">
                        {st.quota}
                      </span>
                      {st.neetScore && (
                        <p className="text-[11px] text-amber-700 font-bold mt-1">
                          NEET: {st.neetScore} {st.neetAir ? `(AIR ${st.neetAir})` : ''}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-semibold text-slate-800">{st.phone}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[170px]">
                        {st.email || '—'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700">{st.hostelStatus}</span>
                      {st.hostelRoom && (
                        <p className="text-[11px] text-slate-500">{st.hostelRoom}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          st.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : st.status === 'Graduated'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {st.status}
                      </span>
                      <p className="text-[10px] mt-1 font-semibold">
                        {st.portalEnabled ? (
                          <span className="text-teal-700">Portal Active</span>
                        ) : (
                          <span className="text-slate-400">No Password Set</span>
                        )}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewStudent(st)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          title="View Profile"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(st)}
                          className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 cursor-pointer"
                          title="Edit Student"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(st._id, st.name)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      <SharedModal
        open={formOpen}
        title={editingId ? 'Edit Student Record' : 'Enroll New MBBS Student'}
        subtitle="Stored in MongoDB students collection (jakirhossiandata)"
        onClose={() => setFormOpen(false)}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Roll No (auto if blank)</label>
              <input
                type="text"
                placeholder="JHMCRI-2026-001"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">WBUHS Reg No</label>
              <input
                type="text"
                value={form.wbuhsRegNo}
                onChange={(e) => setForm({ ...form, wbuhsRegNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Student Phone *</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Batch</label>
              <select
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                {BATCH_OPTIONS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Academic Phase</label>
              <select
                value={form.phase}
                onChange={(e) => setForm({ ...form, phase: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                {PHASE_OPTIONS.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Admission Quota</label>
              <select
                value={form.quota}
                onChange={(e) => setForm({ ...form, quota: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                {QUOTA_OPTIONS.map((q) => (
                  <option key={q}>{q}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">NEET Score</label>
              <input
                type="text"
                value={form.neetScore}
                onChange={(e) => setForm({ ...form, neetScore: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">NEET AIR</label>
              <input
                type="text"
                value={form.neetAir}
                onChange={(e) => setForm({ ...form, neetAir: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">NEET Roll No</label>
              <input
                type="text"
                value={form.neetRollNo}
                onChange={(e) => setForm({ ...form, neetRollNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Name</label>
              <input
                type="text"
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Guardian Phone</label>
              <input
                type="tel"
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hostel Status</label>
              <select
                value={form.hostelStatus}
                onChange={(e) => setForm({ ...form, hostelStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                <option>Day Scholar</option>
                <option>Hosteller</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hostel Room</label>
              <input
                type="text"
                placeholder="e.g. Boys Block A - 101"
                value={form.hostelRoom}
                onChange={(e) => setForm({ ...form, hostelRoom: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Student Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as StudentRecord['status'] })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Graduated">Graduated</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-teal-700" />
                {editingId
                  ? 'Reset Student Portal Password (optional)'
                  : 'Student Portal Login Password *'}
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    password: `JHM@${Math.floor(1000 + Math.random() * 9000)}`,
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-teal-300 text-[11px] font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Auto-Generate
              </button>
            </div>
            <input
              type="text"
              required={!editingId}
              minLength={4}
              placeholder={
                editingId
                  ? 'Enter new password to reset (leave blank to keep existing)'
                  : 'Set initial password for /student/portal login (min 4 chars)'
              }
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-teal-300 bg-white text-xs sm:text-sm font-mono"
            />
            <p className="text-[11px] text-teal-800">
              Student can sign in at <span className="font-mono font-bold">/student/portal</span> using their Roll No (or Email) and this password.
            </p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Permanent Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Admin Remarks</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
            >
              {saving ? 'Saving...' : editingId ? 'Update Student' : 'Save Student'}
            </button>
          </div>
        </form>
      </SharedModal>

      {/* View Student Profile Modal */}
      <SharedModal
        open={Boolean(viewStudent)}
        title={viewStudent?.name || 'Student Profile'}
        subtitle={`Roll No: ${viewStudent?.rollNo || ''} • MBBS ${viewStudent?.batch || ''}`}
        onClose={() => setViewStudent(null)}
      >
        {viewStudent && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-teal-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-teal-300 font-bold">
                  JHMCRI Student ID Card
                </p>
                <h4 className="text-lg font-black mt-0.5">{viewStudent.name}</h4>
                <p className="font-mono text-xs text-slate-300">
                  {viewStudent.rollNo} {viewStudent.wbuhsRegNo ? `| ${viewStudent.wbuhsRegNo}` : ''}
                </p>
              </div>
              <div className="text-left sm:text-right space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-200 font-bold">
                  {viewStudent.phase}
                </span>
                <p className="text-slate-300">Blood Group: {viewStudent.bloodGroup || 'O+'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-600" /> Contact &amp; Guardian
                </p>
                <p>Student Phone: <strong>{viewStudent.phone}</strong></p>
                <p className="flex items-center gap-1">
                  <Mail className="w-3 h-3 text-slate-400" /> {viewStudent.email || '—'}
                </p>
                <p>Guardian: {viewStudent.guardianName || '—'} ({viewStudent.guardianPhone || '—'})</p>
                <p>Address: {viewStudent.address || viewStudent.state || '—'}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-600" /> Admissions &amp; Hostel
                </p>
                <p>Quota: <strong>{viewStudent.quota}</strong> ({viewStudent.category || 'General'})</p>
                <p>NEET Score: <strong>{viewStudent.neetScore || '—'}</strong> (AIR: {viewStudent.neetAir || '—'})</p>
                <p className="flex items-center gap-1">
                  <Building className="w-3 h-3 text-slate-400" />{' '}
                  {viewStudent.hostelStatus} {viewStudent.hostelRoom ? `— ${viewStudent.hostelRoom}` : ''}
                </p>
                <p>Stage: <strong>{viewStudent.admissionStage}</strong></p>
              </div>
            </div>

            {viewStudent.notes && (
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900">
                <strong>Notes:</strong> {viewStudent.notes}
              </div>
            )}
          </div>
        )}
      </SharedModal>
    </div>
  );
}
