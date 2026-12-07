import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { serializeDocs, serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const [
      studentsCol,
      enquiriesCol,
      feesCol,
      facultyCol,
      hostelsCol,
      noticesCol,
      attendanceCol,
      adminsCol,
    ] = await Promise.all([
      getCollection('students'),
      getCollection('enquiries'),
      getCollection('fees'),
      getCollection('faculty'),
      getCollection('hostels'),
      getCollection('notices'),
      getCollection('attendance'),
      getCollection('admins'),
    ]);

    const [
      totalStudents,
      activeStudents,
      hostellerCount,
      totalLeads,
      newLeads,
      contactedLeads,
      followUpLeads,
      admittedLeads,
      closedLeads,
      totalFaculty,
      totalNotices,
      totalAdmins,
      allFees,
      allHostels,
      recentLeads,
      recentStudents,
      recentFees,
      recentAttendance,
      studentsForBreakdown,
    ] = await Promise.all([
      studentsCol.countDocuments({}),
      studentsCol.countDocuments({ status: 'Active' }),
      studentsCol.countDocuments({ hostelStatus: 'Hosteller' }),
      enquiriesCol.countDocuments({}),
      enquiriesCol.countDocuments({ status: 'New' }),
      enquiriesCol.countDocuments({ status: 'Contacted' }),
      enquiriesCol.countDocuments({ status: 'Follow-Up' }),
      enquiriesCol.countDocuments({ status: 'Admitted' }),
      enquiriesCol.countDocuments({ status: 'Closed' }),
      facultyCol.countDocuments({ status: 'Active' }),
      noticesCol.countDocuments({ status: 'Published' }),
      adminsCol.countDocuments({}),
      feesCol.find({}).toArray(),
      hostelsCol.find({}).toArray(),
      enquiriesCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      studentsCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      feesCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      attendanceCol.find({}).sort({ date: -1, updatedAt: -1 }).limit(20).toArray(),
      studentsCol.find({}, { projection: { batch: 1, quota: 1, phase: 1, admissionStage: 1 } }).toArray(),
    ]);

    const feeTotals = allFees.reduce(
      (acc, f) => {
        const totalAmt = Number(f.amount || 0);
        const paidAmt = Number(f.paidAmount ?? (f.status === 'Paid' ? totalAmt : 0));
        acc.totalBilled += totalAmt;
        acc.totalCollected += paidAmt;
        acc.totalPending += Math.max(0, totalAmt - paidAmt);
        return acc;
      },
      { totalBilled: 0, totalCollected: 0, totalPending: 0 }
    );

    const hostelStats = allHostels.reduce(
      (acc, r) => {
        acc.totalRooms += 1;
        acc.totalCapacity += Number(r.capacity || 0);
        acc.occupiedBeds += Array.isArray(r.occupants)
          ? r.occupants.length
          : Number(r.occupiedCount || 0);
        return acc;
      },
      { totalRooms: 0, totalCapacity: 0, occupiedBeds: 0 }
    );

    const attendanceSummary = recentAttendance.reduce(
      (acc, rec) => {
        acc.total += 1;
        if (rec.status === 'Present' || rec.status === 'On Duty') acc.present += 1;
        return acc;
      },
      { total: 0, present: 0 }
    );

    const batchCounts: Record<string, number> = {};
    const quotaCounts: Record<string, number> = {};
    const stageCounts: Record<string, number> = {};

    for (const st of studentsForBreakdown) {
      const b = String(st.batch || '2026-27');
      const q = String(st.quota || 'State Quota');
      const stage = String(st.admissionStage || 'Enrolled');
      batchCounts[b] = (batchCounts[b] || 0) + 1;
      quotaCounts[q] = (quotaCounts[q] || 0) + 1;
      stageCounts[stage] = (stageCounts[stage] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      database: 'jakirhossiandata',
      metrics: {
        totalStudents,
        activeStudents,
        hostellerCount,
        totalLeads,
        newLeads,
        contactedLeads,
        followUpLeads,
        admittedLeads,
        closedLeads,
        totalFaculty,
        totalNotices,
        totalAdmins,
        ...feeTotals,
        ...hostelStats,
        attendanceRate:
          attendanceSummary.total > 0
            ? Math.round((attendanceSummary.present / attendanceSummary.total) * 100)
            : 0,
      },
      breakdowns: {
        batchCounts,
        quotaCounts,
        stageCounts,
        leadFunnel: [
          { label: 'New Leads', count: newLeads, color: 'amber' },
          { label: 'Contacted', count: contactedLeads, color: 'blue' },
          { label: 'Follow-Up', count: followUpLeads, color: 'purple' },
          { label: 'Admitted', count: admittedLeads, color: 'emerald' },
          { label: 'Closed', count: closedLeads, color: 'slate' },
        ],
      },
      recent: {
        leads: serializeDocs(recentLeads),
        students: serializeDocs(recentStudents),
        fees: serializeDocs(recentFees),
      },
    });
  } catch (error) {
    return serverError('Failed to load dashboard overview', error);
  }
}
