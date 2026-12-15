import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
} from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  confirmAction: (options: ConfirmOptions) => Promise<boolean>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus digunakan di dalam ToastProvider.');
  }
  return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const confirmResolverRef = useRef<((value: boolean) => void) | null>(null);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = nextIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const confirmAction = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise<boolean>((resolve) => {
      if (confirmResolverRef.current) {
        confirmResolverRef.current(false);
      }
      confirmResolverRef.current = resolve;
      setConfirmState(options);
    });
  }, []);

  const resolveConfirm = useCallback((result: boolean) => {
    if (confirmResolverRef.current) {
      confirmResolverRef.current(result);
      confirmResolverRef.current = null;
    }
    setConfirmState(null);
  }, []);

  useEffect(() => {
    if (!confirmState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') resolveConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmState, resolveConfirm]);

  const toastStyles: Record<
    ToastType,
    { box: string; icon: React.ReactNode }
  > = {
    success: {
      box: 'bg-[#051C12] text-white border-[#22C55E]/40',
      icon: <CheckCircle2 className="w-4 h-4 text-[#B4F105] flex-shrink-0" />,
    },
    error: {
      box: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      icon: <AlertCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />,
    },
    warning: {
      box: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      icon: <AlertTriangle className="w-4 h-4 text-[#F59E0B] flex-shrink-0" />,
    },
    info: {
      box: 'bg-white text-[#0B130F] border-[#E9EFEF]',
      icon: <Info className="w-4 h-4 text-[#072F1F] flex-shrink-0" />,
    },
  };

  return (
    <ToastContext.Provider value={{ showToast, confirmAction }}>
      {children}

      {/* Floating Spark Toast Stack */}
      <div
        aria-live="polite"
        className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none print:hidden"
      >
        {toasts.map((toast) => {
          const style = toastStyles[toast.type];
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto px-4 py-3.5 rounded-[16px] border shadow-spark-lg flex items-start gap-3 text-xs font-semibold leading-snug transition-all ${style.box}`}
            >
              <div className="mt-0.5">{style.icon}</div>
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="opacity-70 hover:opacity-100 cursor-pointer flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Custom Spark Confirm Dialog */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spark-confirm-title"
          className="fixed inset-0 bg-[#051C12]/60 backdrop-blur-xs z-[110] flex items-center justify-center p-4 print:hidden"
        >
          <div className="bg-white rounded-[24px] border border-[#E9EFEF] shadow-spark-lg w-full max-w-md p-6 sm:p-7 space-y-5">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-11 h-11 rounded-[14px] flex items-center justify-center flex-shrink-0 ${
                  confirmState.danger !== false
                    ? 'bg-[#FEE2E2] text-[#DC2626]'
                    : 'bg-[#051C12] text-[#B4F105]'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3
                  id="spark-confirm-title"
                  className="text-base font-extrabold text-[#0B130F] leading-snug"
                >
                  {confirmState.title}
                </h3>
                <p className="text-xs text-[#6C7E75] mt-1.5 leading-relaxed">
                  {confirmState.message}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E9EFEF] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="spark-btn-light"
              >
                {confirmState.cancelLabel || 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => resolveConfirm(true)}
                className={
                  confirmState.danger !== false
                    ? 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[14px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold transition-colors cursor-pointer'
                    : 'spark-btn-primary'
                }
              >
                {confirmState.confirmLabel || 'Ya, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};
