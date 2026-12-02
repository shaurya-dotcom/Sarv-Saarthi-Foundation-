import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Student, Teacher, Class, Attendance, Announcement, AcademicScore, Milestone, MealRecord, AttendanceStatus, Toast } from '../types';
import { v4 as uuidv4 } from 'uuid';

const DATA_VERSION = 'ssf_v3_sarjana';

const seedUsers: User[] = [
  { id: '1', name: 'Sarjana Pandey', email: 'admin@saarthi.org', password: 'admin123', role: 'SUPER_ADMIN', phone: '9876543210', isActive: true, createdAt: '2026-04-01', updatedAt: '2026-04-01' },
  { id: '9', name: 'Nishant Matai', email: 'nishant.matai@saarthi.org', password: 'teacher123', role: 'TEACHER', phone: '9876543218', isActive: true, createdAt: '2026-04-01', updatedAt: '2026-04-01' },
];

const seedClasses: Class[] = [
  { id: 'c-lkg', name: 'LKG', section: 'A', academicYear: '2026-27', teacherIds: [], studentIds: [], isActive: true, createdAt: '2026-04-01' },
  { id: 'c1', name: 'Class 1', section: 'A', academicYear: '2026-27', teacherIds: ['9'], studentIds: [], isActive: true, createdAt: '2026-04-01' },
  { id: 'c2', name: 'Class 2', section: 'A', academicYear: '2026-27', teacherIds: [], studentIds: [], isActive: true, createdAt: '2026-04-01' },
  { id: 'c3', name: 'Class 3', section: 'A', academicYear: '2026-27', teacherIds: [], studentIds: [], isActive: true, createdAt: '2026-04-01' },
  { id: 'c4', name: 'Class 4', section: 'A', academicYear: '2026-27', teacherIds: [], studentIds: [], isActive: true, createdAt: '2026-04-01' },
  { id: 'c5', name: 'Class 5', section: 'A', academicYear: '2026-27', teacherIds: [], studentIds: [], isActive: true, createdAt: '2026-04-01' },
];

const rawClass1Data: Array<{ name: string; gender: 'Male' | 'Female'; phone: string }> = [
  { name: 'Alok', gender: 'Male', phone: '9899317617' },
  { name: 'Aneesh', gender: 'Male', phone: '7879179566' },
  { name: 'Arjun', gender: 'Male', phone: '9560813425' },
  { name: 'Avnika', gender: 'Female', phone: '8368217689' },
  { name: 'Bikas', gender: 'Male', phone: '8368318644' },
  { name: 'Dashrath', gender: 'Male', phone: '9202872773' },
  { name: 'Dev', gender: 'Male', phone: '8882427947' },
  { name: 'Divyanshi', gender: 'Female', phone: '9399436992' },
  { name: 'Farima', gender: 'Female', phone: '9564266500' },
  { name: 'Kavya', gender: 'Female', phone: '9319504408' },
  { name: 'Luvkush', gender: 'Male', phone: '8595901207' },
  { name: 'Mayank', gender: 'Male', phone: '7291932209' },
  { name: 'Natasha', gender: 'Female', phone: '8595280626' },
  { name: 'Nandini', gender: 'Female', phone: '9650526949' },
  { name: 'Premlal', gender: 'Male', phone: '8810364426' },
  { name: 'Rahat', gender: 'Male', phone: '9593827488' },
  { name: 'Rahat Alam', gender: 'Male', phone: '8860722726' },
  { name: 'Raj', gender: 'Male', phone: '7804836585' },
  { name: 'Riya', gender: 'Female', phone: '8517882049' },
  { name: 'Rohan', gender: 'Male', phone: '9667025213' },
  { name: 'Rohit', gender: 'Male', phone: '9310313033' },
  { name: 'Sarfaraz', gender: 'Male', phone: '9650276019' },
  { name: 'Sharmila', gender: 'Female', phone: '9289231783' },
  { name: 'Umesh', gender: 'Male', phone: '8815281270' },
];

const seedStudents: Student[] = rawClass1Data.map((item, idx) => ({
  id: `s-c1-${idx + 1}`,
  studentId: `SSF2026C1${String(idx + 1).padStart(3, '0')}`,
  name: item.name,
  dateOfBirth: '2019-05-15',
  gender: item.gender,
  classId: 'c1',
  section: 'A',
  guardianId: `p-c1-${idx + 1}`,
  guardianName: `Parent of ${item.name}`,
  guardianPhone: item.phone,
  address: 'Sector 47, Gurugram, Haryana',
  enrollmentDate: '2026-04-01',
  profileImage: '',
  status: 'active' as const,
  createdAt: '2026-04-01',
  updatedAt: '2026-04-01',
}));

seedClasses.forEach((cls) => {
  cls.studentIds = seedStudents.filter(s => s.classId === cls.id).map(s => s.id);
});

const seedTeachers: Teacher[] = [
  {
    id: 't-nishant',
    userId: '9',
    employeeId: 'SSF-FAC-001',
    name: 'Nishant Matai',
    phone: '9876543218',
    assignedClassIds: ['c1'],
    subjects: ['Hindi', 'English', 'Math'],
    createdAt: '2026-04-01',
  },
];

const generateAttendance = (): Attendance[] => {
  const records: Attendance[] = [];
  const statuses: AttendanceStatus[] = ['present', 'absent', 'late', 'excused'];
  const today = new Date();

  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0) continue;

    seedStudents.forEach(student => {
      const rand = Math.random();
      const status: AttendanceStatus = rand < 0.8 ? 'present' : rand < 0.9 ? 'absent' : rand < 0.96 ? 'late' : 'excused';
      records.push({
        id: uuidv4(),
        studentId: student.id,
        classId: student.classId,
        date: date.toISOString().split('T')[0],
        status,
        markedBy: '9',
        markedAt: date.toISOString(),
        notes: '',
      });
    });
  }
  return records;
};

const seedAnnouncements: Announcement[] = [
  {
    id: 'a1',
    title: 'Class 1 Foundation Schedule',
    message: 'Class 1 A classes led by Nishant Matai cover Hindi, English, and Math.',
    type: 'text',
    category: 'event',
    audioUrl: '',
    audioDuration: 0,
    targetType: 'class',
    targetClassIds: ['c1'],
    targetStudentIds: [],
    createdBy: '9',
    publishedAt: '2026-11-20',
    isPublished: true,
    createdAt: '2026-11-20',
    readBy: [],
  },
];

const seedAcademicScores: AcademicScore[] = [];
const subjects = ['Hindi', 'English', 'Math'];
const exams = ['Unit Test 1', 'Mid Term', 'Unit Test 2'];

seedStudents.forEach(student => {
  subjects.forEach(subject => {
    exams.forEach((exam, ei) => {
      seedAcademicScores.push({
        id: uuidv4(),
        studentId: student.id,
        subject,
        examName: exam,
        marksObtained: Math.floor(Math.random() * 35) + 60,
        maximumMarks: 100,
        examDate: `2026-${String(6 + ei * 2).padStart(2, '0')}-15`,
        enteredBy: '9',
        createdAt: '2026-06-15',
      });
    });
  });
});

const seedMilestones: Milestone[] = seedStudents.map(student => ({
  id: uuidv4(),
  studentId: student.id,
  type: 'Enrollment',
  title: `Class 1 Enrollment - ${student.name}`,
  description: 'Enrolled in Sarv Saarthi Foundation Class 1 A under Nishant Matai.',
  date: '2026-04-01',
  createdBy: '9',
  createdAt: '2026-04-01',
}));

const generateMealRecords = (): MealRecord[] => {
  const records: MealRecord[] = [];
  const today = new Date();
  for (let d = 0; d < 14; d++) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0) continue;
    records.push({
      id: uuidv4(),
      date: date.toISOString().split('T')[0],
      classId: 'c1',
      mealCount: 24,
      recordedBy: '9',
      createdAt: date.toISOString(),
    });
  }
  return records;
};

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
  addStudent: (student: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  addTeacher: (teacher: Omit<Teacher, 'id' | 'createdAt'>) => void;
  updateTeacher: (id: string, data: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;
  addClass: (cls: Omit<Class, 'id' | 'createdAt'>) => void;
  updateClass: (id: string, data: Partial<Class>) => void;
  deleteClass: (id: string) => void;
  markAttendance: (records: Omit<Attendance, 'id' | 'markedAt'>[]) => void;
  updateAttendance: (id: string, data: Partial<Attendance>) => void;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'createdAt' | 'readBy'>) => void;
  updateAnnouncement: (id: string, data: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
  markAnnouncementRead: (id: string, userId: string) => void;
  markAnnouncementAudioPlayed: (id: string, userId: string) => void;
  addAcademicScore: (score: Omit<AcademicScore, 'id' | 'createdAt'>) => void;
  updateAcademicScore: (id: string, data: Partial<AcademicScore>) => void;
  deleteAcademicScore: (id: string) => void;
  addMilestone: (ms: Omit<Milestone, 'id' | 'createdAt'>) => void;
  updateMilestone: (id: string, data: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;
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
        const currentVersion = localStorage.getItem('ssf_data_version');
        if (currentVersion !== DATA_VERSION) {
          localStorage.setItem('ssf_users', JSON.stringify(seedUsers));
          localStorage.setItem('ssf_students', JSON.stringify(seedStudents));
          localStorage.setItem('ssf_teachers', JSON.stringify(seedTeachers));
          localStorage.setItem('ssf_classes', JSON.stringify(seedClasses));
          localStorage.setItem('ssf_attendance', JSON.stringify(generateAttendance()));
          localStorage.setItem('ssf_announcements', JSON.stringify(seedAnnouncements));
          localStorage.setItem('ssf_academic_scores', JSON.stringify(seedAcademicScores));
          localStorage.setItem('ssf_milestones', JSON.stringify(seedMilestones));
          localStorage.setItem('ssf_meals', JSON.stringify(generateMealRecords()));
          localStorage.setItem('ssf_data_version', DATA_VERSION);
        }

        // Add the required grade levels to existing local data without resetting
        // teachers, students, attendance, or any other saved records.
        const storedClasses: Class[] = JSON.parse(localStorage.getItem('ssf_classes') || '[]');
        const mergedClasses = [...storedClasses];
        seedClasses.forEach(requiredClass => {
          const alreadyExists = mergedClasses.some(
            existing => existing.name.toLowerCase() === requiredClass.name.toLowerCase()
              && existing.section === requiredClass.section
          );
          if (!alreadyExists) mergedClasses.push(requiredClass);
        });
        localStorage.setItem('ssf_classes', JSON.stringify(mergedClasses));

        set({
          users: JSON.parse(localStorage.getItem('ssf_users') || '[]'),
          students: JSON.parse(localStorage.getItem('ssf_students') || '[]'),
          teachers: JSON.parse(localStorage.getItem('ssf_teachers') || '[]'),
          classes: mergedClasses,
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
        const announcements = state.announcements.map(a =>
          a.id === id && !a.readBy.includes(userId) ? { ...a, readBy: [...a.readBy, userId] } : a
        );
        localStorage.setItem('ssf_announcements', JSON.stringify(announcements));
        return { announcements };
      }),
      markAnnouncementAudioPlayed: (id, userId) => set(state => {
        const announcements = state.announcements.map(a => {
          const playedBy = (a as Announcement & { audioPlayedBy?: string[] }).audioPlayedBy || [];

          if (a.id !== id || playedBy.includes(userId)) {
            return a;
          }

          return {
            ...a,
            audioPlayedBy: [...playedBy, userId],
          };
        });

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
