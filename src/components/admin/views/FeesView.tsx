'use client';

import React, { useState, useMemo } from 'react';
import {
  IndianRupee,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  Receipt,
  Trash2,
  Download,
  Printer,
} from 'lucide-react';
import { FeeRecord, StudentRecord, formatINR } from '../types';
import { SharedModal } from './SharedModal';

interface FeesViewProps {
  fees: FeeRecord[];
  summary: { totalBilled: number; totalCollected: number; totalPending: number };
  students: StudentRecord[];
  onRefresh: () => void;
}

export default function FeesView({
  fees,
  summary,
  students,
  onRefresh,
}: FeesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [receiptModal, setReceiptModal] = useState<FeeRecord | null>(null);

  const [form, setForm] = useState({
    studentId: '',
    studentName: '',
    rollNo: '',
    batch: '2026-27',
    feeType: 'Tuition Fee (Semester)',
    semester: 'Semester 1',
    amount: 274000,
    paidAmount: 274000,
    paymentMode: 'NEFT/RTGS',
    transactionRef: '',
    dueDate: new Date().toISOString().slice(0, 10),
    status: 'Paid',
    remarks: '',
  });

  const filtered = useMemo(() => {
    return fees.filter((f) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !search ||
        f.studentName.toLowerCase().includes(q) ||
        (f.rollNo && f.rollNo.toLowerCase().includes(q)) ||
        f.receiptNo.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [fees, search, statusFilter]);

  const handleSelectStudent = (studentId: string) => {
    const found = students.find((s) => s._id === studentId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        studentId: found._id,
        studentName: found.name,
        rollNo: found.rollNo,
        batch: found.batch,
      }));
    } else {
      setForm((prev) => ({ ...prev, studentId: '' }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/crm/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save fee');
      setAddOpen(false);
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async (fee: FeeRecord) => {
    try {
      const res = await fetch(`/api/crm/fees/${fee._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Paid',
          paidAmount: fee.amount,
          paidDate: new Date().toISOString().slice(0, 10),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleDelete = async (id: string, receiptNo: string) => {
    if (!window.confirm(`Delete fee receipt "${receiptNo}"?`)) return;
    try {
      const res = await fetch(`/api/crm/fees/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const headers = ['Receipt No', 'Roll No', 'Student', 'Fee Type', 'Amount', 'Paid', 'Mode', 'Status', 'Date'];
    const rows = filtered.map((f) =>
      [f.receiptNo, f.rollNo || '', f.studentName, f.feeType, f.amount, f.paidAmount, f.paymentMode, f.status, f.paidDate || f.dueDate || '']
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `JHMCRI_Fee_Ledger_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Billed</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{formatINR(summary.totalBilled)}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-emerald-700">Total Collected</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {formatINR(summary.totalCollected)}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-amber-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-amber-700">Pending Dues</p>
          <p className="text-2xl font-black text-amber-700 mt-1">
            {formatINR(summary.totalPending)}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll no, receipt number..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Paid', 'Partial', 'Pending'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {st}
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
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Record Fee
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Receipt &amp; Date</th>
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Fee Category</th>
                <th className="py-3.5 px-4">Amount / Paid</th>
                <th className="py-3.5 px-4">Payment Mode</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <IndianRupee className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                    No fee records found.
                  </td>
                </tr>
              ) : (
                filtered.map((fee) => (
                  <tr key={fee._id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-bold text-slate-900">{fee.receiptNo}</p>
                      <p className="text-[11px] text-slate-500">
                        {fee.paidDate || fee.dueDate || '—'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{fee.studentName}</p>
                      <p className="text-[11px] font-mono text-teal-700">
                        {fee.rollNo || '—'} • {fee.batch}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-800">{fee.feeType}</p>
                      <p className="text-[11px] text-slate-500">{fee.semester}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-black text-slate-900">{formatINR(fee.amount)}</p>
                      <p className="text-[11px] text-emerald-700 font-semibold">
                        Paid: {formatINR(fee.paidAmount)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-700">{fee.paymentMode}</p>
                      {fee.transactionRef && (
                        <p className="font-mono text-[10px] text-slate-400">{fee.transactionRef}</p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          fee.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : fee.status === 'Partial'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fee.status === 'Paid' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {fee.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {fee.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(fee)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setReceiptModal(fee)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          title="View Receipt"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(fee._id, fee.receiptNo)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete"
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

      {/* Add Fee Modal */}
      <SharedModal
        open={addOpen}
        title="Record Student Fee / Invoice"
        subtitle="Creates a fee ledger entry in MongoDB fees collection"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {students.length > 0 && (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Quick-Fill from Enrolled Student
              </label>
              <select
                value={form.studentId}
                onChange={(e) => handleSelectStudent(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              >
                <option value="">-- Select Student (or type manually below) --</option>
                {students.map((st) => (
                  <option key={st._id} value={st._id}>
                    {st.rollNo} — {st.name} ({st.batch})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Student Name *</label>
              <input
                type="text"
                required
                value={form.studentName}
                onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Roll No</label>
              <input
                type="text"
                value={form.rollNo}
                onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Fee Category</label>
              <select
                value={form.feeType}
                onChange={(e) => setForm({ ...form, feeType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Tuition Fee (Semester)</option>
                <option>Admission &amp; Registration Fee</option>
                <option>Hostel &amp; Mess Fee</option>
                <option>Caution Deposit (Refundable)</option>
                <option>University Exam Fee</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Semester / Period</label>
              <input
                type="text"
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Total Amount (INR) *</label>
              <input
                type="number"
                required
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Paid Amount (INR)</label>
              <input
                type="number"
                min={0}
                value={form.paidAmount}
                onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Payment Mode</label>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>NEFT/RTGS</option>
                <option>UPI</option>
                <option>Demand Draft</option>
                <option>Card</option>
                <option>Cash</option>
                <option>Pending</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Transaction / DD Ref</label>
              <input
                type="text"
                value={form.transactionRef}
                onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Remarks</label>
            <input
              type="text"
              value={form.remarks}
              onChange={(e) => setForm({ ...form, remarks: e.target.value })}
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
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Fee Record'}
            </button>
          </div>
        </form>
      </SharedModal>

      {/* Receipt Modal */}
      <SharedModal
        open={Boolean(receiptModal)}
        title={`Official Fee Receipt — ${receiptModal?.receiptNo || ''}`}
        subtitle="Jakir Hossain Medical College & Research Institute"
        onClose={() => setReceiptModal(null)}
        maxWidth="max-w-lg"
      >
        {receiptModal && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <strong className="font-mono">{receiptModal.receiptNo}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <strong>{receiptModal.studentName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Roll No / Batch:</span>
                <strong className="font-mono">
                  {receiptModal.rollNo || '—'} ({receiptModal.batch})
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fee Type:</span>
                <strong>{receiptModal.feeType}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode / Ref:</span>
                <strong>
                  {receiptModal.paymentMode}{' '}
                  {receiptModal.transactionRef ? `(${receiptModal.transactionRef})` : ''}
                </strong>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm">
                <span className="font-bold text-slate-700">Total Billed:</span>
                <strong>{formatINR(receiptModal.amount)}</strong>
              </div>
              <div className="flex justify-between text-sm text-emerald-700">
                <span className="font-bold">Amount Paid:</span>
                <strong>{formatINR(receiptModal.paidAmount)}</strong>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Receipt
              </button>
            </div>
          </div>
        )}
      </SharedModal>
    </div>
  );
}
