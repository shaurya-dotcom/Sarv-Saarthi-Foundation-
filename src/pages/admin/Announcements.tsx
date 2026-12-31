import React, { useState, useMemo, useEffect } from 'react';
import { useDataStore, useAuthStore, useToastStore } from '../../store';
import {
  Card,
  Button,
  Badge,
  Modal,
  ConfirmDialog,
  EmptyState,
  AudioPlayer,
  ReadAloudButton,
  VoiceRecorder,
  SearchInput,
  Select,
  Pagination,
  type RecorderState,
} from '../../components/ui';
import { Plus, Megaphone, Trash2, Edit2, Volume2, Calendar, Users, UserCheck } from 'lucide-react';
import type { Announcement, AnnouncementType, AnnouncementCategory, TargetType } from '../../types';

interface AnnouncementFormState {
  title: string;
  message: string;
  type: AnnouncementType;
  category: AnnouncementCategory;
  targetType: TargetType;
  targetClassIds: string[];
  audioUrl: string;
  audioDuration: number;
}

const emptyForm: AnnouncementFormState = {
  title: '',
  message: '',
  type: 'text',
  category: 'general',
  targetType: 'all',
  targetClassIds: [],
  audioUrl: '',
  audioDuration: 0,
};

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read audio recording'));
    };
    reader.onerror = () => reject(new Error('Failed to encode audio recording'));
    reader.readAsDataURL(blob);
  });

export const AdminAnnouncements: React.FC = () => {
  const {
    announcements,
    classes,
    students,
    teachers,
    users,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useDataStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();

  const isTeacher = user?.role === 'TEACHER';
  const currentTeacher = useMemo(
    () => (isTeacher ? teachers.find(t => t.userId === user?.id) : undefined),
    [isTeacher, teachers, user?.id]
  );

  // Scope available classes to assigned classes when logged in as a Teacher
  const permittedClasses = useMemo(() => {
    if (!isTeacher) return classes;
    const assigned = currentTeacher?.assignedClassIds || [];
    return classes.filter(c => assigned.includes(c.id));
  }, [isTeacher, classes, currentTeacher]);

  // Feed filters, sort, and pagination
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const perPage = 8;

  // Composer modal state
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [recorderState, setRecorderState] = useState<RecorderState>('idle');
  const [classSearch, setClassSearch] = useState('');
  const [existingAudio, setExistingAudio] = useState<{ url: string; duration: number }>({
    url: '',
    duration: 0,
  });
  const [form, setForm] = useState<AnnouncementFormState>(emptyForm);

  // Author attribution helper: "By Admin" or "By <Faculty Name> - <Assigned Class>"
  const getAuthorLabel = (ann: Announcement): string => {
    const creator = users.find(u => u.id === ann.createdBy);
    const teacher = teachers.find(t => t.userId === ann.createdBy || t.id === ann.createdBy);

    if (creator?.role === 'ADMIN' || creator?.role === 'SUPER_ADMIN') {
      return 'By Admin';
    }

    if (teacher || creator?.role === 'TEACHER') {
      const facultyName = teacher?.name || creator?.name || 'Faculty';
      const classIds =
        ann.targetType === 'class' && ann.targetClassIds.length > 0
          ? ann.targetClassIds
          : teacher?.assignedClassIds || [];
      const classLabels = classIds
        .map(cid => classes.find(c => c.id === cid))
        .filter(Boolean)
        .map(c => `${c!.name} ${c!.section}`.trim());

      return classLabels.length > 0
        ? `By ${facultyName} - ${classLabels.join(', ')}`
        : `By ${facultyName}`;
    }

    return 'By Admin';
  };

  const getTargetSummary = (ann: Announcement): string => {
    if (ann.targetType === 'all') return 'Everyone';
    if (ann.targetType === 'parent') return 'Parents';
    const names = (ann.targetClassIds || [])
      .map(cid => classes.find(c => c.id === cid))
      .filter(Boolean)
      .map(c => `${c!.name} ${c!.section}`.trim());
    return names.length > 0 ? names.join(', ') : `${ann.targetClassIds.length} class(es)`;
  };

  const openAdd = () => {
    const defaultTarget: TargetType = isTeacher ? 'class' : 'all';
    const defaultClasses = isTeacher && permittedClasses.length === 1 ? [permittedClasses[0].id] : [];
    setForm({
      ...emptyForm,
      targetType: defaultTarget,
      targetClassIds: defaultClasses,
    });
    setExistingAudio({ url: '', duration: 0 });
    setRecorderState('idle');
    setClassSearch('');
    setEditId(null);
    setShowModal(true);
  };

  const openEdit = (a: Announcement) => {
    if (isTeacher && a.createdBy !== user?.id) {
      addToast('You can only edit announcements you created', 'error');
      return;
    }
    setForm({
      title: a.title,
      message: a.message,
      type: a.type,
      category: a.category,
      targetType: a.targetType,
      targetClassIds: a.targetClassIds || [],
      audioUrl: a.audioUrl || '',
      audioDuration: a.audioDuration || 0,
    });
    setExistingAudio({ url: a.audioUrl || '', duration: a.audioDuration || 0 });
    setRecorderState('idle');
    setClassSearch('');
    setEditId(a.id);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    if (isSaving) return;
    setShowModal(false);
    setEditId(null);
    setRecorderState('idle');
    setExistingAudio({ url: '', duration: 0 });
    setForm(emptyForm);
  };

  const handleTypeChange = (nextType: AnnouncementType) => {
    setForm(prev => ({
      ...prev,
      type: nextType,
      audioUrl: nextType === 'text' ? '' : prev.audioUrl || existingAudio.url,
      audioDuration: nextType === 'text' ? 0 : prev.audioDuration || existingAudio.duration,
    }));
    if (nextType === 'text') setRecorderState('idle');
  };

  const handleRecordingComplete = async (blob: Blob, duration: number) => {
    if (!blob || blob.size === 0 || duration <= 0) {
      addToast('Recording was empty or too short. Please try again.', 'error');
      return;
    }
    try {
      const dataUrl = await blobToDataUrl(blob);
      setForm(prev => ({
        ...prev,
        audioUrl: dataUrl,
        audioDuration: Math.round(duration),
        type: prev.type === 'text' ? 'text_voice' : prev.type,
      }));
      addToast('Voice recording accepted', 'success');
    } catch {
      addToast('Could not process voice recording', 'error');
    }
  };

  const handleClearAccepted = () => {
    setForm(prev => ({
      ...prev,
      audioUrl: existingAudio.url,
      audioDuration: existingAudio.duration,
    }));
  };

  const needsMessage = form.type === 'text' || form.type === 'text_voice';
  const needsAudio = form.type === 'voice' || form.type === 'text_voice';
  const isRecordingInProgress = recorderState === 'recording' || recorderState === 'paused';
  const hasUnacceptedStop = needsAudio && recorderState === 'stopped';
  const hasValidAudio = Boolean(form.audioUrl);

  const isSubmitDisabled =
    isSaving ||
    isRecordingInProgress ||
    hasUnacceptedStop ||
    (needsAudio && !hasValidAudio);

  const handleSave = () => {
    if (isSubmitDisabled) return;

    const trimmedTitle = form.title.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedTitle) {
      addToast('Please enter an announcement title', 'error');
      return;
    }
    if (needsMessage && !trimmedMessage) {
      addToast('Please enter an announcement message', 'error');
      return;
    }
    if (needsAudio && !form.audioUrl) {
      addToast('Please record and accept voice audio before publishing', 'error');
      return;
    }
    if (isTeacher && form.targetType === 'all') {
      addToast('Faculty accounts can only publish to assigned classes or parents', 'error');
      return;
    }
    if (form.targetType === 'class') {
      if (form.targetClassIds.length === 0) {
        addToast('Please select at least one class', 'error');
        return;
      }
      const permittedIds = new Set(permittedClasses.map(c => c.id));
      const unauthorized = form.targetClassIds.some(cid => !permittedIds.has(cid));
      if (unauthorized) {
        addToast('You are not authorized to publish to one or more selected classes', 'error');
        return;
      }
    }

    setIsSaving(true);
    try {
      const normalizedMessage =
        trimmedMessage || (form.type === 'voice' ? `Voice announcement: ${trimmedTitle}` : '');
      const payload = {
        ...form,
        title: trimmedTitle,
        message: normalizedMessage,
        targetClassIds: form.targetType === 'class' ? form.targetClassIds : [],
        audioUrl: needsAudio ? form.audioUrl : '',
        audioDuration: needsAudio ? form.audioDuration : 0,
      };

      if (editId) {
        updateAnnouncement(editId, payload);
        addToast('Announcement updated', 'success');
      } else {
        addAnnouncement({
          ...payload,
          targetStudentIds: [],
          createdBy: user?.id || '',
          publishedAt: new Date().toISOString(),
          isPublished: true,
        });
        addToast('Announcement published', 'success');
      }
      handleCloseModal();
    } catch {
      addToast('Failed to save announcement', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered & sorted list
  const filteredAnnouncements = useMemo(() => {
    return announcements
      .filter(a => {
        if (!a.isPublished) return false;
        if (isTeacher) {
          const allowedIds = new Set(permittedClasses.map(c => c.id));
          const isCreator = a.createdBy === user?.id;
          const matchesAssignedClass =
            a.targetType === 'all' ||
            a.targetType === 'parent' ||
            a.targetClassIds.some(cid => allowedIds.has(cid));
          if (!isCreator && !matchesAssignedClass) return false;
        }
        const matchSearch =
          !search.trim() ||
          a.title.toLowerCase().includes(search.toLowerCase()) ||
          a.message.toLowerCase().includes(search.toLowerCase());
        const matchCat = categoryFilter === 'all' || a.category === categoryFilter;
        const matchType = typeFilter === 'all' || a.type === typeFilter;
        const matchAud = audienceFilter === 'all' || a.targetType === audienceFilter;
        return matchSearch && matchCat && matchType && matchAud;
      })
      .sort((a, b) => {
        const diff = new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [
    announcements,
    isTeacher,
    permittedClasses,
    user?.id,
    search,
    categoryFilter,
    typeFilter,
    audienceFilter,
    sortOrder,
  ]);

  const totalPages = Math.ceil(filteredAnnouncements.length / perPage);
  useEffect(() => { if (page > Math.max(1, totalPages)) setPage(Math.max(1, totalPages)); }, [page, totalPages]);
  const paginated = filteredAnnouncements.slice((page - 1) * perPage, page * perPage);

  const visibleModalClasses = useMemo(() => {
    const q = classSearch.trim().toLowerCase();
    if (!q) return permittedClasses;
    return permittedClasses.filter(c => `${c.name} ${c.section}`.toLowerCase().includes(q));
  }, [permittedClasses, classSearch]);

  const selectedAudienceStudentCount = useMemo(() => {
    if (form.targetType === 'all' || form.targetType === 'parent') {
      return students.filter(s => s.status === 'active').length;
    }
    return students.filter(s => s.status === 'active' && form.targetClassIds.includes(s.classId)).length;
  }, [students, form.targetType, form.targetClassIds]);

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Announcements</h1>
          <p className="text-sm text-gray-500">{filteredAnnouncements.length} announcements</p>
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} /> New Announcement
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <SearchInput
              value={search}
              onChange={val => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search announcements by title or text..."
            />
          </div>
          <Select
            value={categoryFilter}
            onChange={val => {
              setCategoryFilter(val);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All Categories' },
              { value: 'general', label: 'General' },
              { value: 'homework', label: 'Homework' },
              { value: 'holiday', label: 'Holiday' },
              { value: 'exam', label: 'Exam' },
              { value: 'event', label: 'Event' },
              { value: 'emergency', label: 'Emergency' },
              { value: 'parent_meeting', label: 'Parent Meeting' },
            ]}
          />
          <Select
            value={typeFilter}
            onChange={val => {
              setTypeFilter(val);
              setPage(1);
            }}
            options={[
              { value: 'all', label: 'All Types' },
              { value: 'text', label: 'Text' },
              { value: 'voice', label: 'Voice' },
              { value: 'text_voice', label: 'Text + Voice' },
            ]}
          />
          <div className="flex gap-2">
            <Select
              value={audienceFilter}
              onChange={val => {
                setAudienceFilter(val);
                setPage(1);
              }}
              className="flex-1"
              options={[
                { value: 'all', label: 'All Audiences' },
                { value: 'class', label: 'Specific Class' },
                { value: 'parent', label: 'Parents' },
              ]}
            />
            <Select
              value={sortOrder}
              onChange={val => setSortOrder(val as 'newest' | 'oldest')}
              options={[
                { value: 'newest', label: 'Newest' },
                { value: 'oldest', label: 'Oldest' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Announcements List */}
      <div className="space-y-3">
        {paginated.map(ann => {
          const canManage = !isTeacher || ann.createdBy === user?.id;
          return (
            <Card key={ann.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <Badge variant={categoryColors[ann.category]}>{ann.category.replace('_', ' ')}</Badge>
                    {ann.type !== 'text' && (
                      <Badge variant="info">
                        <Volume2 size={10} className="mr-1" />
                        {ann.type === 'text_voice' ? 'Text + Voice' : 'Voice'}
                      </Badge>
                    )}
                    <Badge variant="default">
                      <UserCheck size={10} className="mr-1" />
                      {getAuthorLabel(ann)}
                    </Badge>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Calendar size={10} />
                      {new Date(ann.publishedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-gray-900 mb-1">
                    {ann.title}
                  </h3>
                  {ann.message && (
                    <div className="mb-3">
                      <p className="text-sm text-gray-600 mb-2">
                        {ann.message}
                      </p>
                      <ReadAloudButton
                        text={`${ann.title}. ${ann.message}`}
                      />
                    </div>
                  )}
                  {ann.audioUrl && (
                    <AudioPlayer
                      src={ann.audioUrl}
                      duration={ann.audioDuration}
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Users size={12} /> Target: {getTargetSummary(ann)}
                    </span>
                    <span>•</span>
                    <span className="font-medium text-gray-600">{getAuthorLabel(ann)}</span>
                  </div>
                </div>
                {canManage && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(ann)}
                      className="p-1.5 hover:bg-blue-50 rounded-lg text-blue-600"
                      aria-label="Edit announcement"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => setShowDelete(ann.id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg text-red-600"
                      aria-label="Delete announcement"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
        {filteredAnnouncements.length === 0 && (
          <EmptyState
            icon={<Megaphone size={24} />}
            title={announcements.length === 0 ? "No announcements yet" : "No matching announcements"}
            description={announcements.length === 0 ? "Create an announcement to share updates with the selected audience." : "Try adjusting your search or filters."}
            action={
              <Button onClick={openAdd}>
                <Plus size={16} /> Create
              </Button>
            }
          />
        )}
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Composer Modal */}
      <Modal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={editId ? 'Edit Announcement' : 'New Announcement'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="Enter announcement title..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {form.type === 'voice' ? 'Short Note / Summary (Optional)' : 'Message *'}
            </label>
            <textarea
              value={form.message}
              onChange={e => setForm({ ...form, message: e.target.value })}
              rows={form.type === 'voice' ? 2 : 4}
              placeholder={
                form.type === 'voice'
                  ? 'Optional brief note for this voice announcement...'
                  : 'Enter announcement message...'
              }
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                value={form.type}
                onChange={e => handleTypeChange(e.target.value as AnnouncementType)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="text">Text</option>
                <option value="voice">Voice</option>
                <option value="text_voice">Text + Voice</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value as AnnouncementCategory })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="general">General</option>
                <option value="homework">Homework</option>
                <option value="holiday">Holiday</option>
                <option value="exam">Exam</option>
                <option value="event">Event</option>
                <option value="emergency">Emergency</option>
                <option value="parent_meeting">Parent Meeting</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
            <select
              value={form.targetType}
              onChange={e => setForm({ ...form, targetType: e.target.value as TargetType, targetClassIds: [] })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
            >
              {!isTeacher && <option value="all">Everyone</option>}
              <option value="class">Specific Class</option>
              <option value="parent">Parents</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Estimated active students covered: <span className="font-medium text-gray-700">{selectedAudienceStudentCount}</span>
            </p>
          </div>

          {form.targetType === 'class' && (
            <div className="space-y-2">
              {permittedClasses.length > 5 && (
                <SearchInput
                  value={classSearch}
                  onChange={setClassSearch}
                  placeholder="Filter classes..."
                />
              )}
              <div className="flex flex-wrap gap-2">
                {visibleModalClasses.map(c => {
                  const classStudentCount = students.filter(s => s.classId === c.id && s.status === 'active').length;
                  return (
                    <label
                      key={c.id}
                      className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100"
                    >
                      <input
                        type="checkbox"
                        checked={form.targetClassIds.includes(c.id)}
                        onChange={e =>
                          setForm({
                            ...form,
                            targetClassIds: e.target.checked
                              ? [...form.targetClassIds, c.id]
                              : form.targetClassIds.filter(id => id !== c.id),
                          })
                        }
                        className="rounded text-indigo-600"
                      />
                      <span className="text-sm font-medium text-gray-800">
                        {c.name} {c.section}
                      </span>
                      <span className="text-xs text-gray-500">({classStudentCount})</span>
                    </label>
                  );
                })}
                {visibleModalClasses.length === 0 && (
                  <p className="text-xs text-gray-500">No assigned classes available.</p>
                )}
              </div>
            </div>
          )}

          {needsAudio && (
            <>
              {editId && existingAudio.url && recorderState === 'idle' && (
                <div className="space-y-1.5 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                  <p className="text-xs font-medium text-indigo-900">Current Published Audio (preserved unless replaced):</p>
                  <AudioPlayer src={existingAudio.url} duration={existingAudio.duration} />
                </div>
              )}

              <VoiceRecorder
                onRecordingComplete={handleRecordingComplete}
                onStateChange={setRecorderState}
                onClearAccepted={handleClearAccepted}
                hasExistingAudio={Boolean(editId && existingAudio.url)}
              />
            </>
          )}

          {/* Fixed-style bottom action bar with clear status hint */}
          <div className="sticky bottom-0 bg-white pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-gray-500">
              {isRecordingInProgress && 'Stop recording before publishing.'}
              {hasUnacceptedStop && 'Click "Use Recording" above to attach your audio before publishing.'}
              {needsAudio && !hasValidAudio && recorderState === 'idle' && 'Record and accept voice audio to enable Publish.'}
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" disabled={isSaving} onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button disabled={isSubmitDisabled} onClick={handleSave}>
                {isSaving ? 'Saving...' : editId ? 'Update' : 'Publish'}
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!showDelete}
        onClose={() => setShowDelete(null)}
        onConfirm={() => {
          if (showDelete) {
            deleteAnnouncement(showDelete);
            addToast('Announcement deleted', 'success');
          }
        }}
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement?"
      />
    </div>
  );
};

export const TeacherAnnouncements: React.FC = () => <AdminAnnouncements />;