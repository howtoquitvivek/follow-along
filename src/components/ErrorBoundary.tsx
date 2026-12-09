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
        <div className="flex min-h-screen items-center justify-center bg-[#F7F8F7] p-6 text-zinc-900">
          <div className="w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 space-y-4">
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="text-xs leading-relaxed text-zinc-500">
              {this.state.error.message}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-medium text-white"
              >
                Reload
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700"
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
