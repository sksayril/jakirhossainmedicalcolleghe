'use client';

import React from 'react';
import Image from 'next/image';
import { Printer, ShieldCheck, Phone, Droplets, Calendar, MapPin, Building } from 'lucide-react';
import { SITE_INFO } from '@/data/siteData';
import type { StudentRecord } from '@/components/admin/types';

interface StudentIdCardProps {
  student: StudentRecord;
}

export default function StudentIdCard({ student }: StudentIdCardProps) {
  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm print:hidden">
        <div>
          <h2 className="text-base font-black text-slate-900">Official Digital Student ID Card</h2>
          <p className="text-xs text-slate-500">
            Verified from MongoDB (<span className="font-mono">jakirhossiandata</span>) • Valid for campus, library &amp; hospital entry
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Printer className="w-4 h-4" />
          Print / Save PDF ID Card
        </button>
      </div>

      {/* Front & Back Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        {/* FRONT SIDE */}
        <div className="w-full max-w-md mx-auto rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-xl">
          {/* Card Header */}
          <div className="bg-gradient-to-r from-slate-950 via-teal-950 to-emerald-900 px-5 py-4 text-white flex items-center justify-between gap-3">
            <div className="relative h-9 w-40 shrink-0">
              <Image
                src={SITE_INFO.logo}
                alt={SITE_INFO.shortName}
                fill
                className="object-contain object-left brightness-0 invert"
              />
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-200 text-[10px] font-bold uppercase tracking-wider">
              Medical Student
            </span>
          </div>

          {/* Card Body */}
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-24 rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white font-black text-2xl flex flex-col items-center justify-center shadow-inner border-2 border-teal-100 shrink-0">
                <span>{initials || 'ST'}</span>
                <span className="text-[9px] font-bold uppercase tracking-widest mt-1 text-teal-100">
                  MBBS
                </span>
              </div>

              <div className="min-w-0 space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  {student.status} Identity
                </span>
                <h3 className="text-lg font-black text-slate-900 leading-tight truncate">
                  {student.name}
                </h3>
                <p className="font-mono text-xs font-bold text-teal-700">{student.rollNo}</p>
                <p className="text-[11px] font-semibold text-slate-500">{student.phase}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs pt-3 border-t border-slate-100">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Academic Batch
                </span>
                <span className="font-bold text-slate-800">MBBS {student.batch}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  WBUHS Reg. No
                </span>
                <span className="font-mono font-bold text-slate-800 truncate block">
                  {student.wbuhsRegNo || 'Under Process'}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50/70 border border-rose-100 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-rose-400 block">
                    Blood Group
                  </span>
                  <span className="font-black text-rose-800">{student.bloodGroup || 'O+'}</span>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Date of Birth
                  </span>
                  <span className="font-bold text-slate-800">{student.dob || '—'}</span>
                </div>
              </div>
            </div>

            {/* Barcode-style verification strip */}
            <div className="pt-3 border-t border-dashed border-slate-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">
                  Authorized By Dean &amp; Principal
                </p>
                <p className="text-[11px] font-bold text-slate-800">JHMCRI Academic Cell</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-[2px] justify-end h-6">
                  {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 1].map((w, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-900 inline-block h-full"
                      style={{ width: `${w}px` }}
                    />
                  ))}
                </div>
                <p className="font-mono text-[9px] text-slate-500 mt-0.5">{student.rollNo}</p>
              </div>
            </div>
          </div>
        </div>

        {/* BACK SIDE */}
        <div className="w-full max-w-md mx-auto rounded-3xl overflow-hidden bg-slate-900 text-slate-100 border border-slate-800 shadow-xl">
          <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs">
            <span className="font-bold text-teal-300">STUDENT EMERGENCY &amp; CAMPUS INFO</span>
            <span className="font-mono text-[10px] text-slate-400">{student.quota}</span>
          </div>

          <div className="p-5 space-y-3.5 text-xs">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-teal-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Contact &amp; Guardian Details
              </p>
              <p>
                Student Mobile: <strong className="font-mono">{student.phone}</strong>
              </p>
              <p>
                Guardian: <strong>{student.guardianName || '—'}</strong> (
                {student.guardianPhone || '—'})
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-teal-300 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" /> Residence &amp; Hostel
              </p>
              <p>
                Mode: <strong>{student.hostelStatus}</strong>{' '}
                {student.hostelRoom ? `(${student.hostelRoom})` : ''}
              </p>
              <p className="flex items-start gap-1 text-slate-300">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                <span>{student.address || student.state || 'West Bengal, India'}</span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-[11px] text-slate-300 space-y-1">
              <p className="font-bold text-white">{SITE_INFO.name}</p>
              <p>{SITE_INFO.address}</p>
              <p>24x7 Campus &amp; Hospital Helpline: {SITE_INFO.helplines}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
