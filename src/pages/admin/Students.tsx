import React, { useState, useMemo } from 'react';
import { useDataStore, useToastStore } from '../../store';
import { Card, Button, Badge, Modal, ConfirmDialog, SearchInput, Select, Pagination, EmptyState } from '../../components/ui';
import { Plus, Edit2, Trash2, Download, Users } from 'lucide-react';
import type { Student } from '../../types';
import { useNavigate } from 'react-router-dom';

export const AdminStudents: React.FC = () => {
  const navigate = useNavigate();
  const { students, classes, addStudent, updateStudent, deleteStudent } = useDataStore();
  const { addToast } = useToastStore();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<{ name: string; dateOfBirth: string; gender: string; classId: string; section: string; guardianName: string; guardianPhone: string; address: string; status: 'active' | 'inactive' | 'graduated' }>({ name: '', dateOfBirth: '', gender: 'Male', classId: '', section: 'A', guardianName: '', guardianPhone: '', address: '', status: 'active' });
  const perPage = 10;

  const filtered = useMemo(() => {
    return students.filter(s => {
      const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.studentId.toLowerCase().includes(search.toLowerCase());
      const matchClass = classFilter === 'all' || s.classId === classFilter;
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      return matchSearch && matchClass && matchStatus;
    });
  }, [students, search, classFilter, statusFilter]);

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  React.useEffect(() => { setPage(1); }, [search, classFilter, statusFilter]);
  const totalPages = Math.ceil(filtered.length / perPage);

  const getClass = (id: string) => classes.find(c => c.id === id);

  const openAdd = () => { setForm({ name: '', dateOfBirth: '', gender: 'Male', classId: classes[0]?.id || '', section: 'A', guardianName: '', guardianPhone: '', address: '', status: 'active' }); setEditId(null); setShowModal(true); };
  const openEdit = (s: Student) => { setForm({ name: s.name, dateOfBirth: s.dateOfBirth, gender: s.gender, classId: s.classId, section: s.section, guardianName: s.guardianName, guardianPhone: s.guardianPhone, address: s.address, status: s.status }); setEditId(s.id); setShowModal(true); };

  const handleSave = () => {
    const name = form.name.trim();
    if (!name || !form.classId) {
      addToast('Student name and class are required', 'error');
      return;
    }
    const phone = form.guardianPhone.replace(/[\\s-]/g, '');
    if (phone && !/^[6-9]\\d{9}$/.test(phone)) {
      addToast('Enter a valid 10-digit Indian guardian phone number', 'error');
      return;
    }
    if (editId) {
      updateStudent(editId, { ...form, name, guardianPhone: phone });
      addToast('Student updated successfully', 'success');
    } else {
      let sequence = students.length + 1;
      let studentId = `SSF2026${String(sequence).padStart(4, '0')}`;
      const existingIds = new Set(students.map(student => student.studentId.toLowerCase()));
      while (existingIds.has(studentId.toLowerCase())) {
        sequence += 1;
        studentId = `SSF2026${String(sequence).padStart(4, '0')}`;
      }
      addStudent({ ...form, name, guardianPhone: phone, studentId, profileImage: '', guardianId: '', enrollmentDate: new Date().toISOString().split('T')[0] });
      addToast('Student added successfully', 'success');
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => { deleteStudent(id); addToast('Student deleted', 'success'); };

  const exportCSV = () => {
    const headers = 'Student ID,Name,Class,Section,Guardian,Phone,Status\n';
    const rows = filtered.map(s => `${s.studentId},${s.name},${getClass(s.classId)?.name || ''},${s.section},${s.guardianName},${s.guardianPhone},${s.status}`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'students.csv'; a.click();
    addToast('CSV exported successfully', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500">{filtered.length} students found</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCSV}><Download size={16} /> Export</Button>
          <Button onClick={openAdd}><Plus size={16} /> Add Student</Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1"><SearchInput value={search} onChange={setSearch} placeholder="Search by name or ID..." /></div>
          <Select value={classFilter} onChange={setClassFilter} options={[{ value: 'all', label: 'All Classes' }, ...classes.map(c => ({ value: c.id, label: `${c.name} ${c.section}` }))]} />
          <Select value={statusFilter} onChange={setStatusFilter} options={[{ value: 'all', label: 'All Status' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }, { value: 'graduated', label: 'Graduated' }]} />
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Student ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Class</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Guardian</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden xl:table-cell">Phone</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.map(s => (
                <tr 
                  key={s.id} 
                  onClick={() => navigate(`/admin/students/${s.id}`)}
                  className="hover:bg-gray-50/70 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-indigo-600 font-medium">{s.studentId}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-xs">{s.name.charAt(0)}</div>
                      <span className="font-medium text-gray-900">{s.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{getClass(s.classId)?.name} {s.section}</td>
                  <td className="px-4 py-3 text-gray-600 hidden lg:table-cell">{s.guardianName}</td>
                  <td className="px-4 py-3 text-gray-600 hidden xl:table-cell">{s.guardianPhone}</td>
                  <td className="px-4 py-3"><Badge variant={s.status === 'active' ? 'success' : s.status === 'graduated' ? 'info' : 'warning'}>{s.status}</Badge></td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600"><Edit2 size={15} /></button>
                      <button onClick={() => setShowDelete(s.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-600"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <EmptyState icon={<Users size={24} />} title="No students found" description="Try adjusting your search or filters" />}
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Student' : 'Add New Student'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label><input type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Gender</label><select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"><option>Male</option><option>Female</option><option>Other</option></select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Class *</label><select value={form.classId} onChange={e => setForm({...form, classId: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent">{classes.map(c => <option key={c.id} value={c.id}>{c.name} {c.section}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Section</label><input value={form.section} onChange={e => setForm({...form, section: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Guardian Name</label><input value={form.guardianName} onChange={e => setForm({...form, guardianName: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Guardian Phone</label><input type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" value={form.guardianPhone} onChange={e => setForm({...form, guardianPhone: e.target.value.replace(/[^0-9\\s-]/g, "")})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({...form, status: e.target.value as any})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"><option value="active">Active</option><option value="inactive">Inactive</option><option value="graduated">Graduated</option></select></div>
          <div className="sm:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Address</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" /></div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleSave}>{editId ? 'Update' : 'Add'} Student</Button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!showDelete} onClose={() => setShowDelete(null)} onConfirm={() => showDelete && handleDelete(showDelete)} title="Delete Student" message="Are you sure you want to delete this student? This action cannot be undone." />
    </div>
  );
};