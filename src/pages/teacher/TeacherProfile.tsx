import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useDataStore } from '../../store';
import { Card, Button, Badge } from '../../components/ui';
import { ArrowLeft, BookOpen, Phone, Mail, Users, CheckCircle2 } from 'lucide-react';

export const TeacherProfile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { teachers, classes, students } = useDataStore();

  const teacher =
    teachers.find(t => t.userId === user?.id) ||
    teachers[0];

  const assignedClasses = classes.filter(c =>
    teacher?.assignedClassIds.includes(c.id)
  );

  const assignedStudents = students.filter(s =>
    teacher?.assignedClassIds.includes(s.classId)
  );

  if (!teacher) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-gray-600">No teacher profile found.</p>
        <Button onClick={() => navigate('/teacher/dashboard')}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/teacher/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Faculty Profile</h1>
          <p className="text-xs text-gray-500">Sarv Saarthi Foundation verified instructor record</p>
        </div>
      </div>

      <Card className="p-6 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-indigo-500/35 border-4 border-white/20 flex items-center justify-center text-3xl font-bold">
            {teacher.name.charAt(0)}
          </div>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <h2 className="text-2xl font-bold">{teacher.name}</h2>
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-semibold">
                {teacher.employeeId}
              </span>
              <Badge variant="success">Verified Foundation Faculty</Badge>
            </div>
            <p className="text-indigo-200 text-sm flex items-center justify-center sm:justify-start gap-2">
              <BookOpen size={16} />
              Subjects: <span className="text-white font-medium">{teacher.subjects.join(', ')}</span>
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
        <div>
          <p className="text-xs text-gray-500 font-medium">Phone Number</p>
          <p className="font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
            <Phone size={14} className="text-indigo-600" /> {teacher.phone}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">Official Email</p>
          <p className="font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
            <Mail size={14} className="text-indigo-600" /> {user?.email || 'nishant.matai@saarthi.org'}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">Assigned Classes & Students</p>
          <p className="font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
            <Users size={14} className="text-indigo-600" />
            {assignedClasses.map(c => `${c.name} ${c.section}`).join(', ')} ({assignedStudents.length} Students)
          </p>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <span className="font-semibold text-gray-900 flex items-center gap-2">
            <CheckCircle2 size={18} className="text-indigo-600" /> Enrolled Students ({assignedStudents.length})
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
              <tr>
                <th className="px-4 py-3 text-left">Roll / ID</th>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Class</th>
                <th className="px-4 py-3 text-left">Contact No.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assignedStudents.map((st, idx) => (
                <tr key={st.id} className="hover:bg-gray-50/60">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{idx + 1} · {st.studentId}</td>
                  <td className="px-4 py-3 font-semibold text-gray-900">{st.name}</td>
                  <td className="px-4 py-3 text-gray-600">Class 1 {st.section}</td>
                  <td className="px-4 py-3 text-gray-700 font-mono text-xs">{st.guardianPhone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};