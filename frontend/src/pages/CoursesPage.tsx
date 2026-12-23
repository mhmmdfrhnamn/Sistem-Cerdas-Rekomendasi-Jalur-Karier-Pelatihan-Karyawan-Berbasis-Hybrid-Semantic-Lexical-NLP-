import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  ExternalLink,
  X,
  AlertCircle,
} from 'lucide-react';
import { Course, CourseProgressStatus, UserRole } from '../types';
import { apiService, extractApiError } from '../services/api';
import { useToast } from '../components/common/ToastProvider';

interface CoursesPageProps {
  courses: Course[];
  currentRole: UserRole;
  initialFilter?: string;
  externalSearch?: string;
  courseProgressMap?: Record<string, CourseProgressStatus>;
  onUpdateCourseProgress?: (courseId: string, status: CourseProgressStatus) => void;
  onRefresh: () => void;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({
  courses,
  currentRole,
  initialFilter = '',
  externalSearch = '',
  courseProgressMap = {},
  onUpdateCourseProgress,
  onRefresh,
}) => {
  const { showToast, confirmAction } = useToast();
  const [courseFilter, setCourseFilter] = useState(initialFilter);

  useEffect(() => {
    setCourseFilter(initialFilter);
  }, [initialFilter]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('Dicoding');
  const [targetSkill, setTargetSkill] = useState('');
  const [level, setLevel] = useState('Intermediate');
  const [durationHours, setDurationHours] = useState(12);
  const [courseUrl, setCourseUrl] = useState('https://www.dicoding.com');
  const [courseError, setCourseError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const canManage = currentRole === 'admin' || currentRole === 'hrd';

  const openCreateModal = () => {
    setEditingCourse(null);
    setTitle('');
    setPlatform('Dicoding');
    setTargetSkill('');
    setLevel('Intermediate');
    setDurationHours(12);
    setCourseUrl('https://www.dicoding.com');
    setCourseError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (crs: Course) => {
    setEditingCourse(crs);
    setTitle(crs.title);
    setPlatform(crs.platform);
    setTargetSkill(crs.target_skill);
    setLevel(crs.level || 'Intermediate');
    setDurationHours(crs.duration_hours);
    setCourseUrl(crs.course_url);
    setCourseError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingCourse(null);
    setCourseError(null);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetSkill.trim()) {
      setCourseError('Judul kursus dan target keahlian wajib diisi.');
      return;
    }
    setCourseError(null);
    setIsSaving(true);
    try {
      if (editingCourse) {
        await apiService.updateCourse(editingCourse.id, {
          title: title.trim(),
          platform: platform.trim(),
          target_skill: targetSkill.trim(),
          level: level.trim() || 'Intermediate',
          duration_hours: Number(durationHours) || 10,
          course_url: courseUrl.trim() || 'https://www.dicoding.com',
        });
      } else {
        await apiService.createCourse({
          title: title.trim(),
          platform: platform.trim(),
          target_skill: targetSkill.trim(),
          level: level.trim() || 'Intermediate',
          duration_hours: Number(durationHours) || 10,
          course_url: courseUrl.trim() || 'https://www.dicoding.com',
          is_free: true,
          rating: 4.8,
        });
      }
      showToast(
        editingCourse
          ? 'Kursus pelatihan berhasil diperbarui.'
          : 'Kursus pelatihan baru berhasil ditambahkan.',
        'success'
      );
      closeModal();
      onRefresh();
    } catch (err) {
      setCourseError(extractApiError(err, 'Gagal menyimpan data kursus. Periksa kembali isian form.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCourse = async (crs: Course) => {
    const confirmed = await confirmAction({
      title: 'Hapus Kursus Pelatihan?',
      message: `Apakah Anda yakin ingin menghapus modul "${crs.title}" dari katalog pelatihan?`,
      confirmLabel: 'Ya, Hapus',
      danger: true,
    });
    if (!confirmed) return;

    try {
      await apiService.deleteCourse(crs.id);
      showToast(`Kursus "${crs.title}" berhasil dihapus.`, 'success');
      onRefresh();
    } catch (err) {
      showToast(extractApiError(err, 'Gagal menghapus kursus.'), 'error');
    }
  };

  const effectiveQuery = (courseFilter || externalSearch).toLowerCase();
  const filteredCourses = courses.filter(
    (c) =>
      !effectiveQuery ||
      c.title.toLowerCase().includes(effectiveQuery) ||
      c.target_skill.toLowerCase().includes(effectiveQuery) ||
      c.platform.toLowerCase().includes(effectiveQuery)
  );

  return (
    <div className="spark-card p-6 sm:p-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6C7E75] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            placeholder="Cari judul kursus, target skill, atau platform..."
            className="spark-input !pl-10"
          />
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="spark-btn-primary whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-[#B4F105]" />
            <span>Tambah Kursus</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredCourses.map((crs) => (
          <div
            key={crs.id}
            className="p-5 rounded-[20px] bg-[#F4F6F5] hover:bg-white border border-[#E9EFEF] hover:shadow-spark-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="spark-badge spark-badge-success">{crs.target_skill}</span>
                <span className="text-[11px] font-bold text-[#6C7E75]">{crs.platform}</span>
              </div>
              <h4 className="text-sm font-extrabold text-[#0B130F]">{crs.title}</h4>
              <p className="text-xs text-[#6C7E75] mt-1.5">
                {crs.level} &bull; Rating {crs.rating}/5.0
              </p>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#E9EFEF] space-y-2.5">
              {onUpdateCourseProgress && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#6C7E75]">Status Belajar:</span>
                  <select
                    aria-label={`Status belajar ${crs.title}`}
                    value={courseProgressMap[crs.id] || 'not_started'}
                    onChange={(e) =>
                      onUpdateCourseProgress(crs.id, e.target.value as CourseProgressStatus)
                    }
                    className={`text-[11px] font-bold rounded-full px-2.5 py-1 border outline-none cursor-pointer transition-colors ${
                      courseProgressMap[crs.id] === 'completed'
                        ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                        : courseProgressMap[crs.id] === 'in_progress'
                          ? 'bg-[#FEF3C7] border-[#FDE047] text-[#B45309]'
                          : 'bg-white border-[#DCE5E0] text-[#6C7E75]'
                    }`}
                  >
                    <option value="not_started">Belum Mulai</option>
                    <option value="in_progress">Sedang Belajar</option>
                    <option value="completed">Selesai ✓</option>
                  </select>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6C7E75]">
                  {crs.duration_hours} Jam
                </span>
                <div className="flex items-center gap-1.5">
                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(crs)}
                        title="Edit Kursus"
                        className="spark-icon-action !w-7 !h-7"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(crs)}
                        title="Hapus Kursus"
                        className="spark-icon-action spark-icon-action-danger !w-7 !h-7"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <a
                    href={crs.course_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 ml-1 text-xs font-extrabold text-[#072F1F] hover:underline"
                  >
                    <span>Buka</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="py-10 text-center text-xs text-[#6C7E75]">
          Tidak ada modul kursus yang cocok dengan pencarian Anda.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-md p-7 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E9EFEF] pb-4">
              <h3 className="text-base font-extrabold text-[#0B130F]">
                {editingCourse ? 'Edit Kursus Pelatihan' : 'Tambah Kursus Baru'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-[10px] hover:bg-[#F4F6F5] text-[#6C7E75] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                  Judul Kursus
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Belajar Fundamental Aplikasi Flutter"
                  className="spark-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Target Skill
                  </label>
                  <input
                    type="text"
                    required
                    value={targetSkill}
                    onChange={(e) => setTargetSkill(e.target.value)}
                    placeholder="Flutter"
                    className="spark-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">Platform</label>
                  <input
                    type="text"
                    required
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="Dicoding"
                    className="spark-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">Level</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="spark-input"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0B130F] mb-1.5">
                    Durasi (Jam)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    className="spark-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B130F] mb-1.5">URL Kursus</label>
                <input
                  type="url"
                  required
                  value={courseUrl}
                  onChange={(e) => setCourseUrl(e.target.value)}
                  className="spark-input"
                />
              </div>
              {courseError && (
                <div className="p-3 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#991B1B] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#EF4444]" />
                  <span>{courseError}</span>
                </div>
              )}
              <div className="pt-3 border-t border-[#E9EFEF] flex justify-end gap-2.5">
                <button type="button" onClick={closeModal} className="spark-btn-light">
                  Batal
                </button>
                <button type="submit" disabled={isSaving} className="spark-btn-primary">
                  {isSaving ? 'Menyimpan...' : editingCourse ? 'Perbarui Kursus' : 'Simpan Kursus'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
