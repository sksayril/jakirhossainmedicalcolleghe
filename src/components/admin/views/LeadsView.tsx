'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Award,
  MessageCircle,
  Trash2,
  Edit3,
  Download,
  Plus,
  UserCheck,
} from 'lucide-react';
import { EnquiryLead, QUOTA_OPTIONS } from '../types';
import { SharedModal } from './SharedModal';

interface LeadsViewProps {
  leads: EnquiryLead[];
  onRefresh: () => void;
  onConvertedToStudent: () => void;
}

export default function LeadsView({
  leads,
  onRefresh,
  onConvertedToStudent,
}: LeadsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  // Add Lead Modal
  const [addOpen, setAddOpen] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    email: '',
    neetScore: '',
    state: 'West Bengal',
    course: 'MBBS Program',
    source: 'Walk-in / Phone Desk',
    notes: '',
  });
  const [savingLead, setSavingLead] = useState(false);

  // Convert Lead to Student Modal
  const [convertLead, setConvertLead] = useState<EnquiryLead | null>(null);
  const [convertQuota, setConvertQuota] = useState('State Quota');
  const [convertBatch, setConvertBatch] = useState('2026-27');
  const [convertPassword, setConvertPassword] = useState('student123');
  const [converting, setConverting] = useState(false);

  const filteredLeads = useMemo(() => {
    return leads.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        item.name.toLowerCase().includes(q) ||
        item.phone.includes(search) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        (item.state && item.state.toLowerCase().includes(q)) ||
        (item.neetScore && item.neetScore.toLowerCase().includes(q));
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [leads, search, statusFilter]);

  const handleStatusChange = async (id: string, status: EnquiryLead['status']) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Update failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error updating status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: notesDraft }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save note');
      setEditingNotesId(null);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error saving notes');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete admission lead "${name}"?`)) return;
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/enquiry/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error deleting lead');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLead(true);
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to add lead');
      setAddOpen(false);
      setLeadForm({
        name: '',
        phone: '',
        email: '',
        neetScore: '',
        state: 'West Bengal',
        course: 'MBBS Program',
        source: 'Walk-in / Phone Desk',
        notes: '',
      });
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error creating lead');
    } finally {
      setSavingLead(false);
    }
  };

  const handleConvertToStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertLead) return;
    setConverting(true);
    try {
      const studentRes = await fetch('/api/crm/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: convertLead.name,
          phone: convertLead.phone,
          email: convertLead.email || '',
          neetScore: convertLead.neetScore || '',
          state: convertLead.state || 'West Bengal',
          course: 'MBBS',
          batch: convertBatch,
          quota: convertQuota,
          password: convertPassword,
          admissionStage: 'Document Verification',
          notes: convertLead.notes || `Converted from lead (${convertLead.source || 'Enquiry'})`,
        }),
      });
      const studentData = await studentRes.json();
      if (!studentRes.ok || !studentData.success) {
        throw new Error(studentData.error || 'Failed to create student');
      }

      await fetch(`/api/enquiry/${convertLead._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Admitted' }),
      });

      setConvertLead(null);
      onRefresh();
      onConvertedToStudent();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Conversion failed');
    } finally {
      setConverting(false);
    }
  };

  const handleExportCSV = () => {
    if (!filteredLeads.length) return;
    const headers = ['Name', 'Phone', 'Email', 'NEET Score', 'State', 'Course', 'Status', 'Source', 'Notes', 'Created At'];
    const rows = filteredLeads.map((e) =>
      [
        e.name,
        e.phone,
        e.email || '',
        e.neetScore || '',
        e.state || '',
        e.course || '',
        e.status,
        e.source || '',
        e.notes || '',
        new Date(e.createdAt).toLocaleString('en-IN'),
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
    link.download = `JHMCRI_Leads_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lead by name, phone, email, NEET score, state..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'New', 'Contacted', 'Follow-Up', 'Admitted', 'Closed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === tab
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/90 space-y-2">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Admission Leads Found</h3>
          <p className="text-xs text-slate-500">
            New enquiries from the website or manually added walk-in leads will show up here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredLeads.map((lead) => {
            const rawPhone = (lead.phone || '').replace(/\D/g, '');
            const cleanPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
            const statusColors: Record<string, string> = {
              New: 'bg-amber-100 text-amber-800 border-amber-300',
              Contacted: 'bg-blue-100 text-blue-800 border-blue-300',
              'Follow-Up': 'bg-purple-100 text-purple-800 border-purple-300',
              Admitted: 'bg-emerald-100 text-emerald-800 border-emerald-300',
              Closed: 'bg-slate-100 text-slate-700 border-slate-300',
            };

            return (
              <div
                key={lead._id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-black text-slate-900">{lead.name}</h4>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          statusColors[lead.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {lead.status}
                      </span>
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md">
                        {lead.source || 'Enquiry Form'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {new Date(lead.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                      {lead.state && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {lead.state}
                        </span>
                      )}
                      {lead.neetScore && (
                        <span className="flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          NEET: {lead.neetScore}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {lead.status !== 'Admitted' && (
                      <button
                        type="button"
                        onClick={() => setConvertLead(lead)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                        title="Convert lead into enrolled student"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Convert to Student
                      </button>
                    )}

                    <a
                      href={`tel:${lead.phone}`}
                      className="p-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-bold flex items-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    <a
                      href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                        `Hello ${lead.name}, this is Jakir Hossain Medical College & Research Institute Admissions Desk regarding your MBBS enquiry.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>

                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(lead._id, lead.name)}
                      disabled={updatingId === lead._id}
                      className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Phone</span>
                    <span className="font-mono font-bold text-slate-800">{lead.phone}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Email</span>
                    <span className="font-medium text-slate-700 truncate block">
                      {lead.email || '—'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">Course</span>
                    <span className="font-bold text-teal-800">{lead.course || 'MBBS Program'}</span>
                  </div>
                </div>

                {lead.message && (
                  <p className="text-xs text-slate-600 italic bg-slate-50/80 p-3 rounded-xl border border-slate-100">
                    &ldquo;{lead.message}&rdquo;
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-600">Stage:</span>
                    <select
                      value={lead.status}
                      disabled={updatingId === lead._id}
                      onChange={(e) =>
                        handleStatusChange(lead._id, e.target.value as EnquiryLead['status'])
                      }
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-semibold text-slate-800 cursor-pointer"
                    >
                      <option value="New">New Lead</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Follow-Up">Follow-Up</option>
                      <option value="Admitted">Admitted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  <div className="flex-1 max-w-md w-full">
                    {editingNotesId === lead._id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Add counselor call summary..."
                          className="w-full px-2.5 py-1 border border-teal-500 rounded-lg text-xs"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveNotes(lead._id)}
                          className="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-bold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNotesId(null)}
                          className="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          setEditingNotesId(lead._id);
                          setNotesDraft(lead.notes || '');
                        }}
                        className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 cursor-pointer"
                      >
                        <span className="truncate text-[11px] text-slate-600">
                          {lead.notes || '+ Add counselor note...'}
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

      {/* Add Lead Modal */}
      <SharedModal
        open={addOpen}
        title="Add Walk-In / Phone Admission Lead"
        subtitle="Record a new MBBS aspirant enquiry into MongoDB"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Candidate Name *</label>
              <input
                type="text"
                required
                value={leadForm.name}
                onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={leadForm.phone}
                onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
              <input
                type="email"
                value={leadForm.email}
                onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">NEET Score</label>
              <input
                type="text"
                placeholder="e.g. 540 / 720"
                value={leadForm.neetScore}
                onChange={(e) => setLeadForm({ ...leadForm, neetScore: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                value={leadForm.state}
                onChange={(e) => setLeadForm({ ...leadForm, state: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Lead Source</label>
              <select
                value={leadForm.source}
                onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Walk-in / Phone Desk</option>
                <option>Counselling Camp</option>
                <option>WBMCC Portal</option>
                <option>Referral</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Counselor Notes</label>
            <textarea
              rows={2}
              value={leadForm.notes}
              onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingLead}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
            >
              {savingLead ? 'Saving...' : 'Save Lead'}
            </button>
          </div>
        </form>
      </SharedModal>

      {/* Convert Lead to Student Modal */}
      <SharedModal
        open={Boolean(convertLead)}
        title="Convert Lead to Enrolled Student"
        subtitle={`Create a student profile for ${convertLead?.name || ''}`}
        onClose={() => setConvertLead(null)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConvertToStudent} className="space-y-4">
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 space-y-1">
            <p className="font-bold">{convertLead?.name}</p>
            <p>{convertLead?.phone} • NEET: {convertLead?.neetScore || 'N/A'}</p>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Academic Batch</label>
            <select
              value={convertBatch}
              onChange={(e) => setConvertBatch(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="2026-27">2026-27</option>
              <option value="2025-26">2025-26</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Admission Quota</label>
            <select
              value={convertQuota}
              onChange={(e) => setConvertQuota(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {QUOTA_OPTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Student Portal Password *
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={convertPassword}
              onChange={(e) => setConvertPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setConvertLead(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={converting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              {converting ? 'Converting...' : 'Confirm & Enroll Student'}
            </button>
          </div>
        </form>
      </SharedModal>
    </div>
  );
}
