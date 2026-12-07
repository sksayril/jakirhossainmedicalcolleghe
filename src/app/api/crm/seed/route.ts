import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const [
      enquiriesCol,
      studentsCol,
      feesCol,
      facultyCol,
      hostelsCol,
      noticesCol,
      attendanceCol,
    ] = await Promise.all([
      getCollection('enquiries'),
      getCollection('students'),
      getCollection('fees'),
      getCollection('faculty'),
      getCollection('hostels'),
      getCollection('notices'),
      getCollection('attendance'),
    ]);

    const now = new Date();
    const insertedSummary: Record<string, number> = {};

    if ((await enquiriesCol.countDocuments({})) === 0) {
      const res = await enquiriesCol.insertMany([
        {
          name: 'Anirban Chatterjee',
          phone: '+91 98301 45210',
          email: 'anirban.chatterjee@gmail.com',
          neetScore: '548 / 720',
          state: 'West Bengal',
          course: 'MBBS Program',
          message: 'Interested in West Bengal State Quota counselling & hostel fees.',
          source: 'Admission Enquiry Modal',
          status: 'New',
          notes: 'High NEET score, schedule callback.',
          createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 2),
          updatedAt: now,
        },
        {
          name: 'Sadia Afrin',
          phone: '+91 97324 88120',
          email: 'sadia.afrin26@gmail.com',
          neetScore: '492 / 720',
          state: 'West Bengal',
          course: 'MBBS Program',
          message: 'Looking for Management Quota seat details and installment structure.',
          source: 'Contact Page Form',
          status: 'Contacted',
          notes: 'Sent fee structure brochure via WhatsApp.',
          createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 18),
          updatedAt: now,
        },
        {
          name: 'Rohan Kumar Verma',
          phone: '+91 91234 77654',
          email: 'rohan.verma@yahoo.com',
          neetScore: '465 / 720',
          state: 'Jharkhand',
          course: 'MBBS Program',
          message: 'Can out-of-state students apply in Management Quota?',
          source: 'NEET Fee Calculator',
          status: 'Follow-Up',
          notes: 'Follow up after WBMCC Round 2 notification.',
          createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48),
          updatedAt: now,
        },
      ]);
      insertedSummary.enquiries = res.insertedCount;
    }

    let createdStudentIds: { _id: string; rollNo: string; name: string }[] = [];
    if ((await studentsCol.countDocuments({})) === 0) {
      const sampleStudents = [
        {
          rollNo: 'JHMCRI-2026-001',
          wbuhsRegNo: 'WBUHS-26-88401',
          name: 'Soumyadeep Mondal',
          email: 'soumyadeep.m@jhmcri.edu.in',
          phone: '+91 98312 11024',
          guardianName: 'Subrata Mondal',
          guardianPhone: '+91 94340 22190',
          dob: '2006-05-14',
          gender: 'Male',
          bloodGroup: 'B+',
          category: 'General',
          quota: 'State Quota',
          course: 'MBBS',
          batch: '2026-27',
          phase: 'Phase I (Pre-Clinical)',
          neetScore: '562',
          neetAir: '41280',
          neetRollNo: '4608011245',
          state: 'West Bengal',
          address: 'Berhampore, Murshidabad, WB - 742101',
          hostelStatus: 'Hosteller',
          hostelRoom: 'Boys Block A - 101',
          admissionStage: 'Enrolled',
          documents: {
            neetScoreCard: true,
            admitCard: true,
            marksheets: true,
            domicile: true,
            medicalFitness: true,
            antiRagging: true,
          },
          status: 'Active',
          notes: 'Class representative - Phase I',
          portalEnabled: true,
          passwordHash: hashPassword('student123'),
          createdBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          rollNo: 'JHMCRI-2026-002',
          wbuhsRegNo: 'WBUHS-26-88402',
          name: 'Tasnim Sultana',
          email: 'tasnim.s@jhmcri.edu.in',
          phone: '+91 97335 66210',
          guardianName: 'Md. Rafiqul Islam',
          guardianPhone: '+91 97335 66211',
          dob: '2006-11-22',
          gender: 'Female',
          bloodGroup: 'O+',
          category: 'OBC',
          quota: 'State Quota',
          course: 'MBBS',
          batch: '2026-27',
          phase: 'Phase I (Pre-Clinical)',
          neetScore: '538',
          neetAir: '54910',
          neetRollNo: '4608011892',
          state: 'West Bengal',
          address: 'Raghunathganj, Murshidabad, WB - 742225',
          hostelStatus: 'Hosteller',
          hostelRoom: 'Girls Block B - 204',
          admissionStage: 'Enrolled',
          documents: {
            neetScoreCard: true,
            admitCard: true,
            marksheets: true,
            domicile: true,
            medicalFitness: true,
            antiRagging: false,
          },
          status: 'Active',
          notes: 'Anti-ragging affidavit pending submission.',
          portalEnabled: true,
          passwordHash: hashPassword('student123'),
          createdBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          rollNo: 'JHMCRI-2025-014',
          wbuhsRegNo: 'WBUHS-25-72114',
          name: 'Arjun Sengupta',
          email: 'arjun.sg@jhmcri.edu.in',
          phone: '+91 90074 33190',
          guardianName: 'Debashis Sengupta',
          guardianPhone: '+91 98300 44211',
          dob: '2005-08-03',
          gender: 'Male',
          bloodGroup: 'A+',
          category: 'General',
          quota: 'Management Quota',
          course: 'MBBS',
          batch: '2025-26',
          phase: 'Phase II (Para-Clinical)',
          neetScore: '495',
          neetAir: '89200',
          neetRollNo: '4605022310',
          state: 'West Bengal',
          address: 'Salt Lake Sector II, Kolkata, WB - 700091',
          hostelStatus: 'Hosteller',
          hostelRoom: 'Boys Block A - 102',
          admissionStage: 'Enrolled',
          documents: {
            neetScoreCard: true,
            admitCard: true,
            marksheets: true,
            domicile: true,
            medicalFitness: true,
            antiRagging: true,
          },
          status: 'Active',
          notes: 'Merit scholar in Anatomy.',
          portalEnabled: true,
          passwordHash: hashPassword('student123'),
          createdBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          rollNo: 'JHMCRI-2026-003',
          wbuhsRegNo: '',
          name: 'Priyanshu Raj',
          email: 'priyanshu.raj@gmail.com',
          phone: '+91 82105 90122',
          guardianName: 'Sanjay Kumar',
          guardianPhone: '+91 94311 55091',
          dob: '2006-02-19',
          gender: 'Male',
          bloodGroup: 'AB+',
          category: 'General',
          quota: 'Management Quota',
          course: 'MBBS',
          batch: '2026-27',
          phase: 'Phase I (Pre-Clinical)',
          neetScore: '478',
          neetAir: '104320',
          neetRollNo: '1502018842',
          state: 'Bihar',
          address: 'Kankarbagh, Patna, Bihar - 800020',
          hostelStatus: 'Day Scholar',
          hostelRoom: '',
          admissionStage: 'Document Verification',
          documents: {
            neetScoreCard: true,
            admitCard: true,
            marksheets: true,
            domicile: false,
            medicalFitness: false,
            antiRagging: false,
          },
          status: 'Active',
          notes: 'Round 2 allotment verified, medical checkup scheduled.',
          portalEnabled: true,
          passwordHash: hashPassword('student123'),
          createdBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
      ];

      const res = await studentsCol.insertMany(sampleStudents);
      insertedSummary.students = res.insertedCount;
      createdStudentIds = Object.values(res.insertedIds).map((oid, idx) => ({
        _id: oid.toString(),
        rollNo: sampleStudents[idx].rollNo,
        name: sampleStudents[idx].name,
      }));
    }

    if ((await feesCol.countDocuments({})) === 0) {
      const res = await feesCol.insertMany([
        {
          receiptNo: 'JHM-REC-2026-0101',
          studentId: createdStudentIds[0]?._id || '',
          rollNo: 'JHMCRI-2026-001',
          studentName: 'Soumyadeep Mondal',
          batch: '2026-27',
          feeType: 'Tuition Fee (Semester)',
          semester: 'Semester 1',
          amount: 274000,
          paidAmount: 274000,
          paymentMode: 'NEFT/RTGS',
          transactionRef: 'UTIB2629018821',
          dueDate: '2026-09-15',
          paidDate: '2026-09-10',
          status: 'Paid',
          remarks: 'State Quota Semester 1 full tuition fee.',
          recordedBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          receiptNo: 'JHM-REC-2026-0102',
          studentId: createdStudentIds[1]?._id || '',
          rollNo: 'JHMCRI-2026-002',
          studentName: 'Tasnim Sultana',
          batch: '2026-27',
          feeType: 'Hostel & Mess Fee',
          semester: 'Annual 2026-27',
          amount: 120000,
          paidAmount: 60000,
          paymentMode: 'UPI',
          transactionRef: 'UPI6620194821',
          dueDate: '2026-10-30',
          paidDate: '2026-09-28',
          status: 'Partial',
          remarks: 'First installment paid; balance due next month.',
          recordedBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          receiptNo: 'JHM-REC-2026-0103',
          studentId: createdStudentIds[2]?._id || '',
          rollNo: 'JHMCRI-2025-014',
          studentName: 'Arjun Sengupta',
          batch: '2025-26',
          feeType: 'Tuition Fee (Semester)',
          semester: 'Semester 3',
          amount: 994000,
          paidAmount: 994000,
          paymentMode: 'Demand Draft',
          transactionRef: 'DD-SBI-442910',
          dueDate: '2026-08-30',
          paidDate: '2026-08-25',
          status: 'Paid',
          remarks: 'Management Quota Semester 3 fee cleared.',
          recordedBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
        {
          receiptNo: 'JHM-REC-2026-0104',
          studentId: createdStudentIds[3]?._id || '',
          rollNo: 'JHMCRI-2026-003',
          studentName: 'Priyanshu Raj',
          batch: '2026-27',
          feeType: 'Admission & Registration Fee',
          semester: 'One-Time',
          amount: 50000,
          paidAmount: 0,
          paymentMode: 'Pending',
          transactionRef: '',
          dueDate: '2026-12-20',
          paidDate: '',
          status: 'Pending',
          remarks: 'Pending verification completion.',
          recordedBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        },
      ]);
      insertedSummary.fees = res.insertedCount;
    }

    if ((await facultyCol.countDocuments({})) === 0) {
      const res = await facultyCol.insertMany([
        {
          name: 'Prof. (Dr.) A. K. Bhattacharyya',
          designation: 'Professor & HOD',
          department: 'Anatomy',
          category: 'Pre-Clinical',
          qualification: 'MD (Anatomy)',
          nmcId: 'NMC-WB-11204',
          phone: '+91 98301 22100',
          email: 'hod.anatomy@jhmcri.com',
          experienceYears: 22,
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        },
        {
          name: 'Dr. Mousumi Sen',
          designation: 'Associate Professor',
          department: 'Physiology',
          category: 'Pre-Clinical',
          qualification: 'MD (Physiology)',
          nmcId: 'NMC-WB-14892',
          phone: '+91 98311 44500',
          email: 'physiology@jhmcri.com',
          experienceYears: 14,
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        },
        {
          name: 'Prof. (Dr.) S. N. Roychowdhury',
          designation: 'Professor & HOD',
          department: 'General Medicine',
          category: 'Clinical',
          qualification: 'MD (General Medicine)',
          nmcId: 'NMC-WB-09321',
          phone: '+91 94340 88712',
          email: 'medicine@jhmcri.com',
          experienceYears: 26,
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        },
        {
          name: 'Dr. Farhan Akhtar',
          designation: 'Assistant Professor',
          department: 'Pathology',
          category: 'Para-Clinical',
          qualification: 'MD (Pathology)',
          nmcId: 'NMC-WB-19402',
          phone: '+91 97321 55109',
          email: 'pathology@jhmcri.com',
          experienceYears: 8,
          status: 'Active',
          createdAt: now,
          updatedAt: now,
        },
      ]);
      insertedSummary.faculty = res.insertedCount;
    }

    if ((await hostelsCol.countDocuments({})) === 0) {
      const res = await hostelsCol.insertMany([
        {
          blockName: 'Boys Hostel Block A',
          roomNumber: '101',
          floor: '1st Floor',
          roomType: 'Twin Sharing (AC)',
          capacity: 2,
          occupants: ['Soumyadeep Mondal (JHMCRI-2026-001)'],
          wardenName: 'Mr. Tapas Biswas',
          wardenPhone: '+91 97320 11223',
          annualFee: 120000,
          status: 'Available',
          createdAt: now,
          updatedAt: now,
        },
        {
          blockName: 'Boys Hostel Block A',
          roomNumber: '102',
          floor: '1st Floor',
          roomType: 'Twin Sharing (Non-AC)',
          capacity: 2,
          occupants: ['Arjun Sengupta (JHMCRI-2025-014)'],
          wardenName: 'Mr. Tapas Biswas',
          wardenPhone: '+91 97320 11223',
          annualFee: 96000,
          status: 'Available',
          createdAt: now,
          updatedAt: now,
        },
        {
          blockName: 'Girls Hostel Block B',
          roomNumber: '204',
          floor: '2nd Floor',
          roomType: 'Twin Sharing (AC)',
          capacity: 2,
          occupants: ['Tasnim Sultana (JHMCRI-2026-002)'],
          wardenName: 'Mrs. Sharmila Das',
          wardenPhone: '+91 98324 55678',
          annualFee: 120000,
          status: 'Available',
          createdAt: now,
          updatedAt: now,
        },
      ]);
      insertedSummary.hostels = res.insertedCount;
    }

    if ((await noticesCol.countDocuments({})) === 0) {
      const res = await noticesCol.insertMany([
        {
          title: 'MBBS Phase I (2026-27 Batch) Dissection Hall Schedule',
          category: 'Academic Circular',
          audience: 'Students',
          content:
            'All Phase I MBBS students are instructed to report to the Anatomy Dissection Hall at 9:30 AM sharp with white apron, dissection kit, and logbook.',
          pinned: true,
          status: 'Published',
          publishedBy: admin?.name || 'Dean Office',
          createdAt: now,
          updatedAt: now,
        },
        {
          title: 'WBUHS Registration & Document Verification Deadline',
          category: 'Admission Notice',
          audience: 'Admissions',
          content:
            'Newly admitted candidates under Round 1 & Round 2 must submit original Domicile, Caste Certificate, and Anti-Ragging Affidavit at the Academic Cell.',
          pinned: false,
          status: 'Published',
          publishedBy: admin?.name || 'Admissions Cell',
          createdAt: now,
          updatedAt: now,
        },
      ]);
      insertedSummary.notices = res.insertedCount;
    }

    if ((await attendanceCol.countDocuments({})) === 0 && createdStudentIds.length > 0) {
      const today = now.toISOString().slice(0, 10);
      const res = await attendanceCol.insertMany(
        createdStudentIds.slice(0, 3).map((st, idx) => ({
          date: today,
          batch: '2026-27',
          department: 'Anatomy',
          sessionType: 'Lecture / Theory',
          facultyName: 'Prof. (Dr.) A. K. Bhattacharyya',
          studentId: st._id,
          rollNo: st.rollNo,
          studentName: st.name,
          status: idx === 2 ? 'Absent' : 'Present',
          remarks: idx === 2 ? 'Informed medical leave' : '',
          markedBy: admin?.email || 'seed',
          createdAt: now,
          updatedAt: now,
        }))
      );
      insertedSummary.attendance = res.insertedCount;
    }

    return NextResponse.json({
      success: true,
      message:
        Object.keys(insertedSummary).length > 0
          ? 'Sample college CRM data populated into MongoDB (jakirhossiandata).'
          : 'Collections already contain data. No duplicate seed records inserted.',
      inserted: insertedSummary,
    });
  } catch (error) {
    return serverError('Failed to seed sample data', error);
  }
}
