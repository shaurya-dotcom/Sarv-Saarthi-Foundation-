import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDataStore } from '../../store';
import { StatCard, Card, Badge } from '../../components/ui';
import { Users, ClipboardCheck, School, Plus, Megaphone, UserPlus, Download, TrendingUp, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export const AdminDashboard: React.FC = () => {
  const { students, teachers, classes, attendance, announcements } = useDataStore();
  const navigate = useNavigate();

  const today = (() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
  const activeStudents = students.filter(s => s.status === 'active').length;
  const todayAttendance = attendance.filter(a => a.date === today);
  const presentToday = todayAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
  const attendanceRate = todayAttendance.length > 0 ? Math.round((presentToday / todayAttendance.length) * 100) : 0;
  const activeClasses = classes.filter(c => c.isActive).length;

  // Attendance trend (last 7 days)
  const attendanceTrend = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const localDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
      const dateStr = localDate.toISOString().split('T')[0];
      const dayRecords = attendance.filter(a => a.date === dateStr);
      const present = dayRecords.filter(a => a.status === 'present' || a.status === 'late').length;
      const rate = dayRecords.length > 0 ? Math.round((present / dayRecords.length) * 100) : 0;
      days.push({ day: d.toLocaleDateString('en', { weekday: 'short' }), rate, total: dayRecords.length });
    }
    return days;
  }, [attendance]);

  // Class-wise attendance
  const classAttendance = useMemo(() => {
    return classes.map(cls => {
      const classStudents = students.filter(s => s.classId === cls.id);
      const classAtt = attendance.filter(a => a.classId === cls.id && a.date === today);
      const present = classAtt.filter(a => a.status === 'present' || a.status === 'late').length;
      const rate = classAtt.length > 0 ? Math.round((present / classAtt.length) * 100) : 0;
      return { name: cls.name, students: classStudents.length, attendance: rate };
    });
  }, [classes, students, attendance, today]);

  // Student distribution by class
  const studentDistribution = useMemo(() => {
    return classes.map(cls => ({
      name: cls.name,
      value: students.filter(s => s.classId === cls.id).length,
    }));
  }, [classes, students]);

  // Students needing attention (low attendance)
  const studentsNeedingAttention = useMemo(() => {
    return students.map(student => {
      const studentAtt = attendance.filter(a => a.studentId === student.id);
      const present = studentAtt.filter(a => a.status === 'present' || a.status === 'late').length;
      const rate = studentAtt.length > 0 ? Math.round((present / studentAtt.length) * 100) : 100;
      return { ...student, attendanceRate: rate };
    }).filter(s => s.attendanceRate < 80).sort((a, b) => a.attendanceRate - b.attendanceRate).slice(0, 5);
  }, [students, attendance]);

  const recentAnnouncements = announcements.filter(a => a.isPublished).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()).slice(0, 5);

  const categoryColors: Record<string, string> = { homework: 'info', holiday: 'success', exam: 'warning', event: 'default', general: 'default', emergency: 'danger', parent_meeting: 'info' };

  return (
    <div className="space-y-6">
      {/* KPI Cards (Updated to 3 columns to match remaining cards nicely) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Enrolled Scholars" value={activeStudents} icon={<Users size={22} />} color="indigo" trend="+5 this month" />
        <StatCard title="Attendance Rate" value={`${attendanceRate}%`} icon={<ClipboardCheck size={22} />} color="green" />
        <StatCard title="Active Classes" value={activeClasses} icon={<School size={22} />} color="blue" />
      </div>

      {/* Quick Actions */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Add Student', icon: <UserPlus size={18} />, path: '/admin/students' },
            { label: 'Mark Attendance', icon: <ClipboardCheck size={18} />, path: '/admin/attendance' },
            { label: 'Announcement', icon: <Megaphone size={18} />, path: '/admin/announcements' },
            { label: 'Add Teacher', icon: <Plus size={18} />, path: '/admin/teachers' },
            { label: 'Create Class', icon: <School size={18} />, path: '/admin/classes' },
            { label: 'Export Report', icon: <Download size={18} />, path: '/admin/reports' },
          ].map(action => (
            <button key={action.label} onClick={() => navigate(action.path)} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 hover:text-indigo-700 transition-colors text-gray-600">
              {action.icon}
              <span className="text-xs font-medium text-center">{action.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trend */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900">Attendance Trend (7 Days)</h3>
            <TrendingUp size={16} className="text-green-500" />
          </div>
          {attendanceTrend.some(day => day.total > 0) ? <ResponsiveContainer width="100%" height={200}>
            <LineChart data={attendanceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="rate" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer> : <p className="py-16 text-center text-sm text-gray-500">Attendance data will appear after records are marked.</p>}
        </Card>

        {/* Class-wise Attendance */>
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Class-wise Attendance Today</h3>
          {classAttendance.length > 0 ? <ResponsiveContainer width="100%" height={200}>
            <BarChart data={classAttendance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="attendance" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer> : <p className="py-16 text-center text-sm text-gray-500">Create classes to see class-wise attendance.</p>}
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Distribution */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Student Distribution</h3>
          {studentDistribution.length > 0 && studentDistribution.some(item => item.value > 0) ? <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={studentDistribution} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {studentDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer> : <p className="py-12 text-center text-sm text-gray-500">Student distribution will appear when students are enrolled.</p>}
        </Card>

        {/* Students Needing Attention */>
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={16} className="text-yellow-500" />
            <h3 className="text-sm font-semibold text-gray-900">Students Needing Attention</h3>
          </div>
          {studentsNeedingAttention.length > 0 ? (
            <div className="space-y-3">
              {studentsNeedingAttention.map(s => (
                <div key={s.id} className="flex items-center justify-between p-2 rounded-lg bg-red-50/50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{s.name}</p>
                    <p className="text-xs text-gray-500">{s.studentId}</p>
                  </div>
                  <Badge variant="danger">{s.attendanceRate}%</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">All students have good attendance!</p>
          )}
        </Card>

        {/* Recent Announcements */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Recent Announcements</h3>
          {recentAnnouncements.length > 0 ? <div className="space-y-3">
            {recentAnnouncements.map(ann => (
              <div key={ann.id} className="p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer" onClick={() => navigate('/admin/announcements')}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">{ann.title}</p>
                  <Badge variant={categoryColors[ann.category] as any}>{ann.category}</Badge>
                </div>
                <p className="text-xs text-gray-500 mt-1">{new Date(ann.publishedAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div> : <p className="py-6 text-center text-sm text-gray-500">No published announcements yet.</p>}
        </Card>
      </div>
    </div>
  );
};