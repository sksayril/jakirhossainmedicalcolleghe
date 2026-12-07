'use client';

import React, { useState, useMemo } from 'react';
import {
  Stethoscope,
  Plus,
  Search,
  Edit3,
  Trash2,
  Phone,
  Mail,
} from 'lucide-react';
import { DEPARTMENT_OPTIONS, FacultyMember } from '../types';
import { SharedModal } from './SharedModal';

interface FacultyViewProps {
  faculty: FacultyMember[];
  onRefresh: () => void;
}

const EMPTY_FACULTY = {
  name: '',
  designation: 'Professor & HOD',
  department: 'Anatomy',
  category: 'Pre-Clinical',
  qualification: 'MD',
  nmcId: '',
  phone: '',
  email: '',
  experienceYears: 10,
  status: 'Active' as FacultyMember['status'],
};

export default function FacultyView({ faculty, onRefresh }: FacultyViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FACULTY);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    return faculty.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        f.name.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.designation.toLowerCase().includes(q);
      const matchesCat = catFilter === 'All' || f.category === catFilter;
      return matchesSearch && matchesCat;
    });
  }, [faculty, search, catFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FACULTY);
    setFormOpen(true);
  };

  const openEdit = (member: FacultyMember) => {
    setEditingId(member._id);
    setForm({
      name: member.name,
      designation: member.designation,
      department: member.department,
      category: member.category,
      qualification: member.qualification,
      nmcId: member.nmcId || '',
      phone: member.phone || '',
      email: member.email || '',
      experienceYears: member.experienceYears || 5,
      status: member.status || 'Active',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/crm/faculty/${editingId}` : '/api/crm/faculty';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Save failed');
      setFormOpen(false);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove faculty member "${name}"?`)) return;
    try {
      const res = await fetch(`/api/crm/faculty/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search professor, department, designation..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Pre-Clinical', 'Para-Clinical', 'Clinical'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                catFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Faculty
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/90 space-y-2">
          <Stethoscope className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No Faculty Records Found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((member) => (
            <div
              key={member._id}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                    {member.department} ({member.category})
                  </span>
                  <h4 className="text-base font-black text-slate-900 mt-1.5">{member.name}</h4>
                  <p className="text-xs font-semibold text-slate-600">
                    {member.designation} • {member.qualification}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    member.status === 'Active'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {member.status}
                </span>
              </div>

              <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-100">
                {member.nmcId && (
                  <p className="font-mono">NMC ID: <strong className="text-slate-700">{member.nmcId}</strong></p>
                )}
                <p>Experience: <strong>{member.experienceYears || 5} yrs</strong></p>
                {member.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3" /> {member.phone}
                  </p>
                )}
                {member.email && (
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3 h-3" /> {member.email}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(member._id, member.name)}
                  className="px-3 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SharedModal
        open={formOpen}
        title={editingId ? 'Edit Faculty Member' : 'Add College Faculty Member'}
        subtitle="Managed in MongoDB faculty collection"
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Department *</label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {DEPARTMENT_OPTIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Pre-Clinical</option>
                <option>Para-Clinical</option>
                <option>Clinical</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Designation</label>
              <select
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Professor &amp; HOD</option>
                <option>Professor</option>
                <option>Associate Professor</option>
                <option>Assistant Professor</option>
                <option>Senior Resident</option>
                <option>Tutor / Demonstrator</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Qualification</label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">NMC Faculty ID</label>
              <input
                type="text"
                value={form.nmcId}
                onChange={(e) => setForm({ ...form, nmcId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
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
              {saving ? 'Saving...' : 'Save Faculty'}
            </button>
          </div>
        </form>
      </SharedModal>
    </div>
  );
}
