import React, { useMemo } from 'react';
import { useDataStore, useAuthStore } from '../../store';
import { Card, Badge, StatCard, AudioPlayer, ReadAloudButton, EmptyState } from '../../components/ui';
import { Users, ClipboardCheck, BookOpen, Award, Megaphone, UserCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import type { Announcement, User, Teacher, Class } from '../../types';

const isAnnouncementVisibleToStudent = (ann: Announcement, studentClassId?: string): boolean => {
  if (!ann.isPublished) return false;
  if (ann.targetType === 'all' || ann.targetType === 'parent') return true;
  if (ann.targetType === 'class' && studentClassId) {
    return (ann.targetClassIds || []).includes(studentClassId);
  }
  return false;
};

const getPortalAuthorLabel = (ann: Announcement, users: User[], teachers: Teacher[], classes: Class[]): string => {
  const creator = users.find(u => u.id === ann.createdBy);
  const teacher = teachers.find(t => t.userId === ann.createdBy || t.id === ann.createdBy);

  if (creator?.role === 'ADMIN' || creator?.role === 'SUPER_ADMIN') return 'By Admin';

  if (teacher || creator?.role === 'TEACHER') {
    const name = teacher?.name || creator?.name || 'Faculty';
    const classIds =
      ann.targetType === 'class' && ann.targetClassIds?.length
        ? ann.targetClassIds
        : teacher?.assignedClassIds || [];
    const labels = classIds
      .map(cid => classes.find(c => c.id === cid))
      .filter(Boolean)
      .map(c => `${c!.name} ${c!.section}`.trim());

    return labels.length > 0 ? `By ${name} - ${labels.join(', ')}` : `By ${name}`;
  }

  return 'By Admin';
};

// PORTAL DASHBOARD
export const PortalDashboard: React.FC = () => {
  const { students, attendance, announcements, academicScores, milestones, classes, teachers, users } = useDataStore();
  const { user } = useAuthStore();

  const student = useMemo(
    () => students.find(s => s.guardianPhone && user?.phone && s.guardianPhone === user.phone) || students[0],
    [students, user]
  );
  const studentClass = classes.find(c => c.id === student?.classId);
  const studentAtt = attendance.filter(a => a.studentId === student?.id);
  const present = studentAtt.filter(a => a.status === 'present' || a.status === 'late').length;
  const attRate = studentAtt.length > 0 ? Math.round((present / studentAtt.length) * 100) : 0;
  const studentScores = academicScores.filter(s => s.studentId === student?.id);
  const avgScore =
    studentScores.length > 0
      ? Math.round(studentScores.reduce((sum, s) => sum + (s.marksObtained / s.maximumMarks) * 100, 0) / studentScores.length)
      : 0;
  const recentAnnouncements = useMemo(
    () =>
      announcements
        .filter(a => isAnnouncementVisibleToStudent(a, student?.classId))
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
        .slice(0, 3),
    [announcements, student?.classId]
  );
  const studentMilestones = milestones.filter(m => m.studentId === student?.id).slice(-3).reverse();

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl">
            {student?.name?.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{student?.name}</h2>
            <p className="text-sm text-gray-500">{studentClass?.name} {student?.section} • {student?.studentId}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Attendance" value={`${attRate}%`} icon={<ClipboardCheck size={22} />} color="green" />
        <StatCard title="Average Score" value={`${avgScore}%`} icon={<BookOpen size={22} />} color="indigo" />
        <StatCard title="Milestones" value={milestones.filter(m => m.studentId === student?.id).length} icon={<Award size={22} />} color="yellow" />
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Megaphone size={16} /> Latest Announcements
        </h3>
        <div className="space-y-3">
          {recentAnnouncements.map(a => (
            <div key={a.id} className="p-3 bg-gray-50 rounded-lg">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <Badge variant={a.category === 'emergency' ? 'danger' : 'info'}>{a.category}</Badge>
                <Badge variant="default">{getPortalAuthorLabel(a, users, teachers, classes)}</Badge>
                <span className="text-xs text-gray-400">{new Date(a.publishedAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm font-medium text-gray-900">{a.title}</p>
              {a.message && <p className="text-xs text-gray-600 mt-1">{a.message}</p>}
              {(a.title || a.message) && (
                <div className="mt-2">
                  <ReadAloudButton text={`${a.title}. ${a.message}`} />
                </div>
              )}
              {a.audioUrl && (
                <div className="mt-2">
                  <AudioPlayer src={a.audioUrl} duration={a.audioDuration} />
                </div>
              )}
            </div>
          ))}
          {recentAnnouncements.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">No announcements for your class yet</p>
          )}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Award size={16} /> Recent Milestones
        </h3>
        <div className="space-y-3">
          {studentMilestones.map(m => (
            <div key={m.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                <Award size={14} className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{m.title}</p>
                <p className="text-xs text-gray-500">{m.date}</p>
              </div>
            </div>
          ))}
          {studentMilestones.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">No milestones yet</p>
          )}
        </div>
      </Card>
    </div>
  );
};

// PORTAL ANNOUNCEMENTS
export const PortalAnnouncements: React.FC = () => {
  const { announcements, markAnnouncementRead, students, users, teachers, classes } = useDataStore();
  const { user } = useAuthStore();

  const student = useMemo(
    () => students.find(s => s.guardianPhone && user?.phone && s.guardianPhone === user.phone) || students[0],
    [students, user]
  );

  const published = useMemo(
    () =>
      announcements
        .filter(a => isAnnouncementVisibleToStudent(a, student?.classId))
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()),
    [announcements, student?.classId]
  );

  const handleRead = (id: string) => {
    if (user && !announcements.find(a => a.id === id)?.readBy.includes(user.id)) {
      markAnnouncementRead(id, user.id);
    }
  };

  const categoryColors: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
    homework: 'info',
    holiday: 'success',
    exam: 'warning',
    event: 'default',
    general: 'default',
    emergency: 'danger',
    parent_meeting: 'info',
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Announcements</h1>
        <p className="text-sm text-gray-500">{published.length} announcements</p>
      </div>
      <div className="space-y-3">
        {published.map(ann => {
          const isRead = user ? ann.readBy.includes(user.id) : false;
          return (
            <Card
              key={ann.id}
              className={`p-5 ${!isRead ? 'border-l-4 border-l-indigo-500' : ''}`}
              onClick={() => handleRead(ann.id)}
            >
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant={categoryColors[ann.category]}>{ann.category.replace('_', ' ')}</Badge>
                <Badge variant="default">{getPortalAuthorLabel(ann, users, teachers, classes)}</Badge>
                {!isRead && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
                <span className="text-xs text-gray-400 ml-auto">{new Date(ann.publishedAt).toLocaleDateString()}</span>
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-1">{ann.title}</h3>
              {ann.message && <p className="text-sm text-gray-600">{ann.message}</p>}
              {(ann.title || ann.message) && (
                <div className="mt-2" onClick={() => handleRead(ann.id)}>
                  <ReadAloudButton text={`${ann.title}. ${ann.message}`} />
                </div>
              )}
              {ann.audioUrl && (
                <div className="mt-3" onClick={() => handleRead(ann.id)}>
                  <AudioPlayer src={ann.audioUrl} duration={ann.audioDuration} />
                </div>
              )}
            </Card>
          );
        })}
        {published.length === 0 && (
          <EmptyState icon={<Megaphone size={24} />} title="No announcements" description="Check back later for updates" />
        )}
      </div>
    </div>
  );
};

// PORTAL ATTENDANCE
export const PortalAttendance: React.FC = () => {
  const { students, attendance } = useDataStore();
  const student = students[0];
  const studentAtt = attendance
    .filter(a => a.studentId === student?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const monthlyData = useMemo(() => {
    const months: Record<string, { present: number; total: number }> = {};
    studentAtt.forEach(a => {
      const month = a.date.substring(0, 7);
      if (!months[month]) months[month] = { present: 0, total: 0 };
      months[month].total++;
      if (a.status === 'present' || a.status === 'late') months[month].present++;
    });
    return Object.entries(months).map(([month, data]) => ({
      month: new Date(month + '-01').toLocaleDateString('en', { month: 'short' }),
      rate: Math.round((data.present / data.total) * 100),
    }));
  }, [studentAtt]);

  const statusColors: Record<string, 'success' | 'danger' | 'warning' | 'info'> = {
    present: 'success',
    absent: 'danger',
    late: 'warning',
    excused: 'info',
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Attendance</h1>
        <p className="text-sm text-gray-500">{student?.name}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Total Days</p><p className="text-xl font-bold">{studentAtt.length}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-green-600">Present</p><p className="text-xl font-bold text-green-600">{studentAtt.filter(a => a.status === 'present').length}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-red-600">Absent</p><p className="text-xl font-bold text-red-600">{studentAtt.filter(a => a.status === 'absent').length}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-indigo-600">Rate</p><p className="text-xl font-bold text-indigo-600">{studentAtt.length > 0 ? Math.round((studentAtt.filter(a => a.status === 'present' || a.status === 'late').length / studentAtt.length) * 100) : 0}%</p></Card>
      </div>
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Monthly Attendance Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="rate" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b bg-gray-50"><h3 className="text-sm font-semibold">Recent Records</h3></div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="text-left px-4 py-2 font-medium text-gray-600">Date</th>
              <th className="text-left px-4 py-2 font-medium text-gray-600">Day</th>
              <th className="text-left px-4 py-2 font-medium text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {studentAtt.slice(0, 15).map(a => (
              <tr key={a.id}>
                <td className="px-4 py-2">{a.date}</td>
                <td className="px-4 py-2 text-gray-500">{new Date(a.date).toLocaleDateString('en', { weekday: 'short' })}</td>
                <td className="px-4 py-2"><Badge variant={statusColors[a.status]}>{a.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// PORTAL ACADEMIC
export const PortalAcademic: React.FC = () => {
  const { students, academicScores } = useDataStore();
  const student = students[0];
  const scores = academicScores.filter(s => s.studentId === student?.id);

  const subjectAvg = useMemo(() => {
    const subjects: Record<string, number[]> = {};
    scores.forEach(s => {
      if (!subjects[s.subject]) subjects[s.subject] = [];
      subjects[s.subject].push(Math.round((s.marksObtained / s.maximumMarks) * 100));
    });
    return Object.entries(subjects).map(([subject, marks]) => ({
      subject,
      average: Math.round(marks.reduce((a, b) => a + b, 0) / marks.length),
    }));
  }, [scores]);

  const examPerformance = useMemo(() => {
    const exams: Record<string, number[]> = {};
    scores.forEach(s => {
      if (!exams[s.examName]) exams[s.examName] = [];
      exams[s.examName].push(Math.round((s.marksObtained / s.maximumMarks) * 100));
    });
    return Object.entries(exams).map(([exam, marks]) => ({
      exam,
      average: Math.round(marks.reduce((a, b) => a + b, 0) / marks.length),
    }));
  }, [scores]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Academic Performance</h1>
        <p className="text-sm text-gray-500">{student?.name}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Subject-wise Average</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={subjectAvg}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="subject" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="average" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Exam Performance</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={examPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="exam" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="average" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: '#8b5cf6', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b bg-gray-50"><h3 className="text-sm font-semibold">All Scores</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Subject</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Exam</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Marks</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Percentage</th>
                <th className="text-left px-4 py-2 font-medium text-gray-600">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {scores.map(s => {
                const pct = Math.round((s.marksObtained / s.maximumMarks) * 100);
                const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B+' : pct >= 60 ? 'B' : pct >= 50 ? 'C' : 'D';
                return (
                  <tr key={s.id}>
                    <td className="px-4 py-2 font-medium">{s.subject}</td>
                    <td className="px-4 py-2">{s.examName}</td>
                    <td className="px-4 py-2">{s.marksObtained}/{s.maximumMarks}</td>
                    <td className="px-4 py-2">{pct}%</td>
                    <td className="px-4 py-2"><Badge variant={pct >= 70 ? 'success' : pct >= 50 ? 'warning' : 'danger'}>{grade}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// STUDENT 360
export const Student360: React.FC = () => {
  const { students, classes, attendance, academicScores, milestones } = useDataStore();
  const student = students[0];
  const studentClass = classes.find(c => c.id === student?.classId);
  const studentAtt = attendance.filter(a => a.studentId === student?.id);
  const present = studentAtt.filter(a => a.status === 'present' || a.status === 'late').length;
  const attRate = studentAtt.length > 0 ? Math.round((present / studentAtt.length) * 100) : 0;
  const scores = academicScores.filter(s => s.studentId === student?.id);
  const studentMilestones = milestones
    .filter(m => m.studentId === student?.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const avgScore =
    scores.length > 0
      ? Math.round(scores.reduce((sum, s) => sum + (s.marksObtained / s.maximumMarks) * 100, 0) / scores.length)
      : 0;

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg">
            {student?.name?.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900">{student?.name}</h2>
            <p className="text-sm text-gray-500">{student?.studentId} • {studentClass?.name} {student?.section}</p>
            <div className="flex flex-wrap gap-4 mt-3">
              <div><p className="text-xs text-gray-400">Attendance</p><p className="text-lg font-bold text-green-600">{attRate}%</p></div>
              <div><p className="text-xs text-gray-400">Avg Score</p><p className="text-lg font-bold text-indigo-600">{avgScore}%</p></div>
              <div><p className="text-xs text-gray-400">Milestones</p><p className="text-lg font-bold text-purple-600">{studentMilestones.length}</p></div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <UserCircle size={16} /> Basic Information
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Full Name</span><span className="font-medium">{student?.name}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Student ID</span><span className="font-medium">{student?.studentId}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Date of Birth</span><span className="font-medium">{student?.dateOfBirth}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Gender</span><span className="font-medium">{student?.gender}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Class</span><span className="font-medium">{studentClass?.name} {student?.section}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Enrollment</span><span className="font-medium">{student?.enrollmentDate}</span></div>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Users size={16} /> Guardian Information
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Guardian Name</span><span className="font-medium">{student?.guardianName}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Phone</span><span className="font-medium">{student?.guardianPhone}</span></div>
            <div className="flex justify-between py-1.5 border-b border-gray-50"><span className="text-gray-500">Address</span><span className="font-medium">{student?.address}</span></div>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Award size={16} /> Milestone Timeline
        </h3>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
          <div className="space-y-4">
            {studentMilestones.map(m => (
              <div key={m.id} className="relative flex items-start gap-4 pl-8">
                <div className="absolute left-2.5 w-3 h-3 rounded-full bg-indigo-500 border-2 border-white shadow" />
                <div className="flex-1 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Badge>{m.type}</Badge>
                    <span className="text-xs text-gray-400">{m.date}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 mt-1">{m.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {studentMilestones.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No milestones recorded yet</p>
        )}
      </Card>
    </div>
  );
};