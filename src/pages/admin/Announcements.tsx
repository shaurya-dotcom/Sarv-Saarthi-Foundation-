import React, { useState } from 'react';
import { useDataStore, useAuthStore, useToastStore } from '../../store';
import { Card, Button, Badge, Modal, ConfirmDialog, EmptyState, AudioPlayer, VoiceRecorder } from '../../components/ui';
import { Plus, Megaphone, Trash2, Edit2, Volume2, Calendar, Users } from 'lucide-react';
import type { Announcement, AnnouncementType, AnnouncementCategory, TargetType } from '../../types';

export const AdminAnnouncements: React.FC = () => {
  const { announcements, classes, addAnnouncement, updateAnnouncement, deleteAnnouncement } = useDataStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<{ title: string; message: string; type: AnnouncementType; category: AnnouncementCategory; targetType: TargetType; targetClassIds: string[]; audioUrl: string; audioDuration: number }>({ title: '', message: '', type: 'text', category: 'general', targetType: 'all', targetClassIds: [], audioUrl: '', audioDuration: 0 });

  const openAdd = () => { setForm({ title: '', message: '', type: 'text', category: 'general', targetType: 'all', targetClassIds: [], audioUrl: '', audioDuration: 0 }); setEditId(null); setShowModal(true); };
  const openEdit = (a: Announcement) => { setForm({ title: a.title, message: a.message, type: a.type, category: a.category, targetType: a.targetType, targetClassIds: a.targetClassIds, audioUrl: a.audioUrl, audioDuration: a.audioDuration }); setEditId(a.id); setShowModal(true); };

  const handleSave = () => {
    if (!form.title || !form.message) { addToast('Please fill title and message', 'error'); return; }
    if (editId) {
      updateAnnouncement(editId, form);
      addToast('Announcement updated', 'success');
    } else {
      addAnnouncement({ ...form, targetStudentIds: [], createdBy: user?.id || '', publishedAt: new Date().toISOString(), isPublished: true });
      addToast('Announcement published', 'success');
    }
    setShowModal(false);
  };

  const handleRecordingComplete = (blob: Blob, duration: number) => {
    const url = URL.createObjectURL(blob);
    setForm(prev => ({ ...prev, audioUrl: url, audioDuration: duration, type: prev.type === 'text' ? 'text_voice' : prev.type }));
    addToast('Voice recording attached', 'success');
  };

  const categoryColors: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = { homework: 'info', holiday: 'success', exam: 'warning', event: 'default', general: 'default', emergency: 'danger', parent_meeting: 'info' };
  const sorted = [...announcements].filter(a => a.isPublished).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-xl font-bold text-gray-900">Announcements</h1><p className="text-sm text-gray-500">{sorted.length} announcements</p></div>
        <Button onClick={openAdd}><Plus size={16} /> New Announcement</Button>
      </div>

      <div className="space-y-3">
        {sorted.map(ann => (
          <Card key={ann.id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant={categoryColors[ann.category]}>{ann.category.replace('_', ' ')}</Badge>
                  {ann.type !== 'text' && <Badge variant="info"><Volume2 size={10} className="mr-1" />Voice</Badge>}
                  <span className="text-xs text-gray-400 flex items-center gap-1"><Calendar size={10} />{new Date(ann.publishedAt).toLocaleDateString()}</span>
                </div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">{ann.title}</h3>
                <p className="text-sm text-gray-600 mb-3">{ann.message}</p>
                {ann.audioUrl && <AudioPlayer src={ann.audioUrl} duration={ann.audioDuration} />}
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                  <Users size={12} /> Target: {ann.targetType === 'all' ? 'Everyone' : ann.targetType === 'class' ? `${ann.targetClassIds.length} class(es)` : ann.targetType}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(ann)} className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600"><Edit2 size={14} /></button>
                <button onClick={() => setShowDelete(ann.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-600"><Trash2 size={14} /></button>
              </div>
            </div>
          </Card>
        ))}
        {sorted.length === 0 && <EmptyState icon={<Megaphone size={24} />} title="No announcements" description="Create your first announcement" action={<Button onClick={openAdd}><Plus size={16} /> Create</Button>} />}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editId ? 'Edit Announcement' : 'New Announcement'} size="lg">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label><input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Message *</label><textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={4} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Type</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value as AnnouncementType})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"><option value="text">Text</option><option value="voice">Voice</option><option value="text_voice">Text + Voice</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value as AnnouncementCategory})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"><option value="general">General</option><option value="homework">Homework</option><option value="holiday">Holiday</option><option value="exam">Exam</option><option value="event">Event</option><option value="emergency">Emergency</option><option value="parent_meeting">Parent Meeting</option></select></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label><select value={form.targetType} onChange={e => setForm({...form, targetType: e.target.value as TargetType})} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"><option value="all">Everyone</option><option value="class">Specific Class</option><option value="parent">Parents</option></select></div>
          {form.targetType === 'class' && (
            <div className="flex flex-wrap gap-2">
              {classes.map(c => (
                <label key={c.id} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                  <input type="checkbox" checked={form.targetClassIds.includes(c.id)} onChange={e => setForm({...form, targetClassIds: e.target.checked ? [...form.targetClassIds, c.id] : form.targetClassIds.filter(id => id !== c.id)})} className="rounded" />
                  <span className="text-sm">{c.name} {c.section}</span>
                </label>
              ))}
            </div>
          )}
          {(form.type === 'voice' || form.type === 'text_voice') && <VoiceRecorder onRecordingComplete={handleRecordingComplete} />}
          {form.audioUrl && <AudioPlayer src={form.audioUrl} duration={form.audioDuration} />}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleSave}>{editId ? 'Update' : 'Publish'}</Button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!showDelete} onClose={() => setShowDelete(null)} onConfirm={() => { if (showDelete) { deleteAnnouncement(showDelete); addToast('Announcement deleted', 'success'); } }} title="Delete Announcement" message="Are you sure you want to delete this announcement?" />
    </div>
  );
};

// Teacher Announcements (same component, different context)
export const TeacherAnnouncements: React.FC = () => <AdminAnnouncements />;
