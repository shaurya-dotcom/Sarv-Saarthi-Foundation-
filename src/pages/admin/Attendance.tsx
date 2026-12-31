import React, { useState, useMemo, useEffect } from 'react';
import { useDataStore, useToastStore } from '../../store';
import { Card, Button, Badge, SearchInput, Select, Pagination, EmptyState } from '../../components/ui';
import { Download, ClipboardCheck, FileText } from 'lucide-react';

export const AdminAttendance: React.FC = () => {
  const { attendance, students, classes } = useDataStore();
  const { addToast } = useToastStore();
  const [dateFilter, setDateFilter] = useState(() => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); });
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 20;

  const getStudent = (id: string) => students.find(s => s.id === id);
  const getClass = (id: string) => classes.find(c => c.id === id);

  const filtered = useMemo(() => {
    return attendance.filter(a => {
      const student = getStudent(a.studentId);
      const matchDate = a.date === dateFilter;
      const matchClass = classFilter === 'all' || a.classId === classFilter;
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      const matchSearch = !search || student?.name.toLowerCase().includes(search.toLowerCase()) || student?.studentId.toLowerCase().includes(search.toLowerCase());
      return matchDate && matchClass && matchStatus && matchSearch;
    }).sort((a, b) => new Date(b.markedAt).getTime() - new Date(a.markedAt).getTime());
  }, [attendance, dateFilter, classFilter, statusFilter, search, students]);

  const totalPages = Math.ceil(filtered.length / perPage);
  useEffect(() => { setPage(1); }, [dateFilter, classFilter, statusFilter, search]);
  useEffect(() => { if (page > Math.max(1, totalPages)) setPage(Math.max(1, totalPages)); }, [page, totalPages]);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const statusColors: Record<string, 'success' | 'danger' | 'warning' | 'info'> = { present: 'success', absent: 'danger', late: 'warning', excused: 'info' };

  const exportCSV = () => {
    const headers = 'Student ID,Student Name,Class,Date,Status,Marked By,Timestamp\n';
    const rows = filtered.map(a => {
      const s = getStudent(a.studentId);
      const c = getClass(a.classId);
      return `${s?.studentId || ''},${s?.name || ''},${c?.name || ''} ${s?.section || ''},${a.date},${a.status},Teacher,${a.markedAt}`;
    }).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `attendance_${dateFilter}.csv`; a.click();
    addToast('Attendance exported as CSV', 'success');
  };

  // Summary stats
  const summary = useMemo(() => {
    const dayRecords = filtered;
    const present = dayRecords.filter(a => a.status === 'present').length;
    const absent = dayRecords.filter(a => a.status === 'absent').length;
    const late = dayRecords.filter(a => a.status === 'late').length;
    const excused = dayRecords.filter(a => a.status === 'excused').length;
    const total = dayRecords.length;
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { present, absent, late, excused, total, rate };
  }, [filtered]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Attendance Master Matrix</h1>
          <p className="text-sm text-gray-500">View and manage all attendance records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCSV} disabled={filtered.length === 0}><Download size={16} /> Export CSV</Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Total</p><p className="text-lg font-bold text-gray-900">{summary.total}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Present</p><p className="text-lg font-bold text-green-600">{summary.present}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Absent</p><p className="text-lg font-bold text-red-600">{summary.absent}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Late</p><p className="text-lg font-bold text-yellow-600">{summary.late}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Excused</p><p className="text-lg font-bold text-blue-600">{summary.excused}</p></Card>
        <Card className="p-3 text-center"><p className="text-xs text-gray-500">Rate</p><p className="text-lg font-bold text-indigo-600">{summary.rate}%</p></Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Date</label><input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div className="flex-1"><label className="block text-xs font-medium text-gray-500 mb-1">Search</label><SearchInput value={search} onChange={setSearch} placeholder="Search student..." /></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Class</label><Select value={classFilter} onChange={setClassFilter} options={[{ value: 'all', label: 'All Classes' }, ...classes.map(c => ({ value: c.id, label: `${c.name} ${c.section}` }))]} /></div>
          <div><label className="block text-xs font-medium text-gray-500 mb-1">Status</label><Select value={statusFilter} onChange={setStatusFilter} options={[{ value: 'all', label: 'All' }, { value: 'present', label: 'Present' }, { value: 'absent', label: 'Absent' }, { value: 'late', label: 'Late' }, { value: 'excused', label: 'Excused' }]} /></div>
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Class</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Marked At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {paginated.map(a => {
                const student = getStudent(a.studentId);
                const cls = getClass(a.classId);
                return (
                  <tr key={a.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{student?.studentId}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{student?.name}</td>
                    <td className="px-4 py-3 text-gray-600">{cls?.name} {student?.section}</td>
                    <td className="px-4 py-3 text-gray-600">{new Date(`${a.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td className="px-4 py-3"><Badge variant={statusColors[a.status]}>{a.status}</Badge></td>
                    <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">{a.markedAt ? new Date(a.markedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <EmptyState icon={<ClipboardCheck size={24} />} title={attendance.length === 0 ? "No attendance has been recorded" : "No matching attendance records"} description={attendance.length === 0 ? "Attendance records will appear after a teacher marks attendance." : "Try changing the date, class, status or search filters."} />}
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>
    </div>
  );
};
