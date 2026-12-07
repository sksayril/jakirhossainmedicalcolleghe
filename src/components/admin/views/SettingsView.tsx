'use client';

import React, { useState } from 'react';
import { Database, ShieldCheck, Sparkles, UserCog, CheckCircle2 } from 'lucide-react';
import type { AdminUser } from '../types';

interface SettingsViewProps {
  currentAdmin: AdminUser;
  adminsList: AdminUser[];
  seeding: boolean;
  onSeedData: () => void;
  onProfileUpdated: (admin: AdminUser) => void;
  onRefresh: () => void;
}

export default function SettingsView({
  currentAdmin,
  adminsList,
  seeding,
  onSeedData,
  onProfileUpdated,
  onRefresh,
}: SettingsViewProps) {
  const [name, setName] = useState(currentAdmin.name || '');
  const [phone, setPhone] = useState(currentAdmin.phone || '');
  const [designation, setDesignation] = useState(currentAdmin.designation || '');
  const [department, setDepartment] = useState(currentAdmin.department || '');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          designation,
          department,
          ...(newPassword ? { newPassword } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Update failed');
      if (data.admin) onProfileUpdated(data.admin);
      setNewPassword('');
      setMsg('Profile updated in MongoDB.');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAdminStatus = async (member: AdminUser) => {
    const nextStatus = member.status === 'Inactive' ? 'Active' : 'Inactive';
    try {
      const res = await fetch('/api/crm/admins', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: member._id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Profile Card */}
        <form
          onSubmit={handleUpdateProfile}
          className="lg:col-span-6 p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-black text-slate-900">My Admin Profile</h3>
          </div>

          {msg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {msg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="font-bold text-slate-700 block mb-1">
              Change Password (leave blank to keep current)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>

        {/* MongoDB Connection & Seed Utility */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900 text-white shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Database className="w-3.5 h-3.5" />
              MongoDB Atlas Connected
            </div>
            <h3 className="text-lg font-black">Database: jakirhossiandata</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Connected to Cluster0. Active collections managed by this CRM:{' '}
              <span className="font-mono text-teal-300">
                admins, enquiries, students, fees, attendance, faculty, hostels, notices
              </span>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
            <p className="text-xs font-bold text-teal-300">Sample Data Initializer</p>
            <p className="text-[11px] text-slate-400">
              Populates empty collections with realistic JHMCRI students, fee receipts, faculty,
              hostel rooms, and notices without overwriting existing records.
            </p>
            <button
              type="button"
              onClick={onSeedData}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {seeding ? 'Populating...' : 'Populate Empty Collections'}
            </button>
          </div>
        </div>
      </div>

      {/* Admin Accounts Roster */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
            <h3 className="text-base font-black text-slate-900">Registered Admin Team</h3>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {adminsList.length} administrator(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Role &amp; Department</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adminsList.map((member) => (
                <tr key={member._id}>
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{member.name}</p>
                    <p className="text-[11px] text-slate-500">{member.email}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 font-bold">
                      {member.role}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5">{member.department || '—'}</p>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {member.lastLoginAt
                      ? new Date(member.lastLoginAt).toLocaleString('en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        member.status === 'Inactive'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {member.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {member._id !== currentAdmin._id ? (
                      <button
                        type="button"
                        onClick={() => handleToggleAdminStatus(member)}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                      >
                        {member.status === 'Inactive' ? 'Activate' : 'Deactivate'}
                      </button>
                    ) : (
                      <span className="text-[11px] text-teal-700 font-bold">Current Session</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
