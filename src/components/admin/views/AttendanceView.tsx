'use client';

import React, { useState, useMemo } from 'react';
import { CalendarCheck2, Save, CheckCircle2, Users } from 'lucide-react';
import {
  AttendanceRecord,
  AttendanceSession,
  BATCH_OPTIONS,
  DEPARTMENT_OPTIONS,
  StudentRecord,
} from '../types';

interface AttendanceViewProps {
  students: StudentRecord[];
  sessions: AttendanceSession[];
  existingRecords: AttendanceRecord[];
  onRefresh: () => void;
}

export default function AttendanceView({
  students,
  sessions,
  existingRecords,
  onRefresh,
}: AttendanceViewProps) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [batch, setBatch] = useState('2026-27');
  const [department, setDepartment] = useState('Anatomy');
  const [sessionType, setSessionType] = useState('Lecture / Theory');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const batchStudents = useMemo(
    () => students.filter((s) => s.batch === batch && s.status === 'Active'),
    [students, batch]
  );

  const [overrides, setOverrides] = useState<
    Record<string, 'Present' | 'Absent' | 'Late' | 'On Duty'>
  >({});

  const statusMap = useMemo(() => {
    const next: Record<string, 'Present' | 'Absent' | 'Late' | 'On Duty'> = {};
    for (const st of batchStudents) {
      const overrideKey = `${date}|${batch}|${department}|${st._id}`;
      if (overrides[overrideKey]) {
        next[st._id] = overrides[overrideKey];
      } else {
        const match = existingRecords.find(
          (r) =>
            r.date === date &&
            r.batch === batch &&
            r.department === department &&
            r.studentId === st._id
        );
        next[st._id] = match?.status || 'Present';
      }
    }
    return next;
  }, [date, batch, department, batchStudents, existingRecords, overrides]);

  const markAll = (status: 'Present' | 'Absent') => {
    const next: Record<string, 'Present' | 'Absent' | 'Late' | 'On Duty'> = {};
    for (const st of batchStudents) {
      next[`${date}|${batch}|${department}|${st._id}`] = status;
    }
    setOverrides((prev) => ({ ...prev, ...next }));
  };

  const handleSaveRegister = async () => {
    if (batchStudents.length === 0) return;
    setSaving(true);
    setSavedBanner(null);
    try {
      const payload = {
        date,
        batch,
        department,
        sessionType,
        records: batchStudents.map((st) => ({
          studentId: st._id,
          rollNo: st.rollNo,
          studentName: st.name,
          status: statusMap[st._id] || 'Present',
        })),
      };
      const res = await fetch('/api/crm/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save');
      setSavedBanner(data.message);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">MBBS Batch</label>
          <select
            value={batch}
            onChange={(e) => setBatch(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
          >
            {BATCH_OPTIONS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Department / Subject</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
          >
            {DEPARTMENT_OPTIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1">Session Type</label>
          <select
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
          >
            <option>Lecture / Theory</option>
            <option>Dissection / Practical Lab</option>
            <option>Clinical Ward Posting</option>
            <option>OPD / OT Observation</option>
          </select>
        </div>
        <button
          type="button"
          onClick={handleSaveRegister}
          disabled={saving || batchStudents.length === 0}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Register'}
        </button>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {savedBanner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Student Register */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
            <h3 className="text-sm font-black text-slate-900">
              Batch {batch} — {department} ({batchStudents.length} Students)
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => markAll('Present')}
                className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold cursor-pointer"
              >
                All Present
              </button>
              <button
                type="button"
                onClick={() => markAll('Absent')}
                className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-bold cursor-pointer"
              >
                All Absent
              </button>
            </div>
          </div>

          {batchStudents.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              No active students enrolled in Batch {batch}. Add students in the Student Directory first.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {batchStudents.map((st) => {
                const current = statusMap[st._id] || 'Present';
                return (
                  <div
                    key={st._id}
                    className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">{st.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">{st.rollNo}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(['Present', 'Absent', 'Late', 'On Duty'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setOverrides((prev) => ({
                              ...prev,
                              [`${date}|${batch}|${department}|${st._id}`]: status,
                            }))
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            current === status
                              ? status === 'Present'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : status === 'Absent'
                                ? 'bg-rose-600 text-white border-rose-600'
                                : status === 'Late'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Sessions History */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3 h-fit">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-teal-600" />
            Recent Attendance Logs
          </h3>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">No attendance sessions saved yet.</p>
          ) : (
            <div className="space-y-2.5">
              {sessions.map((s, idx) => {
                const pct = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
                return (
                  <div
                    key={`${s.date}-${s.batch}-${s.department}-${idx}`}
                    onClick={() => {
                      setDate(s.date);
                      setBatch(s.batch);
                      setDepartment(s.department);
                    }}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-200/80 cursor-pointer transition-colors space-y-1 text-xs"
                  >
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>{s.department}</span>
                      <span className="text-teal-700">{pct}%</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {s.date} • Batch {s.batch} • {s.present}/{s.total} Present
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
