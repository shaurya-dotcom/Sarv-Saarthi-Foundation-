import React, { useState } from 'react';
import { useDataStore, useAuthStore, useToastStore } from '../../store';
import { Card, Button, Badge, Modal, ConfirmDialog, SearchInput, EmptyState } from '../../components/ui';
import { Plus, Edit2, Trash2, UserCheck, Users, School, Utensils, BarChart3, Settings as SettingsIcon, Download } from 'lucide-react';

// TEACHERS PAGE
export const AdminTeachers: React.FC = () => {
  const { teachers, classes, addTeacher, updateTeacher, deleteTeacher } = useDataStore();
  const { addToast } = useToastStore();
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', employeeId: '', userId: '', subjects: '', assignedClassIds: [] as string[] });

  const openAdd = () => { setForm({ name: '', phone: '', employeeId: `EMP${String(teachers.length + 1).padStart(3, '0')}`, userId: '', subjects: '', assignedClassIds: [] }); setEditId(null); setShowModal(true); };
  const openEdit = (t: typeof teachers[0]) => { setForm({ name: t.name, phone: t.phone, employeeId: t.employeeId, userId: t.userId, subjects: t.subjects.join(', '), assignedClassIds: t.assignedClassIds }); setEditId(t.id); setShowModal(true); };

  const handleSave = () => {
    if (!form.name) { addToast('Name is required', 'error'); return; }
    const data = { name: form.name, phone: form.phone, employeeId: form.employeeId, userId: form.userId || form.name.toLowerCase().replace(/\s/g, ''), subjects: form.subjects.split(',').map(s => s.trim()).filter(Boolean), assignedClassIds: form.assignedClassIds };
    if (editId) { updateTeacher(editId, data); addToast('Teacher updated', 'success'); }
    else { addTeacher(data); addToast('Teacher added', 'success'); }
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-gray-900">Teachers</h1><p className="text-sm text-gray-500">{teachers.length} teachers</p></div>
        <Button onClick={openAdd}><Plus size={16} /> Add Teacher</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teachers.map(t => (
          <Card key={t.id} className="p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold">{t.name.charAt(0)}</div>
                <div><p className="font-semibold text-gray-900">{t.name}</p><p className="text-xs text-gray-500">{t.employeeId}</p></div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(t)} className="p-1 hover:bg-blue-50 rounded text-blue-600"><Edit2 size={14} /></button>
                <button onClick={() => setShowDelete(t.id)} className="p-1 hover:bg-red-50 rounded text-red-600"><Trash2 size={14} /></button>
              </div>
            </div>
            <div className="mt-3 space-y-1">
              <p className="text-sm text-gray-600">📞 {t.phone}</p>
              <p className="text-sm text-gray-600">📚 {t.subjects.join(', ')}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {t.assignedClassIds.map(cid => { const cls = classes.find(c => c.id === cid); return cls ? <Badge key={cid}>{cls.name}</Badge> : null; })}
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Teacher' : 'Add Teacher'}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label><input value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Subjects (comma separated)</label><input value={form.subjects} onChange={e => setForm({...form, subjects: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Assigned Classes</label>
            <div className="flex flex-wrap gap-2">{classes.map(c => (<label key={c.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"><input type="checkbox" checked={form.assignedClassIds.includes(c.id)} onChange={e => setForm({...form, assignedClassIds: e.target.checked ? [...form.assignedClassIds, c.id] : form.assignedClassIds.filter(id => id !== c.id)})} className="rounded" /><span className="text-sm">{c.name}</span></label>))}</div>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleSave}>{editId ? 'Update' : 'Add'}</Button></div>
      </Modal>
      <ConfirmDialog isOpen={!!showDelete} onClose={() => setShowDelete(null)} onConfirm={() => { if (showDelete) { deleteTeacher(showDelete); addToast('Teacher deleted', 'success'); } }} title="Delete Teacher" message="Are you sure?" />
    </div>
  );
};

// CLASSES PAGE
export const AdminClasses: React.FC = () => {
  const { classes, students, teachers, addClass, updateClass, deleteClass } = useDataStore();
  const { addToast } = useToastStore();
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', section: 'A', academicYear: '2024-25', teacherIds: [] as string[] });

  const openAdd = () => { setForm({ name: '', section: 'A', academicYear: '2024-25', teacherIds: [] }); setEditId(null); setShowModal(true); };
  const openEdit = (c: typeof classes[0]) => { setForm({ name: c.name, section: c.section, academicYear: c.academicYear, teacherIds: c.teacherIds }); setEditId(c.id); setShowModal(true); };

  const handleSave = () => {
    if (!form.name) { addToast('Class name is required', 'error'); return; }
    if (editId) { updateClass(editId, form); addToast('Class updated', 'success'); }
    else { addClass({ ...form, studentIds: [], isActive: true }); addToast('Class created', 'success'); }
    setShowModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-gray-900">Classes</h1><p className="text-sm text-gray-500">{classes.length} classes</p></div>
        <Button onClick={openAdd}><Plus size={16} /> Add Class</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map(c => {
          const studentCount = students.filter(s => s.classId === c.id).length;
          const classTeachers = teachers.filter(t => t.assignedClassIds.includes(c.id));
          return (
            <Card key={c.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center"><School size={20} className="text-indigo-600" /></div>
                  <div><p className="font-semibold text-gray-900">{c.name} {c.section}</p><p className="text-xs text-gray-500">{c.academicYear}</p></div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(c)} className="p-1 hover:bg-blue-50 rounded text-blue-600"><Edit2 size={14} /></button>
                  <button onClick={() => setShowDelete(c.id)} className="p-1 hover:bg-red-50 rounded text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="p-2 bg-gray-50 rounded-lg text-center"><p className="text-lg font-bold text-gray-900">{studentCount}</p><p className="text-xs text-gray-500">Students</p></div>
                <div className="p-2 bg-gray-50 rounded-lg text-center"><p className="text-lg font-bold text-gray-900">{classTeachers.length}</p><p className="text-xs text-gray-500">Teachers</p></div>
              </div>
              <Badge variant={c.isActive ? 'success' : 'warning'}>{c.isActive ? 'Active' : 'Inactive'}</Badge>
            </Card>
          );
        })}
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Class' : 'Add Class'}>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Class Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Section</label><input value={form.section} onChange={e => setForm({...form, section: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label><input value={form.academicYear} onChange={e => setForm({...form, academicYear: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <div className="flex justify-end gap-3 mt-6"><Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button><Button onClick={handleSave}>{editId ? 'Update' : 'Create'}</Button></div>
      </Modal>
      <ConfirmDialog isOpen={!!showDelete} onClose={() => setShowDelete(null)} onConfirm={() => { if (showDelete) { deleteClass(showDelete); addToast('Class deleted', 'success'); } }} title="Delete Class" message="Are you sure?" />
    </div>
  );
};

// MEALS PAGE
export const AdminMeals: React.FC = () => {
  const { meals, classes, addMealRecord, deleteMealRecord } = useDataStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [form, setForm] = useState({ classId: '', mealCount: 0 });

  const todayMeals = meals.filter(m => m.date === date);
  const totalMeals = todayMeals.reduce((sum, m) => sum + m.mealCount, 0);

  const handleAdd = () => {
    if (!form.classId || form.mealCount <= 0) { addToast('Select class and enter count', 'error'); return; }
    addMealRecord({ date, classId: form.classId, mealCount: form.mealCount, recordedBy: user?.id || '' });
    addToast('Meal record added', 'success');
    setForm({ classId: '', mealCount: 0 });
  };

  const exportCSV = () => {
    const headers = 'Date,Class,Meal Count\n';
    const rows = todayMeals.map(m => `${m.date},${classes.find(c => c.id === m.classId)?.name || ''},${m.mealCount}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `meals_${date}.csv`; a.click();
    addToast('Exported successfully', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-gray-900">Meal Management</h1><p className="text-sm text-gray-500">Record and track daily meals</p></div>
        <Button variant="secondary" onClick={exportCSV}><Download size={16} /> Export</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 text-center"><p className="text-xs text-gray-500">Total Meals Today</p><p className="text-3xl font-bold text-indigo-600">{totalMeals}</p></Card>
        <Card className="p-4 text-center"><p className="text-xs text-gray-500">Classes Served</p><p className="text-3xl font-bold text-green-600">{todayMeals.length}</p></Card>
        <Card className="p-4 text-center"><p className="text-xs text-gray-500">Date</p><p className="text-lg font-bold text-gray-900">{date}</p></Card>
      </div>
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Record Meals</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <select value={form.classId} onChange={e => setForm({...form, classId: e.target.value})} className="px-3 py-2 border border-gray-200 rounded-lg text-sm flex-1">
            <option value="">Select Class</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}
          </select>
          <input type="number" value={form.mealCount || ''} onChange={e => setForm({...form, mealCount: Number(e.target.value)})} placeholder="Count" className="px-3 py-2 border border-gray-200 rounded-lg text-sm w-24" />
          <Button onClick={handleAdd}><Plus size={16} /> Add</Button>
        </div>
      </Card>
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr><th className="text-left px-4 py-3 font-medium text-gray-600">Class</th><th className="text-left px-4 py-3 font-medium text-gray-600">Meal Count</th><th className="text-left px-4 py-3 font-medium text-gray-600">Date</th><th className="text-right px-4 py-3 font-medium text-gray-600">Action</th></tr></thead>
          <tbody className="divide-y divide-gray-50">
            {todayMeals.map(m => (
              <tr key={m.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-medium">{classes.find(c => c.id === m.classId)?.name}</td>
                <td className="px-4 py-3"><Badge variant="info">{m.mealCount}</Badge></td>
                <td className="px-4 py-3 text-gray-500">{m.date}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => { deleteMealRecord(m.id); addToast('Deleted', 'success'); }} className="p-1 hover:bg-red-50 rounded text-red-600"><Trash2 size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {todayMeals.length === 0 && <EmptyState icon={<Utensils size={24} />} title="No meal records" description="Add meal records for today" />}
      </Card>
    </div>
  );
};

// REPORTS PAGE
export const AdminReports: React.FC = () => {
  const { students, attendance, classes } = useDataStore();
  const { addToast } = useToastStore();

  const exportFullAttendance = () => {
    const headers = 'Student ID,Name,Class,Date,Status\n';
    const rows = attendance.slice(0, 500).map(a => {
      const s = students.find(st => st.id === a.studentId);
      const c = classes.find(cl => cl.id === a.classId);
      return `${s?.studentId},${s?.name},${c?.name},${a.date},${a.status}`;
    }).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'full_attendance_report.csv'; a.click();
    addToast('Report exported', 'success');
  };

  const exportStudents = () => {
    const headers = 'Student ID,Name,Class,Guardian,Phone,Status\n';
    const rows = students.map(s => { const c = classes.find(cl => cl.id === s.classId); return `${s.studentId},${s.name},${c?.name || ''},${s.guardianName},${s.guardianPhone},${s.status}`; }).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'students_report.csv'; a.click();
    addToast('Report exported', 'success');
  };

  return (
    <div className="space-y-4">
      <div><h1 className="text-xl font-bold text-gray-900">Reports & Exports</h1><p className="text-sm text-gray-500">Generate and download reports</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={exportFullAttendance}>
          <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-3"><BarChart3 size={24} className="text-green-600" /></div>
          <h3 className="font-semibold text-gray-900">Attendance Report</h3>
          <p className="text-sm text-gray-500 mt-1">Export complete attendance data as CSV</p>
          <Button variant="secondary" className="mt-3"><Download size={14} /> Download CSV</Button>
        </Card>
        <Card className="p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={exportStudents}>
          <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-3"><Users size={24} className="text-blue-600" /></div>
          <h3 className="font-semibold text-gray-900">Student Report</h3>
          <p className="text-sm text-gray-500 mt-1">Export all student data as CSV</p>
          <Button variant="secondary" className="mt-3"><Download size={14} /> Download CSV</Button>
        </Card>
        <Card className="p-5">
          <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center mb-3"><SettingsIcon size={24} className="text-purple-600" /></div>
          <h3 className="font-semibold text-gray-900">Summary Report</h3>
          <p className="text-sm text-gray-500 mt-1">Overall statistics summary</p>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Total Students</span><span className="font-medium">{students.length}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Total Attendance Records</span><span className="font-medium">{attendance.length}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Total Classes</span><span className="font-medium">{classes.length}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// SETTINGS PAGE
export const AdminSettings: React.FC = () => {
  const { addToast } = useToastStore();
  return (
    <div className="space-y-4">
      <div><h1 className="text-xl font-bold text-gray-900">Settings</h1><p className="text-sm text-gray-500">Manage system settings</p></div>
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">General Settings</h3>
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Organization Name</label><input defaultValue="Sarv Saarthi Foundation" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Academic Year</label><input defaultValue="2024-25" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label><input defaultValue="info@saarthi.org" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label><input defaultValue="+91 9876543210" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
        </div>
        <Button className="mt-4" onClick={() => addToast('Settings saved', 'success')}>Save Settings</Button>
      </Card>
      <Card className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Data Management</h3>
        <p className="text-sm text-gray-500 mb-3">Reset all data to defaults. This will remove all custom changes.</p>
        <Button variant="danger" onClick={() => { localStorage.clear(); window.location.reload(); }}>Reset All Data</Button>
      </Card>
    </div>
  );
};
