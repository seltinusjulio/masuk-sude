import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetStorage = () => {
    try {
      localStorage.removeItem('masuk_sude_user_settings_v1');
    } catch {
      // Ignore
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0E0E0D] text-[#F2F2EE] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full rounded-lg border border-[#2B2B27] bg-[#161614] p-7 space-y-5">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[#E55635]">Pemulihan Kanvas</p>
              <h1 className="font-display text-xl font-semibold tracking-tight text-[#F2F2EE]">
                Terjadi kendala pada tampilan
              </h1>
              <p className="text-xs text-[#A3A39B] leading-relaxed">
                Aplikasi mendeteksi kendala pada memori peramban. Foto Anda tetap aman di perangkat lokal.
              </p>
              {this.state.error?.message && (
                <div className="mt-3 rounded-md bg-[#0E0E0D] border border-[#242421] p-3 font-mono text-[11px] text-[#E55635] overflow-x-auto max-h-24">
                  {this.state.error.message}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 flex items-center justify-center gap-2 rounded-md bg-[#F2F2EE] text-[#141413] px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={this.handleResetStorage}
                className="flex-1 flex items-center justify-center gap-2 rounded-md border border-[#31312D] bg-transparent px-4 py-2.5 text-xs font-medium text-[#A3A39B] hover:text-[#F2F2EE] hover:border-[#4A4A44] transition-colors cursor-pointer"
              >
                <span>Pulihkan Setelan</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
