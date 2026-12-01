export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: string;
  studentId: string;
  name: string;
  dateOfBirth: string;
  gender: string;
  classId: string;
  section: string;
  guardianId: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
  enrollmentDate: string;
  profileImage: string;
  status: 'active' | 'inactive' | 'graduated';
  createdAt: string;
  updatedAt: string;
}

export type StaffApprovalStatus =
  | 'pending_email_verification'
  | 'pending_admin_approval'
  | 'approved'
  | 'rejected';

export interface Teacher {
  id: string;
  userId: string;
  employeeId: string;
  name: string;
  email?: string;
  phone: string;
  assignedClassIds: string[];
  subjects: string[];

  // Teacher portfolio
  photoUrl?: string;
  qualification?: string;
  experienceYears?: number;
  bio?: string;

  // Staff verification
  emailVerified?: boolean;
  approvalStatus?: StaffApprovalStatus;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;

  createdAt: string;
}

export interface Class {
  id: string;
  name: string;
  section: string;
  academicYear: string;
  teacherIds: string[];
  studentIds: string[];
  isActive: boolean;
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Attendance {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  markedBy: string;
  markedAt: string;
  notes: string;
}

export type AnnouncementType = 'text' | 'voice' | 'text_voice';
export type AnnouncementCategory = 'homework' | 'holiday' | 'exam' | 'event' | 'general' | 'emergency' | 'parent_meeting';
export type TargetType = 'all' | 'class' | 'student' | 'parent';

export interface Announcement {
  id: string;
  title: string;
  message: string;
  type: AnnouncementType;
  category: AnnouncementCategory;
  audioUrl: string;
  audioDuration: number;
  targetType: TargetType;
  targetClassIds: string[];
  targetStudentIds: string[];
  createdBy: string;
  publishedAt: string;
  isPublished: boolean;
  createdAt: string;
  readBy: string[];
  audioPlayedBy?: string[];
}

export interface AcademicScore {
  id: string;
  studentId: string;
  subject: string;
  examName: string;
  marksObtained: number;
  maximumMarks: number;
  examDate: string;
  enteredBy: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  studentId: string;
  type: string;
  title: string;
  description: string;
  date: string;
  createdBy: string;
  createdAt: string;
}

export interface MealRecord {
  id: string;
  date: string;
  classId: string;
  mealCount: number;
  recordedBy: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  initialize: () => void;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

