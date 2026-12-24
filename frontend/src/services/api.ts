import axios from 'axios';
import {
  AnalysisResult,
  AnalysisHistoryItem,
  AuthResponse,
  JobRole,
  Course,
  CourseProgressItem,
  CourseProgressStatus,
  SkillTaxonomy,
  UserProfile,
  UserRole,
} from '../types';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api'
).replace(/\/+$/, '');

export const UNAUTHORIZED_EVENT = 'talenta:unauthorized';
let lastUnauthorizedAt = 0;

export function extractApiError(err: unknown, fallback: string): string {
  const errObj = err as {
    message?: unknown;
    response?: { data?: { detail?: unknown } };
  };
  const detail = errObj?.response?.data?.detail;
  if (typeof detail === 'string' && detail.trim()) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const firstMsg = detail
      .map((item: unknown) => {
        if (typeof item === 'string') return item;
        const msg = (item as { msg?: unknown })?.msg;
        return typeof msg === 'string' ? msg.replace(/^Value error,\s*/i, '') : '';
      })
      .filter(Boolean)[0];
    if (firstMsg) return firstMsg;
  }
  if (typeof errObj?.message === 'string' && errObj.message.trim() && !errObj?.response) {
    return `${fallback} (${errObj.message.trim()})`;
  }
  return fallback;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Otomatis lampirkan token Bearer pada setiap request API jika pengguna sudah login
apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('talenta_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return config;
});

// Auto-Logout 401 Interceptor: bersihkan sesi kedaluwarsa/dicabut dan beri tahu UI
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const reqUrl: string = error?.config?.url || '';
    const isAuthAttempt =
      reqUrl.includes('/auth/login') ||
      reqUrl.includes('/auth/register') ||
      reqUrl.includes('/auth/demo');

    if (status === 401 && !isAuthAttempt) {
      let hadSession = false;
      try {
        hadSession = Boolean(
          localStorage.getItem('talenta_token') || localStorage.getItem('talenta_user')
        );
        localStorage.removeItem('talenta_token');
        localStorage.removeItem('talenta_user');
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }

      const now = Date.now();
      if (hadSession && now - lastUnauthorizedAt > 1500) {
        lastUnauthorizedAt = now;
        const msg = extractApiError(
          error,
          'Sesi Anda telah berakhir. Silakan masuk kembali.'
        );
        window.dispatchEvent(
          new CustomEvent(UNAUTHORIZED_EVENT, { detail: { message: msg } })
        );
      }
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  // === AUTENTIKASI & SESI ===
  async getMe(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>('/auth/me');
    return response.data;
  },
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/login', { email, password });
    return response.data;
  },

  async register(
    fullName: string,
    email: string,
    password: string,
    role: UserRole = 'employee',
    currentTitle: string = 'Kandidat / Karyawan'
  ): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/auth/register', {
      full_name: fullName,
      email,
      password,
      role,
      current_title: currentTitle,
    });
    return response.data;
  },

  async updateProfile(payload: {
    full_name?: string;
    current_title?: string;
  }): Promise<UserProfile> {
    const response = await apiClient.put<UserProfile>('/auth/me', payload);
    return response.data;
  },

  async changePassword(payload: {
    current_password: string;
    new_password: string;
  }): Promise<{ status: string; message: string; access_token?: string }> {
    const response = await apiClient.put('/auth/change-password', payload);
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout').catch(() => {});
  },

  async forgotPassword(email: string): Promise<{ message: string; dev_reset_token?: string }> {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  async resetPassword(token: string, newPassword: string): Promise<{ status: string; message: string }> {
    const response = await apiClient.post('/auth/reset-password', {
      token,
      new_password: newPassword,
    });
    return response.data;
  },

  // === MANAJEMEN PENGGUNA (KHUSUS ADMIN) ===
  async getUsers(q?: string, skip?: number, limit?: number): Promise<UserProfile[]> {
    const params: Record<string, string | number> = {};
    if (q && q.trim()) params.q = q.trim();
    if (skip !== undefined) params.skip = skip;
    if (limit !== undefined) params.limit = limit;
    const response = await apiClient.get<UserProfile[]>('/auth/users', { params });
    return response.data;
  },

  async adminCreateUser(payload: {
    full_name: string;
    email: string;
    password: string;
    role: UserRole;
    current_title?: string;
  }): Promise<UserProfile> {
    const response = await apiClient.post<UserProfile>('/auth/users', payload);
    return response.data;
  },

  async adminUpdateUserRole(userId: string, role: UserRole): Promise<UserProfile> {
    const response = await apiClient.patch<UserProfile>(`/auth/users/${userId}/role`, { role });
    return response.data;
  },

  async adminDeleteUser(
    userId: string
  ): Promise<{ status: string; id: string; email: string; message?: string }> {
    const response = await apiClient.delete(`/auth/users/${userId}`);
    return response.data;
  },

  // === ANALISIS CV & REKOMENDASI KARIER ===
  async uploadResume(
    file: File,
    candidateName: string = 'Kandidat Pengguna',
    alphaWeight: number = 0.6,
    userId?: string
  ): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('candidate_name', candidateName);
    formData.append('alpha_weight', alphaWeight.toString());
    if (userId) formData.append('user_id', userId);

    const response = await apiClient.post<AnalysisResult>('/analyze/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async analyzeSkills(
    skills: string[],
    candidateName: string = 'Kandidat Mandiri',
    userContext?: string,
    alphaWeight: number = 0.6,
    userId?: string,
    saveHistory: boolean = true
  ): Promise<AnalysisResult> {
    const response = await apiClient.post<AnalysisResult>('/analyze/skills', {
      user_id: userId,
      candidate_name: candidateName,
      skills,
      user_context: userContext,
      alpha_weight: alphaWeight,
      save_history: saveHistory,
    });
    return response.data;
  },

  async getAnalysisHistory(userId?: string, limit: number = 30): Promise<AnalysisHistoryItem[]> {
    const params: Record<string, string | number> = { limit };
    if (userId) params.user_id = userId;
    const response = await apiClient.get<AnalysisHistoryItem[]>('/analyze/history', { params });
    return response.data;
  },

  async deleteAnalysisHistory(recordId: string): Promise<void> {
    await apiClient.delete(`/analyze/history/${recordId}`);
  },

  async submitAnalysisFeedback(
    recordId: string,
    helpful: boolean,
    note?: string
  ): Promise<{
    status: string;
    record_id: string;
    feedback_helpful: boolean;
    feedback_note?: string | null;
  }> {
    const response = await apiClient.put(`/analyze/history/${recordId}/feedback`, {
      helpful,
      note: note?.trim() || null,
    });
    return response.data;
  },

  // === MASTER POSISI JABATAN (CRUD) ===
  async getRoles(
    includeInactive: boolean = false,
    q?: string,
    skip?: number,
    limit?: number
  ): Promise<JobRole[]> {
    const params: Record<string, string | number | boolean> = {
      include_inactive: includeInactive,
    };
    if (q && q.trim()) params.q = q.trim();
    if (skip !== undefined) params.skip = skip;
    if (limit !== undefined) params.limit = limit;
    const response = await apiClient.get<JobRole[]>('/roles', { params });
    return response.data;
  },

  async createRole(payload: Omit<JobRole, 'id'> & { id?: string }): Promise<JobRole> {
    const response = await apiClient.post<JobRole>('/roles', payload);
    return response.data;
  },

  async updateRole(roleId: string, payload: Partial<JobRole>): Promise<JobRole> {
    const response = await apiClient.put<JobRole>(`/roles/${roleId}`, payload);
    return response.data;
  },

  async deleteRole(
    roleId: string
  ): Promise<{
    status: string;
    deletion_mode?: 'soft' | 'hard';
    referenced_records?: number;
    message?: string;
  }> {
    const response = await apiClient.delete(`/roles/${roleId}`);
    return response.data;
  },

  // === KATALOG KURSUS PELATIHAN (CRUD) ===
  async getCourses(
    skill?: string,
    platform?: string,
    q?: string,
    skip?: number,
    limit?: number
  ): Promise<Course[]> {
    const params: Record<string, string | number> = {};
    if (skill) params.skill = skill;
    if (platform) params.platform = platform;
    if (q && q.trim()) params.q = q.trim();
    if (skip !== undefined) params.skip = skip;
    if (limit !== undefined) params.limit = limit;
    const response = await apiClient.get<Course[]>('/courses', { params });
    return response.data;
  },

  async createCourse(payload: Omit<Course, 'id'> & { id?: string }): Promise<Course> {
    const response = await apiClient.post<Course>('/courses', payload);
    return response.data;
  },

  async updateCourse(courseId: string, payload: Partial<Course>): Promise<Course> {
    const response = await apiClient.put<Course>(`/courses/${courseId}`, payload);
    return response.data;
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`);
  },

  async getMyCourseProgress(): Promise<{
    items: CourseProgressItem[];
    summary: { in_progress: number; completed: number };
  }> {
    const response = await apiClient.get('/courses/progress/me');
    return response.data;
  },

  async updateCourseProgress(
    courseId: string,
    status: CourseProgressStatus,
    certificateUrl?: string
  ): Promise<CourseProgressItem> {
    const response = await apiClient.put<CourseProgressItem>(
      `/courses/${courseId}/progress`,
      { status, certificate_url: certificateUrl || null }
    );
    return response.data;
  },

  // === KAMUS KATA KUNCI & SINONIM SKILL (CRUD) ===
  async getTaxonomies(
    category?: string,
    q?: string,
    skip?: number,
    limit?: number
  ): Promise<SkillTaxonomy[]> {
    const params: Record<string, string | number> = {};
    if (category) params.category = category;
    if (q && q.trim()) params.q = q.trim();
    if (skip !== undefined) params.skip = skip;
    if (limit !== undefined) params.limit = limit;
    const response = await apiClient.get<SkillTaxonomy[]>('/taxonomies', { params });
    return response.data;
  },

  async createTaxonomy(payload: Omit<SkillTaxonomy, 'id'>): Promise<SkillTaxonomy> {
    const response = await apiClient.post<SkillTaxonomy>('/taxonomies', payload);
    return response.data;
  },

  async updateTaxonomy(taxId: string, payload: Partial<SkillTaxonomy>): Promise<SkillTaxonomy> {
    const response = await apiClient.put<SkillTaxonomy>(`/taxonomies/${taxId}`, payload);
    return response.data;
  },

  async deleteTaxonomy(taxId: string): Promise<void> {
    await apiClient.delete(`/taxonomies/${taxId}`);
  },

  // === ANALITIK HRD & RINGKASAN SISTEM ===
  async getPublicCounts() {
    const response = await apiClient.get('/analytics/public-counts');
    return response.data;
  },

  async getAnalyticsSummary() {
    const response = await apiClient.get('/analytics/summary');
    return response.data;
  },
};
