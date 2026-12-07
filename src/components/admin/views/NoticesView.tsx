'use client';

import React, { useState } from 'react';
import { Megaphone, Plus, Pin, Trash2 } from 'lucide-react';
import { NoticeItem } from '../types';
import { SharedModal } from './SharedModal';

interface NoticesViewProps {
  notices: NoticeItem[];
  onRefresh: () => void;
}

export default function NoticesView({ notices, onRefresh }: NoticesViewProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Academic Circular',
    audience: 'All',
    content: '',
    pinned: false,
    status: 'Published' as NoticeItem['status'],
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/crm/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to publish');
      setAddOpen(false);
      setForm({
        title: '',
        category: 'Academic Circular',
        audience: 'All',
        content: '',
        pinned: false,
        status: 'Published',
      });
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (n: NoticeItem) => {
    await fetch(`/api/crm/notices/${n._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pinned: !n.pinned }),
    });
    onRefresh();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete notice "${title}"?`)) return;
    await fetch(`/api/crm/notices/${id}`, { method: 'DELETE' });
    onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-black text-slate-900">College Circulars &amp; Notice Board</h3>
          <p className="text-xs text-slate-500">Manage official notices for students, faculty &amp; admissions</p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Publish Notice
        </button>
      </div>

      {notices.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/90 space-y-2">
          <Megaphone className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No Circulars Published Yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {notices.map((notice) => (
            <div
              key={notice._id}
              className={`p-5 rounded-2xl bg-white border shadow-sm space-y-2.5 ${
                notice.pinned ? 'border-teal-300 ring-1 ring-teal-500/20' : 'border-slate-200/90'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {notice.pinned && (
                    <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                    {notice.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold">
                    Audience: {notice.audience}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePin(notice)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      notice.pinned
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {notice.pinned ? 'Unpin' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(notice._id, notice.title)}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h4 className="text-base font-black text-slate-900">{notice.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{notice.content}</p>
              <p className="text-[11px] text-slate-400">
                Published by {notice.publishedBy || 'Admin'} •{' '}
                {notice.createdAt
                  ? new Date(notice.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })
                  : 'Today'}
              </p>
            </div>
          ))}
        </div>
      )}

      <SharedModal
        open={addOpen}
        title="Publish New Notice / Circular"
        subtitle="Saved in MongoDB notices collection"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Notice Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Academic Circular</option>
                <option>Admission Notice</option>
                <option>WBUHS / NMC Notice</option>
                <option>Examination Schedule</option>
                <option>Hostel Circular</option>
                <option>Holiday Notice</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Audience</label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>All</option>
                <option>Students</option>
                <option>Admissions</option>
                <option>Faculty</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Circular Details *</label>
            <textarea
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
            />
            Pin this notice to the top
          </label>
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
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish Notice'}
            </button>
          </div>
        </form>
      </SharedModal>
    </div>
  );
}
