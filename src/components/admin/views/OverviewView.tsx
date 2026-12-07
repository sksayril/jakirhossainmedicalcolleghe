'use client';

import React from 'react';
import {
  GraduationCap,
  UserPlus,
  IndianRupee,
  CalendarCheck2,
  Stethoscope,
  Building,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  TrendingUp,
} from 'lucide-react';
import { CrmTab, OverviewData, formatINR } from '../types';

interface OverviewViewProps {
  data: OverviewData | null;
  loading: boolean;
  seeding: boolean;
  onSeedData: () => void;
  onNavigate: (tab: CrmTab) => void;
}

export default function OverviewView({
  data,
  loading,
  seeding,
  onSeedData,
  onNavigate,
}: OverviewViewProps) {
  const m = data?.metrics;

  const isEmptyDb =
    !loading &&
    m &&
    m.totalStudents === 0 &&
    m.totalLeads === 0 &&
    m.totalBilled === 0;

  return (
    <div className="space-y-6">
      {/* Empty Database Quick Seed Banner */}
      {isEmptyDb && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-900 via-slate-900 to-emerald-900 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-teal-500/30">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-300">
              <Database className="w-4 h-4" />
              <span>Fresh MongoDB Database Detected (jakirhossiandata)</span>
            </div>
            <h3 className="text-lg font-black">Populate Sample JHMCRI College CRM Data?</h3>
            <p className="text-xs text-slate-300 max-w-2xl">
              Your database is connected and ready. You can add records manually in any tab or
              populate realistic sample MBBS students, admission leads, fee receipts, faculty,
              hostel rooms, and notices with one click.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedData}
            disabled={seeding}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {seeding ? 'Populating...' : 'Populate Sample Data'}
          </button>
        </div>
      )}

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('students')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-teal-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Enrolled Students
            </span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center border border-teal-200">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3">{m?.totalStudents ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>{m?.activeStudents ?? 0} Active • {m?.hostellerCount ?? 0} Hostellers</span>
            <ArrowRight className="w-3.5 h-3.5 text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('leads')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Admission Leads
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200">
              <UserPlus className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3">{m?.totalLeads ?? 0}</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>
              <strong className="text-amber-700">{m?.newLeads ?? 0} New</strong> •{' '}
              {m?.admittedLeads ?? 0} Admitted
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-amber-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('fees')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Fees Collected
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-3">
            {formatINR(m?.totalCollected ?? 0)}
          </p>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>Pending Dues: {formatINR(m?.totalPending ?? 0)}</span>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('attendance')}
          className="text-left p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Attendance &amp; Faculty
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900 mt-3">{m?.attendanceRate ?? 0}%</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
            <span>
              {m?.totalFaculty ?? 0} Active Faculty • {m?.occupiedBeds ?? 0}/{m?.totalCapacity ?? 0} Beds
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
          </p>
        </button>
      </div>

      {/* Funnel & Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Admission Lead Funnel */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                Admissions CRM Funnel
              </h3>
              <p className="text-xs text-slate-500">Lead progression in MongoDB enquiries</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              View Pipeline
            </button>
          </div>

          <div className="space-y-3">
            {(data?.breakdowns.leadFunnel || []).map((stage) => {
              const total = Math.max(1, m?.totalLeads || 1);
              const pct = Math.round((stage.count / total) * 100);
              const barColor: Record<string, string> = {
                amber: 'bg-amber-500',
                blue: 'bg-blue-500',
                purple: 'bg-purple-500',
                emerald: 'bg-emerald-500',
                slate: 'bg-slate-400',
              };
              return (
                <div key={stage.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{stage.label}</span>
                    <span className="text-slate-900 font-bold">
                      {stage.count} ({m?.totalLeads ? pct : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor[stage.color] || 'bg-teal-500'}`}
                      style={{ width: `${m?.totalLeads ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Batch & Quota Breakdown + Campus Quick Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-slate-900">Students by MBBS Batch</h3>
            {Object.keys(data?.breakdowns.batchCounts || {}).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No students enrolled yet.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(data?.breakdowns.batchCounts || {}).map(([batch, count]) => (
                  <div
                    key={batch}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <span className="font-bold text-slate-700">Batch {batch}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 font-bold">
                      {count} Students
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <h3 className="text-sm font-black text-slate-900">Students by Admission Quota</h3>
            {Object.keys(data?.breakdowns.quotaCounts || {}).length === 0 ? (
              <p className="text-xs text-slate-400 italic">No quota records yet.</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(data?.breakdowns.quotaCounts || {}).map(([quota, count]) => (
                  <div
                    key={quota}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <span className="font-bold text-slate-700">{quota}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Tiles */}
          <div className="sm:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
            <h3 className="text-sm font-black text-slate-900 mb-3">Quick Campus Modules</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: 'Add Student', tab: 'students' as CrmTab, icon: GraduationCap },
                { label: 'Record Fee', tab: 'fees' as CrmTab, icon: IndianRupee },
                { label: 'Take Attendance', tab: 'attendance' as CrmTab, icon: CalendarCheck2 },
                { label: 'Hostel Rooms', tab: 'hostel' as CrmTab, icon: Building },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => onNavigate(action.tab)}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-teal-700" />
                    <span className="text-xs font-bold text-slate-800">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Leads & Recent Fee Receipts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Recent Admission Enquiries</h3>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              Manage All
            </button>
          </div>
          {!data?.recent.leads.length ? (
            <p className="text-xs text-slate-400 py-6 text-center">No recent leads found.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recent.leads.map((lead) => (
                <div key={lead._id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{lead.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {lead.phone} {lead.neetScore ? `• NEET: ${lead.neetScore}` : ''}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 shrink-0">
                    {lead.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">Recent Fee Transactions</h3>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="text-xs font-bold text-teal-700 hover:underline cursor-pointer"
            >
              View Ledger
            </button>
          </div>
          {!data?.recent.fees.length ? (
            <p className="text-xs text-slate-400 py-6 text-center">No fee records found.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recent.fees.map((fee) => (
                <div key={fee._id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {fee.studentName}{' '}
                      <span className="font-mono text-[10px] text-slate-400">
                        ({fee.receiptNo})
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {fee.feeType} • {fee.paymentMode}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black text-slate-900">{formatINR(fee.amount)}</p>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold ${
                        fee.status === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {fee.status === 'Paid' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                      {fee.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 text-slate-300 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-4 h-4 text-teal-400" />
          <span>Jakir Hossain Medical College &amp; Research Institute — Student &amp; Admissions CRM</span>
        </div>
        <span className="font-mono text-teal-300">MongoDB: {data?.database || 'jakirhossiandata'}</span>
      </div>
    </div>
  );
}
