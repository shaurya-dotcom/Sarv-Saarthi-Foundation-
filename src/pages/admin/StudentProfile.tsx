import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDataStore, useToastStore } from '../../store';
import { Card, Button, Badge } from '../../components/ui';
import {
  ArrowLeft, ChevronDown, ChevronUp, BookOpen, User, Phone,
  Mail, MapPin, Award, Plus, Upload, BarChart3, Filter
} from 'lucide-react';

interface EventLog {
  id: string;
  title: string;
  date: string;
  skills: string[];
  description: string;
}

export const StudentProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { students, classes } = useDataStore();
  const { addToast } = useToastStore();

  const student = students.find(s => s.id === id || s.studentId === id) || students[0];
  const currentClass = classes.find(c => c.id === student?.classId);

  // Accordion toggle state
  const [openSections, setOpenSections] = useState({
    personal: true,
    enrollment: true,
    address: true,
    analytics: true,
    events: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Filter state for Academic Performance
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedExamType, setSelectedExamType] = useState('All');

  // Sample Academic Performance Data
  const academicMarks = [
    { id: 1, subject: 'Mathematics', examType: 'Unit Test-1', marks: 19, total: 20, percentage: 95 },
    { id: 2, subject: 'Science', examType: 'Unit Test-1', marks: 18, total: 20, percentage: 90 },
    { id: 3, subject: 'English', examType: 'Mid-Term', marks: 44, total: 50, percentage: 88 },
    { id: 4, subject: 'Mathematics', examType: 'Mid-Term', marks: 48, total: 50, percentage: 96 },
  ];

  // Event Feed state
  const [events, setEvents] = useState<EventLog[]>([
    {
      id: '1',
      title: 'Robotics & Basic Coding Workshop',
      date: '2026-03-15',
      skills: ['Problem Solving', 'Basic Python', 'Teamwork'],
      description: 'Participated actively in the 2-day STEM workshop hosted by volunteers.',
    },
    {
      id: '2',
      title: 'Annual Art & Craft Exhibition',
      date: '2026-01-20',
      skills: ['Creativity', 'Public Speaking'],
      description: 'Presented a hand-made paper sculpture representing environmental conservation.',
    },
  ]);

  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', date: '', skills: '', description: '' });

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date) {
      addToast('Event title and date are required', 'error');
      return;
    }
    const created: EventLog = {
      id: String(Date.now()),
      title: newEvent.title,
      date: newEvent.date,
      skills: newEvent.skills.split(',').map(s => s.trim()).filter(Boolean),
      description: newEvent.description,
    };
    setEvents([created, ...events]);
    setNewEvent({ title: '', date: '', skills: '', description: '' });
    setShowAddEvent(false);
    addToast('Event log added successfully', 'success');
  };

  const filteredMarks = academicMarks.filter(m => {
    const matchSub = selectedSubject === 'All' || m.subject === selectedSubject;
    const matchExam = selectedExamType === 'All' || m.examType === selectedExamType;
    return matchSub && matchExam;
  });

  if (!student) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500">Student not found.</p>
        <Button className="mt-4" onClick={() => navigate('/admin/students')}>
          Back to Students
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Top Bar Navigation */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/admin/students')} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Student Journey Portfolio</h1>
          <p className="text-xs text-gray-500">Comprehensive student profile and academic history</p>
        </div>
      </div>

      {/* HEADER / HERO CARD */}
      <Card className="p-6 bg-gradient-to-r from-indigo-900 via-indigo-800 to-indigo-950 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-indigo-500/35 border-4 border-white/20 flex items-center justify-center text-3xl font-bold text-white shadow-inner">
              {student.name.charAt(0)}
            </div>
            <span className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-2 border-indigo-900 rounded-full flex items-center justify-center text-[10px] font-bold">
              ✓
            </span>
          </div>

          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <h2 className="text-2xl font-bold">{student.name}</h2>
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
                {student.studentId}
              </span>
            </div>
            <p className="text-indigo-200 text-sm flex items-center justify-center sm:justify-start gap-2">
              <BookOpen size={16} /> Enrolled Class: <span className="text-white font-medium">{currentClass ? `${currentClass.name} ${currentClass.section}` : 'Class 6 A'}</span>
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2">
              <div className="bg-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2">
                <span className="text-indigo-300">Status:</span>
                <Badge variant={student.status === 'active' ? 'success' : 'warning'}>
                  {student.status?.toUpperCase() || 'ACTIVE'}
                </Badge>
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2">
                <span className="text-indigo-300">Overall Attendance:</span>
                <span className="font-semibold text-green-400">92%</span>
              </div>
              <div className="bg-white/10 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2">
                <span className="text-indigo-300">Academic Standing:</span>
                <span className="font-semibold text-yellow-300">Excellent</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* SECTION 1: PERSONAL & CONTACT INFO */}
      <Card className="overflow-hidden">
        <button
          onClick={() => toggleSection('personal')}
          className="w-full p-4 bg-gray-50 flex items-center justify-between font-semibold text-gray-900 border-b border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <User size={18} className="text-indigo-600" /> SECTION 1: Personal & Contact Information
          </span>
          {openSections.personal ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {openSections.personal && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-xs text-gray-500 font-medium">Father's Name</p>
              <p className="font-semibold text-gray-800 mt-1">{student.guardianName || 'Rajesh Sharma'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Mother's Name</p>
              <p className="font-semibold text-gray-800 mt-1">Sunita Sharma</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Date of Birth & Age</p>
              <p className="font-semibold text-gray-800 mt-1">{student.dateOfBirth || '12 Aug 2012'} (14 yrs)</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Gender</p>
              <p className="font-semibold text-gray-800 mt-1">{student.gender || 'Male'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Primary Contact Number</p>
              <p className="font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
                <Phone size={14} className="text-indigo-600" /> {student.guardianPhone || '+91 9876543210'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Email (Optional)</p>
              <p className="font-semibold text-gray-800 mt-1 flex items-center gap-1.5">
                <Mail size={14} className="text-indigo-600" /> {`${student.name.toLowerCase().replace(/\s+/g, '')}@saarthi.org`}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* SECTION 2: SCHOOL & ENROLLMENT INFO */}
      <Card className="overflow-hidden">
        <button
          onClick={() => toggleSection('enrollment')}
          className="w-full p-4 bg-gray-50 flex items-center justify-between font-semibold text-gray-900 border-b border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <BookOpen size={18} className="text-indigo-600" /> SECTION 2: School & Enrollment Info
          </span>
          {openSections.enrollment ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {openSections.enrollment && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
            <div>
              <p className="text-xs text-gray-500 font-medium">Student ID / Roll No.</p>
              <p className="font-semibold text-gray-800 mt-1">{student.studentId}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Current Class / Grade</p>
              <p className="font-semibold text-gray-800 mt-1">{currentClass?.name || 'Class 6'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Section</p>
              <p className="font-semibold text-gray-800 mt-1">{currentClass?.section || student.section || 'A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium">Academic Year / Session</p>
              <p className="font-semibold text-gray-800 mt-1">2026-27</p>
            </div>
          </div>
        )}
      </Card>

      {/* SECTION 3: ADDRESS DETAILS */}
      <Card className="overflow-hidden">
        <button
          onClick={() => toggleSection('address')}
          className="w-full p-4 bg-gray-50 flex items-center justify-between font-semibold text-gray-900 border-b border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <MapPin size={18} className="text-indigo-600" /> SECTION 3: Address Details
          </span>
          {openSections.address ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {openSections.address && (
          <div className="p-6 space-y-4 text-sm">
            <div>
              <p className="text-xs text-gray-500 font-medium">Present Address</p>
              <p className="font-semibold text-gray-800 mt-1">{student.address || 'H.No 124, Sector 38, Gurugram, Haryana - 122001'}</p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
              <input type="checkbox" checked readOnly className="rounded text-indigo-600 focus:ring-indigo-500" />
              <span className="text-xs font-medium text-gray-600">Permanent Address: Same as Present Address</span>
            </div>
          </div>
        )}
      </Card>

      {/* SECTION 4: ACADEMIC PERFORMANCE & ANALYTICS */}
      <Card className="overflow-hidden">
        <button
          onClick={() => toggleSection('analytics')}
          className="w-full p-4 bg-gray-50 flex items-center justify-between font-semibold text-gray-900 border-b border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <BarChart3 size={18} className="text-indigo-600" /> SECTION 4: Academic Performance & Analytics
          </span>
          {openSections.analytics ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {openSections.analytics && (
          <div className="p-6 space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                <Filter size={14} /> Filter Bar:
              </span>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-600">Subject:</label>
                <select
                  value={selectedSubject}
                  onChange={e => setSelectedSubject(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Subjects</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-600">Exam Type:</label>
                <select
                  value={selectedExamType}
                  onChange={e => setSelectedExamType(e.target.value)}
                  className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Exams</option>
                  <option value="Unit Test-1">Unit Test-1</option>
                  <option value="Mid-Term">Mid-Term</option>
                </select>
              </div>
            </div>

            {/* Data Table View */}
            <div className="overflow-x-auto rounded-lg border border-gray-100">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-4 py-3 text-left">SR.NO</th>
                    <th className="px-4 py-3 text-left">SUBJECT</th>
                    <th className="px-4 py-3 text-left">EXAM TYPE</th>
                    <th className="px-4 py-3 text-center">MARKS OBTAINED</th>
                    <th className="px-4 py-3 text-center">TOTAL</th>
                    <th className="px-4 py-3 text-right">PERCENTAGE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredMarks.map((m, idx) => (
                    <tr key={m.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-medium text-gray-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{m.subject}</td>
                      <td className="px-4 py-3 text-gray-600">{m.examType}</td>
                      <td className="px-4 py-3 text-center font-bold text-indigo-600">{m.marks}</td>
                      <td className="px-4 py-3 text-center text-gray-500">{m.total}</td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant={m.percentage >= 90 ? 'success' : 'info'}>{m.percentage}%</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dynamic Analytics Visual Bar */}
            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
              <h4 className="text-xs font-semibold text-indigo-900 mb-2">Performance Growth Trend</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">Mathematics Growth Rate</span>
                    <span className="font-bold text-indigo-700">96%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: '96%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700">Science & Technology</span>
                    <span className="font-bold text-green-700">90%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-500 h-full rounded-full" style={{ width: '90%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* SECTION 5: EVENTS, ACTIVITIES & SKILLS */}
      <Card className="overflow-hidden">
        <button
          onClick={() => toggleSection('events')}
          className="w-full p-4 bg-gray-50 flex items-center justify-between font-semibold text-gray-900 border-b border-gray-100 hover:bg-gray-100 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Award size={18} className="text-indigo-600" /> SECTION 5: Events, Activities & Skills Log
          </span>
          {openSections.events ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {openSections.events && (
          <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-gray-800">Chronological Activity Log</h4>
              <Button size="sm" onClick={() => setShowAddEvent(!showAddEvent)}>
                <Plus size={14} /> Add New Event Log
              </Button>
            </div>

            {/* Add Event Form (Faculty/Admin Role) */}
            {showAddEvent && (
              <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100 space-y-3">
                <h5 className="text-xs font-bold text-indigo-900 uppercase">Log New Activity</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Event Title (e.g. Art Camp)"
                    value={newEvent.title}
                    onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                    className="px-3 py-2 text-xs border border-gray-200 rounded-lg w-full bg-white"
                  />
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="px-3 py-2 text-xs border border-gray-200 rounded-lg w-full bg-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Skills Learned (comma separated: Public Speaking, Python)"
                  value={newEvent.skills}
                  onChange={e => setNewEvent({ ...newEvent, skills: e.target.value })}
                  className="px-3 py-2 text-xs border border-gray-200 rounded-lg w-full bg-white"
                />
                <textarea
                  placeholder="Brief summary written by faculty..."
                  value={newEvent.description}
                  onChange={e => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="px-3 py-2 text-xs border border-gray-200 rounded-lg w-full bg-white h-16"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setShowAddEvent(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleAddEvent}>
                    Save Log
                  </Button>
                </div>
              </div>
            )}

            {/* Chronological Activity Feed */}
            <div className="space-y-4">
              {events.map(ev => (
                <div key={ev.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 text-sm">{ev.title}</span>
                      <span className="text-xs text-gray-400">({ev.date})</span>
                    </div>
                    <p className="text-xs text-gray-600">{ev.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ev.skills.map((skill, i) => (
                        <Badge key={i} variant="info">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg border flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-300 transition-colors">
                      <Upload size={16} />
                      <span className="text-[10px] mt-1">Media</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};