export type CrmTab =
  | 'overview'
  | 'leads'
  | 'students'
  | 'admissions'
  | 'fees'
  | 'attendance'
  | 'faculty'
  | 'hostel'
  | 'notices'
  | 'settings';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  department?: string;
  role: string;
  status?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface EnquiryLead {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  neetScore?: string;
  state?: string;
  course?: string;
  message?: string;
  source?: string;
  status: 'New' | 'Contacted' | 'Follow-Up' | 'Admitted' | 'Closed';
  notes?: string;
  followUpDate?: string;
  counselorName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentDocuments {
  neetScoreCard: boolean;
  admitCard: boolean;
  marksheets: boolean;
  domicile: boolean;
  medicalFitness: boolean;
  antiRagging: boolean;
}

export interface StudentRecord {
  _id: string;
  rollNo: string;
  wbuhsRegNo?: string;
  name: string;
  email?: string;
  phone: string;
  guardianName?: string;
  guardianPhone?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  category?: string;
  quota: string;
  course: string;
  batch: string;
  phase: string;
  neetScore?: string;
  neetAir?: string;
  neetRollNo?: string;
  state?: string;
  address?: string;
  hostelStatus: string;
  hostelRoom?: string;
  admissionStage: string;
  documents?: StudentDocuments;
  status: 'Active' | 'On Leave' | 'Graduated' | 'Suspended';
  portalEnabled?: boolean;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FeeRecord {
  _id: string;
  receiptNo: string;
  studentId?: string;
  rollNo?: string;
  studentName: string;
  batch: string;
  feeType: string;
  semester: string;
  amount: number;
  paidAmount: number;
  paymentMode: string;
  transactionRef?: string;
  dueDate?: string;
  paidDate?: string;
  status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
  remarks?: string;
  createdAt?: string;
}

export interface AttendanceRecord {
  _id?: string;
  date: string;
  batch: string;
  department: string;
  sessionType?: string;
  facultyName?: string;
  studentId: string;
  rollNo?: string;
  studentName: string;
  status: 'Present' | 'Absent' | 'Late' | 'On Duty';
  remarks?: string;
}

export interface AttendanceSession {
  date: string;
  batch: string;
  department: string;
  total: number;
  present: number;
  absent: number;
  facultyName: string;
}

export interface FacultyMember {
  _id: string;
  name: string;
  designation: string;
  department: string;
  category: string;
  qualification: string;
  nmcId?: string;
  phone?: string;
  email?: string;
  experienceYears?: number;
  status: 'Active' | 'On Leave';
}

export interface HostelRoom {
  _id: string;
  blockName: string;
  roomNumber: string;
  floor: string;
  roomType: string;
  capacity: number;
  occupants: string[];
  wardenName?: string;
  wardenPhone?: string;
  annualFee: number;
  status: string;
}

export interface NoticeItem {
  _id: string;
  title: string;
  category: string;
  audience: string;
  content: string;
  pinned: boolean;
  status: 'Published' | 'Draft' | 'Archived';
  publishedBy?: string;
  createdAt?: string;
}

export interface OverviewData {
  database: string;
  metrics: {
    totalStudents: number;
    activeStudents: number;
    hostellerCount: number;
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    followUpLeads: number;
    admittedLeads: number;
    closedLeads: number;
    totalFaculty: number;
    totalNotices: number;
    totalAdmins: number;
    totalBilled: number;
    totalCollected: number;
    totalPending: number;
    totalRooms: number;
    totalCapacity: number;
    occupiedBeds: number;
    attendanceRate: number;
  };
  breakdowns: {
    batchCounts: Record<string, number>;
    quotaCounts: Record<string, number>;
    stageCounts: Record<string, number>;
    leadFunnel: { label: string; count: number; color: string }[];
  };
  recent: {
    leads: EnquiryLead[];
    students: StudentRecord[];
    fees: FeeRecord[];
  };
}

export const BATCH_OPTIONS = ['2026-27', '2025-26', '2024-25', '2023-24'];

export const PHASE_OPTIONS = [
  'Phase I (Pre-Clinical)',
  'Phase II (Para-Clinical)',
  'Phase III Part-1',
  'Phase III Part-2',
  'CRMI Internship',
];

export const QUOTA_OPTIONS = [
  'State Quota',
  'Management Quota',
  'NRI Quota',
  'All India Quota',
];

export const DEPARTMENT_OPTIONS = [
  'Anatomy',
  'Physiology',
  'Biochemistry',
  'Pathology',
  'Pharmacology',
  'Microbiology',
  'Forensic Medicine',
  'Community Medicine',
  'General Medicine',
  'General Surgery',
  'Pediatrics',
  'Obstetrics & Gynaecology',
  'Orthopedics',
  'Ophthalmology',
  'ENT',
  'Psychiatry',
  'Dermatology',
  'Anaesthesiology',
  'Radiology',
];

export const formatINR = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
