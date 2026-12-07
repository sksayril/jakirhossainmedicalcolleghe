'use client';

import React, { useState } from 'react';
import {
  FileCheck2,
  CheckCircle2,
  Circle,
  Search,
} from 'lucide-react';
import { StudentDocuments, StudentRecord } from '../types';

interface AdmissionsVerificationViewProps {
  students: StudentRecord[];
  onRefresh: () => void;
}

const DOC_LABELS: { key: keyof StudentDocuments; label: string }[] = [
  { key: 'neetScoreCard', label: 'NEET Score Card' },
  { key: 'admitCard', label: 'NEET Admit Card' },
  { key: 'marksheets', label: '10th & 12th Marksheets' },
  { key: 'domicile', label: 'Domicile / Identity' },
  { key: 'medicalFitness', label: 'Medical Fitness' },
  { key: 'antiRagging', label: 'Anti-Ragging Affidavit' },
];

const STAGES = [
  'Document Verification',
  'Seat Allotment',
  'Medical Checkup',
  'WBUHS Pending',
  'Enrolled',
];

export default function AdmissionsVerificationView({
  students,
  onRefresh,
}: AdmissionsVerificationViewProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !search ||
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      (s.neetRollNo && s.neetRollNo.toLowerCase().includes(q));
    const matchesStage = stageFilter === 'All' || s.admissionStage === stageFilter;
    return matchesSearch && matchesStage;
  });

  const handleToggleDoc = async (
    student: StudentRecord,
    docKey: keyof StudentDocuments
  ) => {
    setUpdatingId(student._id);
    const currentDocs: StudentDocuments = student.documents || {
      neetScoreCard: false,
      admitCard: false,
      marksheets: false,
      domicile: false,
      medicalFitness: false,
      antiRagging: false,
    };
    const nextDocs = { ...currentDocs, [docKey]: !currentDocs[docKey] };

    try {
      const res = await fetch(`/api/crm/students/${student._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documents: nextDocs }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Update failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update checklist');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStageChange = async (id: string, admissionStage: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/crm/students/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admissionStage }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Update failed');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update stage');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Stage Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {STAGES.map((stage) => {
          const count = students.filter((s) => s.admissionStage === stage).length;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stageFilter === stage ? 'All' : stage)}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                stageFilter === stage
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-900 border-slate-200/90 hover:border-teal-300'
              }`}
            >
              <p className="text-[11px] font-bold opacity-75 truncate">{stage}</p>
              <p className="text-2xl font-black mt-1">{count}</p>
            </button>
          );
        })}
      </div>

      {/* Filter bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate name, roll no, NEET roll no..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          />
        </div>
        {stageFilter !== 'All' && (
          <button
            type="button"
            onClick={() => setStageFilter('All')}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            Show All Stages
          </button>
        )}
      </div>

      {/* Verification Cards */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/90 space-y-2">
          <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No students in this verification stage</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((student) => {
            const docs = student.documents || {
              neetScoreCard: false,
              admitCard: false,
              marksheets: false,
              domicile: false,
              medicalFitness: false,
              antiRagging: false,
            };
            const verifiedCount = DOC_LABELS.filter((d) => docs[d.key]).length;
            const progressPct = Math.round((verifiedCount / DOC_LABELS.length) * 100);

            return (
              <div
                key={student._id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-base font-black text-slate-900">{student.name}</h4>
                      <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                        {student.rollNo}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {student.quota} • Batch {student.batch}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Verification Progress: <strong className="text-slate-900">{verifiedCount}/6</strong> ({progressPct}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600">Stage:</span>
                    <select
                      value={student.admissionStage || 'Document Verification'}
                      disabled={updatingId === student._id}
                      onChange={(e) => handleStageChange(student._id, e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Document Checklist Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {DOC_LABELS.map((doc) => {
                    const checked = Boolean(docs[doc.key]);
                    return (
                      <button
                        key={doc.key}
                        type="button"
                        disabled={updatingId === student._id}
                        onClick={() => handleToggleDoc(student, doc.key)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className="truncate">{doc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
