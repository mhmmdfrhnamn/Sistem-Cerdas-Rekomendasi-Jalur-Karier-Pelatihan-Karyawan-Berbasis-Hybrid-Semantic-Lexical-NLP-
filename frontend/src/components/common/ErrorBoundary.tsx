import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg =
      error instanceof Error && error.message
        ? error.message
        : 'Terjadi kesalahan saat memuat modul halaman.';
    return {
      hasError: true,
      errorMessage: msg,
    };
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="spark-card p-8 sm:p-10 max-w-lg mx-auto my-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-[16px] bg-[#FEE2E2] text-[#DC2626] mx-auto flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-extrabold text-[#0B130F]">
              Gagal Memuat Halaman
            </h3>
            <p className="text-xs text-[#6C7E75] leading-relaxed">
              {this.state.errorMessage}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="spark-btn-light"
            >
              Coba Lagi
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="spark-btn-primary"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#B4F105]" />
              <span>Muat Ulang Aplikasi</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
