'use client';

import React, { useState } from 'react';
import { Building, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { HostelRoom, StudentRecord, formatINR } from '../types';
import { SharedModal } from './SharedModal';

interface HostelViewProps {
  rooms: HostelRoom[];
  students: StudentRecord[];
  onRefresh: () => void;
}

export default function HostelView({ rooms, students, onRefresh }: HostelViewProps) {
  const [blockFilter, setBlockFilter] = useState('All');
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [assignRoom, setAssignRoom] = useState<HostelRoom | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  const [form, setForm] = useState({
    blockName: 'Boys Hostel Block A',
    roomNumber: '',
    floor: '1st Floor',
    roomType: 'Twin Sharing (AC)',
    capacity: 2,
    wardenName: 'Mr. Tapas Biswas',
    wardenPhone: '+91 97320 11223',
    annualFee: 120000,
  });

  const blocks = ['All', ...Array.from(new Set(rooms.map((r) => r.blockName)))];
  const filtered =
    blockFilter === 'All' ? rooms : rooms.filter((r) => r.blockName === blockFilter);

  const totalBeds = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
  const occupiedBeds = rooms.reduce((acc, r) => acc + (r.occupants?.length || 0), 0);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/crm/hostels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to add room');
      setAddOpen(false);
      setForm({ ...form, roomNumber: '' });
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignOccupant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignRoom || !selectedStudentId) return;
    const student = students.find((s) => s._id === selectedStudentId);
    if (!student) return;

    const label = `${student.name} (${student.rollNo})`;
    if (assignRoom.occupants.includes(label)) {
      alert('Student is already assigned to this room.');
      return;
    }

    const updatedOccupants = [...assignRoom.occupants, label];
    const nextStatus =
      updatedOccupants.length >= assignRoom.capacity ? 'Full' : 'Available';

    try {
      await fetch(`/api/crm/hostels/${assignRoom._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occupants: updatedOccupants, status: nextStatus }),
      });

      await fetch(`/api/crm/students/${student._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostelStatus: 'Hosteller',
          hostelRoom: `${assignRoom.blockName} - ${assignRoom.roomNumber}`,
        }),
      });

      setAssignRoom(null);
      setSelectedStudentId('');
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to assign room');
    }
  };

  const handleRemoveOccupant = async (room: HostelRoom, occupantLabel: string) => {
    const updated = room.occupants.filter((o) => o !== occupantLabel);
    try {
      await fetch(`/api/crm/hostels/${room._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          occupants: updated,
          status: updated.length >= room.capacity ? 'Full' : 'Available',
        }),
      });
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to update room');
    }
  };

  const handleDeleteRoom = async (id: string, roomLabel: string) => {
    if (!window.confirm(`Delete room "${roomLabel}"?`)) return;
    try {
      await fetch(`/api/crm/hostels/${id}`, { method: 'DELETE' });
      onRefresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Occupancy Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Hostel Rooms</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{rooms.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-teal-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-teal-700">Occupied Beds</p>
          <p className="text-2xl font-black text-teal-700 mt-1">
            {occupiedBeds} / {totalBeds}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-emerald-200 shadow-sm">
          <p className="text-xs font-bold uppercase text-emerald-700">Available Beds</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {Math.max(0, totalBeds - occupiedBeds)}
          </p>
        </div>
      </div>

      {/* Block Filter & Add */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {blocks.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBlockFilter(b)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                blockFilter === b
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Hostel Room
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200/90 space-y-2">
          <Building className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No Hostel Rooms Added</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((room) => {
            const occCount = room.occupants?.length || 0;
            const isFull = occCount >= room.capacity;
            return (
              <div
                key={room._id}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-teal-700">
                      {room.blockName} • {room.floor}
                    </p>
                    <h4 className="text-lg font-black text-slate-900">Room {room.roomNumber}</h4>
                    <p className="text-xs text-slate-500">
                      {room.roomType} • {formatINR(room.annualFee)}/yr
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      isFull ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {occCount}/{room.capacity} Beds
                  </span>
                </div>

                {/* Occupants */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase text-slate-400">Occupants</p>
                  {room.occupants.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Room is currently vacant.</p>
                  ) : (
                    room.occupants.map((occ) => (
                      <div
                        key={occ}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                      >
                        <span className="font-semibold text-slate-800 truncate">{occ}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOccupant(room, occ)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Vacate bed"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500 truncate">Warden: {room.wardenName || '—'}</span>
                  <div className="flex items-center gap-1.5">
                    {!isFull && (
                      <button
                        type="button"
                        onClick={() => setAssignRoom(room)}
                        className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Assign
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleDeleteRoom(room._id, `${room.blockName} ${room.roomNumber}`)
                      }
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Room Modal */}
      <SharedModal
        open={addOpen}
        title="Add Hostel Room"
        subtitle="Create a new room in MongoDB hostels collection"
        onClose={() => setAddOpen(false)}
      >
        <form onSubmit={handleCreateRoom} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Hostel Block *</label>
              <select
                value={form.blockName}
                onChange={(e) => setForm({ ...form, blockName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Boys Hostel Block A</option>
                <option>Girls Hostel Block B</option>
                <option>PG / Intern Quarters</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Room Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. 105"
                value={form.roomNumber}
                onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Room Type</label>
              <select
                value={form.roomType}
                onChange={(e) => setForm({ ...form, roomType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Twin Sharing (AC)</option>
                <option>Twin Sharing (Non-AC)</option>
                <option>Single Occupancy (AC)</option>
                <option>Triple Sharing</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Bed Capacity</label>
              <input
                type="number"
                min={1}
                max={6}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Annual Fee (INR)</label>
              <input
                type="number"
                value={form.annualFee}
                onChange={(e) => setForm({ ...form, annualFee: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Warden Name</label>
              <input
                type="text"
                value={form.wardenName}
                onChange={(e) => setForm({ ...form, wardenName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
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
              className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
            >
              {saving ? 'Saving...' : 'Create Room'}
            </button>
          </div>
        </form>
      </SharedModal>

      {/* Assign Student Modal */}
      <SharedModal
        open={Boolean(assignRoom)}
        title={`Assign Student to ${assignRoom?.blockName || ''} Room ${assignRoom?.roomNumber || ''}`}
        onClose={() => setAssignRoom(null)}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssignOccupant} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Select Student</label>
            <select
              required
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">-- Choose an enrolled student --</option>
              {students.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.rollNo} — {st.name} ({st.hostelStatus})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignRoom(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold cursor-pointer"
            >
              Allocate Bed
            </button>
          </div>
        </form>
      </SharedModal>
    </div>
  );
}
