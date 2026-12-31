import React, { useState, useMemo } from 'react';
import { useDataStore, useAuthStore, useToastStore } from '../../store';
import { Card, Button, Badge, StatCard, EmptyState, SearchInput } from '../../components/ui';
import { Users, ClipboardCheck, BookOpen, Megaphone, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// TEACHER DASHBOARD
export const TeacherDashboard: React.FC = () => {
  const { students, teachers, classes, attendance, announcements } = useDataStore();
  const { user } = useAuthStore();
  const teacher = teachers.find(t => t.userId === user?.id);
  const myClasses = classes.filter(c => teacher?.assignedClassIds.includes(c.id));
  const myStudents = students.filter(s => myClasses.some(c => c.id === s.classId));
  const today = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
  const todayAtt = attendance.filter(a => a.date === today && myClasses.some(c => c.id === a.classId));
  const present = todayAtt.filter(a => a.status === 'present' || a.status === 'late').length;
  const rate = todayAtt.length > 0 ? Math.round((present / todayAtt.length) * 100) : 0;
  const recentAnnouncements = announcements.filter(a => a.isPublished).slice(-3).reverse();

  const classData = myClasses.map(c => ({
    name: c.name,
    students: students.filter(s => s.classId === c.id).length,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Students" value={myStudents.length} icon={<Users size={22} />} color="indigo" />
        <StatCard title="My Classes" value={myClasses.length} icon={<BookOpen size={22} />} color="blue" />
        <StatCard title="Today's Attendance" value={`${rate}%`} icon={<ClipboardCheck size={22} />} color="green" />
        <StatCard title="Announcements" value={announcements.filter(a => a.isPublished).length} icon={<Megaphone size={22} />} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Class Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={classData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="students" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Recent Announcements</h3>
          <div className="space-y-3">
            {recentAnnouncements.map(a => (
              <div key={a.id} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-900">{a.title}</p>
                <p className="text-xs text-gray-500 mt-1">{new Date(a.publishedAt).toLocaleDateString()}</p>
              </div>
            ))}
            {recentAnnouncements.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No announcements yet</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};

// TEACHER ATTENDANCE - One-tap marking
export const TeacherAttendance: React.FC = () => {
  const { students, classes, teachers, attendance, markAttendance } = useDataStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const teacher = teachers.find(t => t.userId === user?.id);
  const myClasses = classes.filter(c => teacher?.assignedClassIds.includes(c.id));
  
  const [selectedClass, setSelectedClass] = useState(myClasses[0]?.id || '');
  const [date, setDate] = useState(() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); });
  const [statuses, setStatuses] = useState<Record<string, 'present' | 'absent' | 'late' | 'excused'>>({});
  const [saved, setSaved] = useState(false);

  const classStudents = useMemo(() => students.filter(s => s.classId === selectedClass), [students, selectedClass]);

  // Load existing attendance
  React.useEffect(() => {
    const existing = attendance.filter(a => a.date === date && a.classId === selectedClass);
    const statusMap: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {};
    existing.forEach(a => { statusMap[a.studentId] = a.status; });
    if (Object.keys(statusMap).length > 0) {
      setStatuses(statusMap);
      setSaved(true);
    } else {
      // Default all to present
      const defaults: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {};
      classStudents.forEach(s => { defaults[s.id] = 'present'; });
      setStatuses(defaults);
      setSaved(false);
    }
  }, [selectedClass, date, classStudents, attendance]);

  const markAll = (status: 'present' | 'absent') => {
    const newStatuses: Record<string, 'present' | 'absent' | 'late' | 'excused'> = {};
    classStudents.forEach(s => { newStatuses[s.id] = status; });
    setStatuses(newStatuses);
    setSaved(false);
  };

  const toggleStatus = (studentId: string) => {
    const current = statuses[studentId] || 'present';
    const next = current === 'present' ? 'absent' : 'present';
    setStatuses({ ...statuses, [studentId]: next });
    setSaved(false);
  };

  const saveAttendance = () => {
    const records = classStudents.map(s => ({
      studentId: s.id,
      classId: selectedClass,
      date,
      status: statuses[s.id] || 'present',
      markedBy: user?.id || '',
      notes: '',
    }));
    markAttendance(records);
    setSaved(true);
    addToast('Attendance saved successfully!', 'success');
  };

  const presentCount = Object.values(statuses).filter(s => s === 'present' || s === 'late').length;
  const absentCount = Object.values(statuses).filter(s => s === 'absent').length;
  const lateCount = Object.values(statuses).filter(s => s === 'late').length;
  const rate = classStudents.length > 0 ? Math.round((presentCount / classStudents.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h1 className="text-xl font-bold text-gray-900">Mark Attendance</h1><p className="text-sm text-gray-500">Quick one-tap attendance marking</p></div>
      </div>

      {/* Controls */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Class</label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
              {myClasses.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
            </select>
          </div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div className="flex gap-2 ml-auto">
            <Button variant="secondary" onClick={() => markAll('present')} disabled={classStudents.length === 0}><CheckCircle size={16} /> All Present</Button>
            <Button variant="secondary" onClick={() => markAll('absent')} disabled={classStudents.length === 0}><XCircle size={16} /> All Absent</Button>
          </div>
        </div>
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Total</p><p className="text-xl font-bold">{classStudents.length}</p></Card>
        <Card className="p-3 text-center border-green-200"><p className="text-xs text-green-600">Present</p><p className="text-xl font-bold text-green-600">{presentCount}</p></Card>
        <Card className="p-3 text-center border-red-200"><p className="text-xs text-red-600">Absent</p><p className="text-xl font-bold text-red-600">{absentCount}</p></Card>
        <Card className="p-3 text-center border-yellow-200"><p className="text-xs text-yellow-600">Late</p><p className="text-xl font-bold text-yellow-600">{lateCount}</p></Card>
        <Card className="p-3 text-center border-indigo-200"><p className="text-xs text-indigo-600">Rate</p><p className="text-xl font-bold text-indigo-600">{rate}%</p></Card>
      </div>

      {/* Student List */}
      <Card className="overflow-hidden">
        <div className="divide-y divide-gray-50">
          {classStudents.map((student, idx) => {
            const status = statuses[student.id] || 'present';
            return (
              <div key={student.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-6">{idx + 1}</span>
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-xs">{student.name.charAt(0)}</div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.studentId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setStatuses({...statuses, [student.id]: 'present'}); setSaved(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === 'present' ? 'bg-green-100 text-green-700 ring-2 ring-green-300' : 'bg-gray-100 text-gray-500 hover:bg-green-50'}`}>P</button>
                  <button onClick={() => { setStatuses({...statuses, [student.id]: 'absent'}); setSaved(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === 'absent' ? 'bg-red-100 text-red-700 ring-2 ring-red-300' : 'bg-gray-100 text-gray-500 hover:bg-red-50'}`}>A</button>
                  <button onClick={() => { setStatuses({...statuses, [student.id]: 'late'}); setSaved(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === 'late' ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-300' : 'bg-gray-100 text-gray-500 hover:bg-yellow-50'}`}>L</button>
                  <button onClick={() => { setStatuses({...statuses, [student.id]: 'excused'}); setSaved(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === 'excused' ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-300' : 'bg-gray-100 text-gray-500 hover:bg-blue-50'}`}>E</button>
                </div>
              </div>
            );
          })}
        </div>
        {classStudents.length === 0 && <EmptyState icon={<Users size={24} />} title="No students" description="No students in this class" />}
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={saveAttendance} disabled={saved || classStudents.length === 0} className={saved ? 'bg-green-600' : ''}>
          {saved ? <><CheckCircle size={16} /> Saved</> : 'Save Attendance'}
        </Button>
      </div>
    </div>
  );
};

// TEACHER STUDENTS
export const TeacherStudents: React.FC = () => {
  const { students, classes, teachers, attendance } = useDataStore();
  const { user } = useAuthStore();
  const teacher = teachers.find(t => t.userId === user?.id);
  const myClasses = classes.filter(c => teacher?.assignedClassIds.includes(c.id));
  const myStudents = students.filter(s => myClasses.some(c => c.id === s.classId));
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');

  const filtered = myStudents.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.studentId.includes(search);
    const matchClass = classFilter === 'all' || s.classId === classFilter;
    return matchSearch && matchClass;
  });

  const getAttendanceRate = (studentId: string) => {
    const records = attendance.filter(a => a.studentId === studentId);
    const present = records.filter(a => a.status === 'present' || a.status === 'late').length;
    return records.length > 0 ? Math.round((present / records.length) * 100) : 0;
  };

  return (
    <div className="space-y-4">
      <div><h1 className="text-xl font-bold text-gray-900">My Students</h1><p className="text-sm text-gray-500">{filtered.length} students</p></div>
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><SearchInput value={search} onChange={setSearch} placeholder="Search students..." /></div>
          <select value={classFilter} onChange={e => setClassFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            <option value="all">All Classes</option>
            {myClasses.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
          </select>
        </div>
      </Card>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-gray-50 border-b"><tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">ID</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Guardian</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Attendance</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(s => (
              <tr key={s.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold">{s.name.charAt(0)}</div><span className="font-medium">{s.name}</span></div></td>
                <td className="px-4 py-3 text-xs text-gray-500 font-mono hidden sm:table-cell">{s.studentId}</td>
                <td className="px-4 py-3 text-gray-600">{classes.find(c => c.id === s.classId)?.name}</td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{s.guardianName}</td>
                <td className="px-4 py-3"><Badge variant={getAttendanceRate(s.id) >= 75 ? 'success' : 'danger'}>{getAttendanceRate(s.id)}%</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {filtered.length === 0 && <EmptyState icon={<Users size={24} />} title={myStudents.length === 0 ? "No students assigned" : "No students match your search"} description={myStudents.length === 0 ? "Students assigned to your classes will appear here." : "Try another name, student ID or class filter."} />}
      </Card>
    </div>
  );
};

// TEACHER ACADEMIC
export const TeacherAcademic: React.FC = () => {
  const { students, classes, teachers, academicScores, addAcademicScore } = useDataStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const teacher = teachers.find(t => t.userId === user?.id);
  const myClasses = classes.filter(c => teacher?.assignedClassIds.includes(c.id));
  const myStudents = students.filter(s => myClasses.some(c => c.id === s.classId));
  
  const [selectedStudent, setSelectedStudent] = useState('');
  const [form, setForm] = useState({ subject: 'Mathematics', examName: 'Unit Test 1', marksObtained: 0, maximumMarks: 100, examDate: new Date().toISOString().split('T')[0] });

  const studentScores = selectedStudent ? academicScores.filter(s => s.studentId === selectedStudent) : [];

  const handleAdd = () => {
    if (!selectedStudent) { addToast('Select a student', 'error'); return; }
    if (!form.examName.trim()) { addToast('Enter an exam name', 'error'); return; }
    if (!Number.isFinite(form.maximumMarks) || form.maximumMarks <= 0) { addToast('Maximum marks must be greater than zero', 'error'); return; }
    if (!Number.isFinite(form.marksObtained) || form.marksObtained < 0 || form.marksObtained > form.maximumMarks) { addToast('Obtained marks must be between zero and maximum marks', 'error'); return; }
    addAcademicScore({ ...form, studentId: selectedStudent, enteredBy: user?.id || '' });
    addToast('Score added', 'success');
  };

  return (
    <div className="space-y-4">
      <div><h1 className="text-xl font-bold text-gray-900">Academic Records</h1><p className="text-sm text-gray-500">Manage student academic scores</p></div>
      
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Add Score</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            <option value="">Select Student</option>
            {myStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
            {['Mathematics', 'Science', 'English', 'Hindi', 'Social Science'].map(s => <option key={s}>{s}</option>)}
          </select>
          <input value={form.examName} onChange={e => setForm({...form, examName: e.target.value})} placeholder="Exam name" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={form.marksObtained || ''} onChange={e => setForm({...form, marksObtained: Number(e.target.value)})} placeholder="Marks obtained" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <input type="number" value={form.maximumMarks} onChange={e => setForm({...form, maximumMarks: Number(e.target.value)})} placeholder="Max marks" className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <Button onClick={handleAdd} disabled={myStudents.length === 0}>Add Score</Button>
        </div>
      </Card>

      {selectedStudent && (
        <Card className="overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50"><h3 className="text-sm font-semibold">Scores for {myStudents.find(s => s.id === selectedStudent)?.name}</h3></div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50/50"><tr><th className="text-left px-4 py-2 font-medium text-gray-600">Subject</th><th className="text-left px-4 py-2 font-medium text-gray-600">Exam</th><th className="text-left px-4 py-2 font-medium text-gray-600">Marks</th><th className="text-left px-4 py-2 font-medium text-gray-600">Percentage</th></tr></thead>
            <tbody className="divide-y divide-gray-50">
              {studentScores.map(s => (
                <tr key={s.id}><td className="px-4 py-2">{s.subject}</td><td className="px-4 py-2">{s.examName}</td><td className="px-4 py-2">{s.marksObtained}/{s.maximumMarks}</td><td className="px-4 py-2"><Badge variant={Math.round(s.marksObtained/s.maximumMarks*100) >= 60 ? 'success' : 'danger'}>{Math.round(s.marksObtained/s.maximumMarks*100)}%</Badge></td></tr>
              ))}
            </tbody>
          </table>
          {studentScores.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No scores yet</p>}
        </Card>
      )}
    </div>
  );
};
