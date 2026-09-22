import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Student, Teacher, Class, Attendance, Announcement, AcademicScore, Milestone, MealRecord, AttendanceStatus, Toast } from '../types';
import { v4 as uuidv4 } from 'uuid';

// Seed Data
const seedUsers: User[] = [
  { id: '1', name: 'Rajesh Kumar', email: 'admin@saarthi.org', password: 'admin123', role: 'SUPER_ADMIN', phone: '9876543210', isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
  { id: '2', name: 'Priya Sharma', email: 'priya@saarthi.org', password: 'admin123', role: 'ADMIN', phone: '9876543211', isActive: true, createdAt: '2024-01-02', updatedAt: '2024-01-02' },
  { id: '3', name: 'Amit Verma', email: 'amit@saarthi.org', password: 'admin123', role: 'ADMIN', phone: '9876543212', isActive: true, createdAt: '2024-01-03', updatedAt: '2024-01-03' },
  { id: '4', name: 'Sunita Devi', email: 'sunita@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543213', isActive: true, createdAt: '2024-01-04', updatedAt: '2024-01-04' },
  { id: '5', name: 'Ramesh Singh', email: 'ramesh@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543214', isActive: true, createdAt: '2024-01-05', updatedAt: '2024-01-05' },
  { id: '6', name: 'Kavita Joshi', email: 'kavita@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543215', isActive: true, createdAt: '2024-01-06', updatedAt: '2024-01-06' },
  { id: '7', name: 'Mohan Lal', email: 'mohan@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543216', isActive: true, createdAt: '2024-01-07', updatedAt: '2024-01-07' },
  { id: '8', name: 'Geeta Rani', email: 'geeta@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543217', isActive: true, createdAt: '2024-01-08', updatedAt: '2024-01-08' },
];

const indianFirstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Ananya', 'Diya', 'Myra', 'Sara', 'Aadhya', 'Anika', 'Pari', 'Navya', 'Riya', 'Kiara', 'Rohan', 'Karan', 'Rahul', 'Neha', 'Pooja', 'Aisha', 'Zara', 'Meera', 'Lakshmi', 'Divya', 'Vikram', 'Suresh', 'Deepak', 'Sanjay', 'Ravi', 'Manish', 'Akash', 'Nikhil', 'Pranav', 'Harsh', 'Tanvi', 'Shreya', 'Swati', 'Anjali', 'Pallavi', 'Kavya', 'Ishita', 'Nisha', 'Ritu', 'Simran'];
const indianLastNames = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Joshi', 'Mishra', 'Yadav', 'Chauhan', 'Thakur', 'Rajput', 'Pandey', 'Tiwari', 'Dubey', 'Shukla', 'Agarwal', 'Jain', 'Mehta', 'Kapoor'];

const seedClasses: Class[] = [
  { id: 'c1', name: 'Class 6', section: 'A', academicYear: '2024-25', teacherIds: ['4'], studentIds: [], isActive: true, createdAt: '2024-06-01' },
  { id: 'c2', name: 'Class 7', section: 'A', academicYear: '2024-25', teacherIds: ['5'], studentIds: [], isActive: true, createdAt: '2024-06-01' },
  { id: 'c3', name: 'Class 8', section: 'A', academicYear: '2024-25', teacherIds: ['6'], studentIds: [], isActive: true, createdAt: '2024-06-01' },
  { id: 'c4', name: 'Class 9', section: 'A', academicYear: '2024-25', teacherIds: ['7'], studentIds: [], isActive: true, createdAt: '2024-06-01' },
  { id: 'c5', name: 'Class 10', section: 'A', academicYear: '2024-25', teacherIds: ['8'], studentIds: [], isActive: true, createdAt: '2024-06-01' },
];

const seedStudents: Student[] = Array.from({ length: 50 }, (_, i) => {
  const firstName = indianFirstNames[i % indianFirstNames.length];
  const lastName = indianLastNames[i % indianLastNames.length];
  const classIdx = i % 5;
  return {
    id: `s${i + 1}`,
    studentId: `SSF2024${String(i + 1).padStart(3, '0')}`,
    name: `${firstName} ${lastName}`,
    dateOfBirth: `20${10 + (i % 4)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    gender: i % 2 === 0 ? 'Male' : 'Female',
    classId: seedClasses[classIdx].id,
    section: 'A',
    guardianId: `p${i + 1}`,
    guardianName: `${indianFirstNames[(i + 20) % indianFirstNames.length]} ${lastName}`,
    guardianPhone: `98${String(76543210 + i).slice(0, 8)}`,
    address: `Ward ${i + 1}, Varanasi, UP`,
    enrollmentDate: '2024-04-01',
    profileImage: '',
    status: 'active' as const,
    createdAt: '2024-04-01',
    updatedAt: '2024-04-01',
  };
});

// Assign students to classes
seedClasses.forEach((cls, idx) => {
  cls.studentIds = seedStudents.filter(s => s.classId === cls.id).map(s => s.id);
});

const seedTeachers: Teacher[] = [
  { id: 't1', userId: '4', employeeId: 'EMP001', name: 'Sunita Devi', phone: '9876543213', assignedClassIds: ['c1'], subjects: ['Mathematics', 'Science'], createdAt: '2024-01-04' },
  { id: 't2', userId: '5', employeeId: 'EMP002', name: 'Ramesh Singh', phone: '9876543214', assignedClassIds: ['c2'], subjects: ['English', 'Hindi'], createdAt: '2024-01-05' },
  { id: 't3', userId: '6', employeeId: 'EMP003', name: 'Kavita Joshi', phone: '9876543215', assignedClassIds: ['c3'], subjects: ['Social Science', 'Sanskrit'], createdAt: '2024-01-06' },
  { id: 't4', userId: '7', employeeId: 'EMP004', name: 'Mohan Lal', phone: '9876543216', assignedClassIds: ['c4'], subjects: ['Mathematics', 'Physics'], createdAt: '2024-01-07' },
  { id: 't5', userId: '8', employeeId: 'EMP005', name: 'Geeta Rani', phone: '9876543217', assignedClassIds: ['c5'], subjects: ['Chemistry', 'Biology'], createdAt: '2024-01-08' },
];

// Generate attendance for last 30 days
const generateAttendance = (): Attendance[] => {
  const records: Attendance[] = [];
  const statuses: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];
  const today = new Date();
  
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0) continue; // Skip Sundays
    
    seedStudents.forEach(student => {
      const rand = Math.random();
      const status: AttendanceStatus = rand < 0.75 ? 'present' : rand < 0.9 ? 'absent' : rand < 0.95 ? 'late' : 'excused';
      records.push({
        id: uuidv4(),
        studentId: student.id,
        classId: student.classId,
        date: date.toISOString().split('T')[0],
        status,
        markedBy: seedTeachers.find(t => t.assignedClassIds.includes(student.classId))?.userId || '4',
        markedAt: date.toISOString(),
        notes: '',
      });
    });
  }
  return records;
};

const seedAnnouncements: Announcement[] = [
  { id: 'a1', title: 'Republic Day Celebration', message: 'All students are requested to attend the Republic Day celebration on 26th January. Cultural programs will be organized.', type: 'text', category: 'event', audioUrl: '', audioDuration: 0, targetType: 'all', targetClassIds: [], targetStudentIds: [], createdBy: '1', publishedAt: '2024-12-20', isPublished: true, createdAt: '2024-12-20', readBy: [] },
  { id: 'a2', title: 'Mid-term Exam Schedule', message: 'Mid-term examinations will commence from 15th February. Students should prepare accordingly. Detailed schedule will be shared soon.', type: 'text', category: 'exam', audioUrl: '', audioDuration: 0, targetType: 'all', targetClassIds: [], targetStudentIds: [], createdBy: '2', publishedAt: '2024-12-18', isPublished: true, createdAt: '2024-12-18', readBy: [] },
  { id: 'a3', title: 'Holiday Notice - Winter Break', message: 'School will remain closed from 28th December to 2nd January for winter break. Classes resume on 3rd January.', type: 'text', category: 'holiday', audioUrl: '', audioDuration: 0, targetType: 'all', targetClassIds: [], targetStudentIds: [], createdBy: '1', publishedAt: '2024-12-15', isPublished: true, createdAt: '2024-12-15', readBy: [] },
  { id: 'a4', title: 'Parent-Teacher Meeting', message: 'PTM scheduled for Saturday 22nd December. Parents are requested to attend to discuss their ward\'s progress.', type: 'text_voice', category: 'parent_meeting', audioUrl: '', audioDuration: 45, targetType: 'parent', targetClassIds: [], targetStudentIds: [], createdBy: '2', publishedAt: '2024-12-10', isPublished: true, createdAt: '2024-12-10', readBy: [] },
  { id: 'a5', title: 'Science Exhibition', message: 'Annual Science Exhibition will be held on 10th January. Students from Class 8-10 must participate with innovative projects.', type: 'text', category: 'event', audioUrl: '', audioDuration: 0, targetType: 'class', targetClassIds: ['c3', 'c4', 'c5'], targetStudentIds: [], createdBy: '6', publishedAt: '2024-12-08', isPublished: true, createdAt: '2024-12-08', readBy: [] },
  { id: 'a6', title: 'Mathematics Homework', message: 'Complete exercises 5.1 to 5.4 from NCERT textbook. Submit by Monday.', type: 'text', category: 'homework', audioUrl: '', audioDuration: 0, targetType: 'class', targetClassIds: ['c1'], targetStudentIds: [], createdBy: '4', publishedAt: '2024-12-22', isPublished: true, createdAt: '2024-12-22', readBy: [] },
];

const seedAcademicScores: AcademicScore[] = [];
const subjects = ['Mathematics', 'Science', 'English', 'Hindi', 'Social Science'];
const exams = ['Unit Test 1', 'Mid Term', 'Unit Test 2'];

seedStudents.forEach(student => {
  subjects.forEach(subject => {
    exams.forEach((exam, ei) => {
      seedAcademicScores.push({
        id: uuidv4(),
        studentId: student.id,
        subject,
        examName: exam,
        marksObtained: Math.floor(Math.random() * 40) + 50,
        maximumMarks: 100,
        examDate: `2024-${String(6 + ei * 3).padStart(2, '0')}-15`,
        enteredBy: seedTeachers.find(t => t.assignedClassIds.includes(student.classId))?.userId || '4',
        createdAt: '2024-06-15',
      });
    });
  });
});

const milestoneTypes = ['Enrollment', 'Health Camp', 'Academic Assessment', 'Parent Meeting', 'Scholarship', 'Achievement', 'Counselling'];
const seedMilestones: Milestone[] = seedStudents.slice(0, 20).flatMap(student => 
  milestoneTypes.slice(0, Math.floor(Math.random() * 4) + 2).map((type, i) => ({
    id: uuidv4(),
    studentId: student.id,
    type,
    title: `${type} - ${student.name}`,
    description: `Successfully completed ${type.toLowerCase()} activity.`,
    date: `2024-${String(4 + i).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    createdBy: '1',
    createdAt: '2024-06-01',
  }))
);

const generateMealRecords = (): MealRecord[] => {
  const records: MealRecord[] = [];
  const today = new Date();
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0) continue;
    seedClasses.forEach(cls => {
      records.push({
        id: uuidv4(),
        date: date.toISOString().split('T')[0],
        classId: cls.id,
        mealCount: Math.floor(Math.random() * 5) + 6,
        recordedBy: '4',
        createdAt: date.toISOString(),
      });
    });
  }
  return records;
};

// Auth Store
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (email: string, password: string) => {
        const users: User[] = JSON.parse(localStorage.getItem('ssf_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password && u.isActive);
        if (user) {
          set({ user, isAuthenticated: true });
          return true;
        }
        return false;
      },
      logout: () => set({ user: null, isAuthenticated: false }),
      initialize: () => {
        const stored = localStorage.getItem('ssf_auth');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.state?.user) {
            set({ user: parsed.state.user, isAuthenticated: true });
          }
        }
      },
    }),
    { name: 'ssf_auth' }
  )
);

// Toast Store
interface ToastStore {
  toasts: Toast[];
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  addToast: (message, type) => {
    const id = uuidv4();
    set(state => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => set(state => ({ toasts: state.toasts.filter(t => t.id !== id) })), 4000);
  },
  removeToast: (id) => set(state => ({ toasts: state.toasts.filter(t => t.id !== id) })),
}));

// Data Store
interface DataStore {
  users: User[];
  students: Student[];
  teachers: Teacher[];
  classes: Class[];
  attendance: Attendance[];
  announcements: Announcement[];
  academicScores: AcademicScore[];
  milestones: Milestone[];
  meals: MealRecord[];
  initialized: boolean;
  initializeData: () => void;
  // Student CRUD
  addStudent: (student: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  // Teacher CRUD
  addTeacher: (teacher: Omit<Teacher, 'id' | 'createdAt'>) => void;
  updateTeacher: (id: string, data: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  // Class CRUD
  addClass: (cls: Omit<Class, 'id' | 'createdAt'>) => void;
  updateClass: (id: string, data: Partial<Class>) => void;
  deleteClass: (id: string) => void;
  // Attendance
  markAttendance: (records: Omit<Attendance, 'id' | 'markedAt'>[]) => void;
  updateAttendance: (id: string, data: Partial<Attendance>) => void;
  // Announcements
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt' | 'readBy'>) => void;
  updateAnnouncement: (id: string, data: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
  markAnnouncementRead: (id: string, userId: string) => void;
  // Academic
  addAcademicScore: (score: Omit<AcademicScore, 'id' | 'createdAt'>) => void;
  updateAcademicScore: (id: string, data: Partial<AcademicScore>) => void;
  deleteAcademicScore: (id: string) => void;
  // Milestones
  addMilestone: (ms: Omit<Milestone, 'id' | 'createdAt'>) => void;
  updateMilestone: (id: string, data: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;
  // Meals
  addMealRecord: (meal: Omit<MealRecord, 'id' | 'createdAt'>) => void;
  updateMealRecord: (id: string, data: Partial<MealRecord>) => void;
  deleteMealRecord: (id: string) => void;
}

export const useDataStore = create<DataStore>()(
  persist(
    (set) => ({
      users: [],
      students: [],
      teachers: [],
      classes: [],
      attendance: [],
      announcements: [],
      academicScores: [],
      milestones: [],
      meals: [],
      initialized: false,
      
      initializeData: () => {
        const isInit = localStorage.getItem('ssf_data_initialized');
        if (!isInit) {
          localStorage.setItem('ssf_users', JSON.stringify(seedUsers));
          localStorage.setItem('ssf_students', JSON.stringify(seedStudents));
          localStorage.setItem('ssf_teachers', JSON.stringify(seedTeachers));
          localStorage.setItem('ssf_classes', JSON.stringify(seedClasses));
          localStorage.setItem('ssf_attendance', JSON.stringify(generateAttendance()));
          localStorage.setItem('ssf_announcements', JSON.stringify(seedAnnouncements));
          localStorage.setItem('ssf_academic_scores', JSON.stringify(seedAcademicScores));
          localStorage.setItem('ssf_milestones', JSON.stringify(seedMilestones));
          localStorage.setItem('ssf_meals', JSON.stringify(generateMealRecords()));
          localStorage.setItem('ssf_data_initialized', 'true');
        }
        set({
          users: JSON.parse(localStorage.getItem('ssf_users') || '[]'),
          students: JSON.parse(localStorage.getItem('ssf_students') || '[]'),
          teachers: JSON.parse(localStorage.getItem('ssf_teachers') || '[]'),
          classes: JSON.parse(localStorage.getItem('ssf_classes') || '[]'),
          attendance: JSON.parse(localStorage.getItem('ssf_attendance') || '[]'),
          announcements: JSON.parse(localStorage.getItem('ssf_announcements') || '[]'),
          academicScores: JSON.parse(localStorage.getItem('ssf_academic_scores') || '[]'),
          milestones: JSON.parse(localStorage.getItem('ssf_milestones') || '[]'),
          meals: JSON.parse(localStorage.getItem('ssf_meals') || '[]'),
          initialized: true,
        });
      },

      addStudent: (student) => set(state => {
        const newStudent = { ...student, id: uuidv4(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        const students = [...state.students, newStudent];
        localStorage.setItem('ssf_students', JSON.stringify(students));
        return { students };
      }),
      updateStudent: (id, data) => set(state => {
        const students = state.students.map(s => s.id === id ? { ...s, ...data, updatedAt: new Date().toISOString() } : s);
        localStorage.setItem('ssf_students', JSON.stringify(students));
        return { students };
      }),
      deleteStudent: (id) => set(state => {
        const students = state.students.filter(s => s.id !== id);
        localStorage.setItem('ssf_students', JSON.stringify(students));
        return { students };
      }),

      addTeacher: (teacher) => set(state => {
        const newTeacher = { ...teacher, id: uuidv4(), createdAt: new Date().toISOString() };
        const teachers = [...state.teachers, newTeacher];
        localStorage.setItem('ssf_teachers', JSON.stringify(teachers));
        return { teachers };
      }),
      updateTeacher: (id, data) => set(state => {
        const teachers = state.teachers.map(t => t.id === id ? { ...t, ...data } : t);
        localStorage.setItem('ssf_teachers', JSON.stringify(teachers));
        return { teachers };
      }),
      deleteTeacher: (id) => set(state => {
        const teachers = state.teachers.filter(t => t.id !== id);
        localStorage.setItem('ssf_teachers', JSON.stringify(teachers));
        return { teachers };
      }),

      addClass: (cls) => set(state => {
        const newClass = { ...cls, id: uuidv4(), createdAt: new Date().toISOString() };
        const classes = [...state.classes, newClass];
        localStorage.setItem('ssf_classes', JSON.stringify(classes));
        return { classes };
      }),
      updateClass: (id, data) => set(state => {
        const classes = state.classes.map(c => c.id === id ? { ...c, ...data } : c);
        localStorage.setItem('ssf_classes', JSON.stringify(classes));
        return { classes };
      }),
      deleteClass: (id) => set(state => {
        const classes = state.classes.filter(c => c.id !== id);
        localStorage.setItem('ssf_classes', JSON.stringify(classes));
        return { classes };
      }),

      markAttendance: (records) => set(state => {
        const newRecords = records.map(r => ({ ...r, id: uuidv4(), markedAt: new Date().toISOString() }));
        const attendance = [...state.attendance, ...newRecords];
        localStorage.setItem('ssf_attendance', JSON.stringify(attendance));
        return { attendance };
      }),
      updateAttendance: (id, data) => set(state => {
        const attendance = state.attendance.map(a => a.id === id ? { ...a, ...data } : a);
        localStorage.setItem('ssf_attendance', JSON.stringify(attendance));
        return { attendance };
      }),

      addAnnouncement: (ann) => set(state => {
        const newAnn = { ...ann, id: uuidv4(), createdAt: new Date().toISOString(), readBy: [] };
        const announcements = [...state.announcements, newAnn];
        localStorage.setItem('ssf_announcements', JSON.stringify(announcements));
        return { announcements };
      }),
      updateAnnouncement: (id, data) => set(state => {
        const announcements = state.announcements.map(a => a.id === id ? { ...a, ...data } : a);
        localStorage.setItem('ssf_announcements', JSON.stringify(announcements));
        return { announcements };
      }),
      deleteAnnouncement: (id) => set(state => {
        const announcements = state.announcements.filter(a => a.id !== id);
        localStorage.setItem('ssf_announcements', JSON.stringify(announcements));
        return { announcements };
      }),
      markAnnouncementRead: (id, userId) => set(state => {
        const announcements = state.announcements.map(a => a.id === id ? { ...a, readBy: [...a.readBy, userId] } : a);
        localStorage.setItem('ssf_announcements', JSON.stringify(announcements));
        return { announcements };
      }),

      addAcademicScore: (score) => set(state => {
        const newScore = { ...score, id: uuidv4(), createdAt: new Date().toISOString() };
        const academicScores = [...state.academicScores, newScore];
        localStorage.setItem('ssf_academic_scores', JSON.stringify(academicScores));
        return { academicScores };
      }),
      updateAcademicScore: (id, data) => set(state => {
        const academicScores = state.academicScores.map(s => s.id === id ? { ...s, ...data } : s);
        localStorage.setItem('ssf_academic_scores', JSON.stringify(academicScores));
        return { academicScores };
      }),
      deleteAcademicScore: (id) => set(state => {
        const academicScores = state.academicScores.filter(s => s.id !== id);
        localStorage.setItem('ssf_academic_scores', JSON.stringify(academicScores));
        return { academicScores };
      }),

      addMilestone: (ms) => set(state => {
        const newMs = { ...ms, id: uuidv4(), createdAt: new Date().toISOString() };
        const milestones = [...state.milestones, newMs];
        localStorage.setItem('ssf_milestones', JSON.stringify(milestones));
        return { milestones };
      }),
      updateMilestone: (id, data) => set(state => {
        const milestones = state.milestones.map(m => m.id === id ? { ...m, ...data } : m);
        localStorage.setItem('ssf_milestones', JSON.stringify(milestones));
        return { milestones };
      }),
      deleteMilestone: (id) => set(state => {
        const milestones = state.milestones.filter(m => m.id !== id);
        localStorage.setItem('ssf_milestones', JSON.stringify(milestones));
        return { milestones };
      }),

      addMealRecord: (meal) => set(state => {
        const newMeal = { ...meal, id: uuidv4(), createdAt: new Date().toISOString() };
        const meals = [...state.meals, newMeal];
        localStorage.setItem('ssf_meals', JSON.stringify(meals));
        return { meals };
      }),
      updateMealRecord: (id, data) => set(state => {
        const meals = state.meals.map(m => m.id === id ? { ...m, ...data } : m);
        localStorage.setItem('ssf_meals', JSON.stringify(meals));
        return { meals };
      }),
      deleteMealRecord: (id) => set(state => {
        const meals = state.meals.filter(m => m.id !== id);
        localStorage.setItem('ssf_meals', JSON.stringify(meals));
        return { meals };
      }),
    }),
    { name: 'ssf_data', partialize: (state) => ({ initialized: state.initialized }) }
  )
);
