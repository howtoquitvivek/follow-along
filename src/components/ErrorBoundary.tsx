import { Component, type ErrorInfo, type ReactNode } from 'react';
import { storageService } from '../services/storageService';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application render error:', error, info);
  }

  handleReset = () => {
    storageService.clearAllData();
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-6 text-[#111827]">
          <div className="w-full max-w-sm rounded-2xl border border-[#D1D5DB] bg-white p-6 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
            <h1 className="font-display text-lg font-semibold text-[#263D5A]">
              Something went wrong
            </h1>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              {this.state.error.message}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 rounded-xl bg-[#263D5A] px-3 py-2 text-sm font-semibold text-white"
              >
                Reload
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 rounded-xl border border-[#D1D5DB] bg-white px-3 py-2 text-sm font-semibold text-[#111827]"
              >
                Reset data
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
