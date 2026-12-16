import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { extractApiError } from '../services/api';
import { ToastProvider, useToast } from '../components/common/ToastProvider';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { AdminSystemView } from '../components/dashboard/AdminSystemView';
import { CareerPathPage } from '../pages/CareerPathPage';
import { JobRole } from '../types';

describe('extractApiError (Sprint 1-2 Error Handling)', () => {
  it('parses FastAPI string detail and Pydantic 422 validation list cleanly', () => {
    expect(
      extractApiError({ response: { data: { detail: 'Email sudah terdaftar.' } } }, 'Fallback')
    ).toBe('Email sudah terdaftar.');

    expect(
      extractApiError(
        {
          response: {
            data: {
              detail: [{ msg: 'Value error, Kata sandi minimal 8 karakter.' }],
            },
          },
        },
        'Fallback'
      )
    ).toBe('Kata sandi minimal 8 karakter.');

    expect(extractApiError({}, 'Pesan default')).toBe('Pesan default');
  });
});

describe('ToastProvider & Accessible Confirm Dialog (S2-03 / S2-04b)', () => {
  const Harness: React.FC<{ onResult: (ok: boolean) => void }> = ({ onResult }) => {
    const { showToast, confirmAction } = useToast();
    return (
      <div>
        <button type="button" onClick={() => showToast('Data tersimpan', 'success')}>
          Trigger Toast
        </button>
        <button
          type="button"
          onClick={async () => {
            const ok = await confirmAction({
              title: 'Konfirmasi Hapus',
              message: 'Hapus item ini?',
              confirmLabel: 'Ya, Hapus',
            });
            onResult(ok);
          }}
        >
          Trigger Confirm
        </button>
      </div>
    );
  };

  it('displays toast notifications and resolves accessible confirm dialog', async () => {
    const onResult = vi.fn();
    render(
      <ToastProvider>
        <Harness onResult={onResult} />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Trigger Toast'));
    expect(screen.getByText('Data tersimpan')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Trigger Confirm'));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Konfirmasi Hapus')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Ya, Hapus'));
    await waitFor(() => expect(onResult).toHaveBeenCalledWith(true));
  });
});

describe('ErrorBoundary (S2-06b)', () => {
  it('catches child render errors and renders recovery UI', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const suppressJsdomError = (ev: ErrorEvent) => ev.preventDefault();
    window.addEventListener('error', suppressJsdomError);

    const Broken: React.FC = () => {
      throw new Error('Chunk gagal dimuat');
    };

    try {
      render(
        <ErrorBoundary>
          <Broken />
        </ErrorBoundary>
      );

      expect(screen.getByText('Gagal Memuat Halaman')).toBeInTheDocument();
      expect(screen.getByText('Chunk gagal dimuat')).toBeInTheDocument();
      expect(screen.getByText('Coba Lagi')).toBeInTheDocument();
    } finally {
      window.removeEventListener('error', suppressJsdomError);
      consoleSpy.mockRestore();
    }
  });
});

describe('AdminSystemView Live NLP & Cache Status (S2-02b / S3-01)', () => {
  it('renders live TF-IDF cache telemetry and Neural SBERT badge accurately', () => {
    const { rerender } = render(
      <AdminSystemView
        stats={{
          total_job_roles: 16,
          total_courses: 30,
          total_taxonomy_terms: 51,
          total_users: 4,
          total_evaluations_run: 18,
          nlp_engine: {
            is_neural: false,
            model_type: 'TF-IDF N-Gram Cached (Bilingual ID+EN Fallback)',
          },
          role_vector_cache: {
            is_warm: true,
            cached_roles_count: 16,
            hits: 12,
            version: 2,
          },
        }}
      />
    );

    expect(screen.getByText('TF-IDF Cached')).toBeInTheDocument();
    expect(screen.getByText(/16 role.*12 hit.*v2/)).toBeInTheDocument();
    expect(screen.getByText('4 Akun')).toBeInTheDocument();

    rerender(
      <AdminSystemView
        stats={{
          total_job_roles: 16,
          total_courses: 30,
          total_taxonomy_terms: 51,
          total_users: 4,
          nlp_engine: {
            is_neural: true,
            model_type: 'SentenceTransformer (all-MiniLM-L6-v2 - 384d)',
          },
          role_vector_cache: {
            is_warm: false,
            cached_roles_count: 0,
            hits: 0,
            version: 0,
          },
        }}
      />
    );

    expect(screen.getByText('Neural SBERT')).toBeInTheDocument();
  });
});

describe('CareerPathPage RBAC & Search Filtering (S2-05)', () => {
  const sampleRoles: JobRole[] = [
    {
      id: 'role_be',
      title: 'Backend Developer',
      division: 'Software Engineering',
      career_level: 'Mid-Senior',
      description: 'Membangun REST API Python dan FastAPI.',
      required_skills: ['Python', 'FastAPI', 'PostgreSQL'],
      is_active: true,
    },
    {
      id: 'role_ux',
      title: 'UI/UX Designer',
      division: 'Product Design',
      career_level: 'Mid',
      description: 'Merancang antarmuka Figma.',
      required_skills: ['Figma', 'User Research'],
      is_active: true,
    },
  ];

  it('filters roles by skill and enforces RBAC on management button', () => {
    const onNav = vi.fn();
    const { rerender } = render(
      <CareerPathPage roles={sampleRoles} currentRole="employee" onNavigateRolesCrud={onNav} />
    );

    expect(screen.queryByText('Kelola Master Jabatan')).not.toBeInTheDocument();
    expect(screen.getByText('Backend Developer')).toBeInTheDocument();
    expect(screen.getByText('UI/UX Designer')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Cari posisi karier/i), {
      target: { value: 'Figma' },
    });
    expect(screen.queryByText('Backend Developer')).not.toBeInTheDocument();
    expect(screen.getByText('UI/UX Designer')).toBeInTheDocument();

    rerender(
      <CareerPathPage roles={sampleRoles} currentRole="hrd" onNavigateRolesCrud={onNav} />
    );
    fireEvent.click(screen.getByText('Kelola Master Jabatan'));
    expect(onNav).toHaveBeenCalledTimes(1);
  });
});
