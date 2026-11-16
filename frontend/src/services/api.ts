import axios from 'axios';
import { AnalysisResult, JobRole, Course } from '../types';

const API_BASE_URL = '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

export const apiService = {
  // 1. Upload dan Analisis Resume PDF
  async uploadResume(
    file: File, 
    candidateName: string = 'Kandidat Pengguna', 
    alphaWeight: number = 0.6
  ): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('candidate_name', candidateName);
    formData.append('alpha_weight', alphaWeight.toString());

    const response = await apiClient.post<AnalysisResult>('/analyze/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // 2. Evaluasi Berdasarkan Daftar Skill Manual (UC-03)
  async analyzeSkills(
    skills: string[], 
    candidateName: string = 'Kandidat Mandiri',
    userContext?: string, 
    alphaWeight: number = 0.6
  ): Promise<AnalysisResult> {
    const response = await apiClient.post<AnalysisResult>('/analyze/skills', {
      candidate_name: candidateName,
      skills,
      user_context: userContext,
      alpha_weight: alphaWeight,
    });
    return response.data;
  },

  // 3. Ambil Seluruh Data Master Posisi Jabatan
  async getRoles(): Promise<JobRole[]> {
    const response = await apiClient.get<JobRole[]>('/roles');
    return response.data;
  },

  // 4. Ambil Modul Pelatihan Terkurasi
  async getCourses(skill?: string, platform?: string): Promise<Course[]> {
    const params: Record<string, string> = {};
    if (skill) params.skill = skill;
    if (platform) params.platform = platform;
    const response = await apiClient.get<Course[]>('/courses', { params });
    return response.data;
  },

  // 5. Ambil Ringkasan Metrik Analitik Organisasi
  async getAnalyticsSummary() {
    const response = await apiClient.get('/analytics/summary');
    return response.data;
  },
};
