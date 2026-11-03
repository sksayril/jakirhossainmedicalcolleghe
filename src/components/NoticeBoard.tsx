'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, FileText, Download, ArrowRight, Sparkles, Calendar, ShieldCheck } from 'lucide-react';
import { NOTICES } from '@/data/siteData';

export default function NoticeBoard() {
  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Notice Board */}
        <div className="lg:col-span-8 glass-neu-panel rounded-3xl p-6 sm:p-8 border border-white/95 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl neu-icon text-teal-800">
                <Bell className="w-5 h-5 text-teal-700" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Official Notice Board & Circulars</h3>
                <p className="text-xs text-slate-500 font-medium">Live notifications for students, parents, and faculties</p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold neu-badge text-amber-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Session 2026-27
            </span>
          </div>

          <div className="space-y-3">
            {NOTICES.map((notice) => (
              <div
                key={notice.id}
                className="p-4 rounded-2xl border border-white/80 glass-neu-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl neu-icon text-slate-600 group-hover:bg-gradient-to-tr group-hover:from-teal-600 group-hover:to-teal-800 group-hover:text-white transition-colors shrink-0 mt-0.5">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 neu-badge px-2 py-0.5 rounded-md">
                        {notice.category}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                        <Calendar className="w-3 h-3" /> {notice.date}
                      </span>
                      {notice.isNew && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-red-500 text-white animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-teal-800 transition-colors">
                      {notice.title}
                    </h4>
                  </div>
                </div>

                <button
                  onClick={() => alert(`Downloading notice document: ${notice.title}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl neu-button text-slate-700 hover:text-teal-800 text-xs font-bold transition-all shrink-0 self-start sm:self-center"
                >
                  <Download className="w-3.5 h-3.5 text-teal-600" />
                  <span>PDF ({notice.fileSize})</span>
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-200/60">
            <span className="text-xs text-slate-400 font-medium">Showing latest verified college notifications</span>
            <Link
              href="/admissions"
              className="text-xs font-bold text-teal-800 hover:underline flex items-center gap-1"
            >
              Archived Circulars <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Side: Quick Links & Contact Callout */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel rounded-3xl p-6 bg-gradient-to-br from-teal-800 to-slate-900 text-white shadow-2xl border border-teal-700/60 space-y-4">
            <h4 className="text-lg font-bold">Academic Calendar 2026</h4>
            <p className="text-xs text-teal-100 leading-relaxed">
              Check key dates for MBBS 1st & 2nd Professional examinations, terminal assessments, clinical postings, and vacation periods.
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-white/10 flex items-center justify-between border border-white/10">
                <span>Foundation Course Batch 2026:</span>
                <span className="font-bold text-amber-300">Oct 2026</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 flex items-center justify-between border border-white/10">
                <span>1st Internal Assessment:</span>
                <span className="font-bold text-amber-300">Dec 2026</span>
              </div>
            </div>
            <Link
              href="/academics/calendar"
              className="w-full py-3 rounded-2xl bg-white hover:bg-slate-100 text-teal-900 font-bold text-xs uppercase tracking-wider block text-center shadow-lg transition-all"
            >
              View Full Academic Calendar
            </Link>
          </div>

          <div className="glass-neu-card rounded-3xl p-6 border border-white/90 space-y-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl neu-icon text-amber-700">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900">Anti-Ragging Zero Tolerance</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              As per NMC guidelines, ragging in any form inside college premises or hostels is strictly banned and constitutes a cognizable offense.
            </p>
            <Link
              href="/about/committees"
              className="text-xs font-bold text-teal-800 hover:underline flex items-center gap-1 pt-1"
            >
              Anti-Ragging Squad & Helpline <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}