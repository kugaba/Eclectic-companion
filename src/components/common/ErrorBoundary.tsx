import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleClearAndReload = () => {
    try {
      localStorage.clear();
    } catch (e) {
      console.error(e);
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-stone-300 p-6 sm:p-8 shadow-md space-y-5 text-center">
            <div className="w-14 h-14 bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center mx-auto shadow-2xs">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-stone-900">
                {this.props.fallbackTitle || 'Application Encountered a Display Issue'}
              </h2>
              <p className="text-xs text-stone-600 leading-relaxed font-sans max-w-md mx-auto">
                A view rendering error was safely intercepted to protect your site records and prevent data loss.
              </p>
            </div>

            {this.state.error && (
              <div className="bg-stone-50 border border-stone-200 p-3 text-left font-mono text-[11px] text-stone-700 max-h-32 overflow-y-auto whitespace-pre-wrap">
                {this.state.error.message || String(this.state.error)}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={this.handleReset}
                className="w-full sm:w-auto px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold flex items-center justify-center gap-2 border border-stone-900 cursor-pointer shadow-2xs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reload Application</span>
              </button>

              <button
                onClick={this.handleClearAndReload}
                className="w-full sm:w-auto px-4 py-2.5 bg-[#FAF8F5] hover:bg-stone-100 text-stone-800 text-xs font-bold flex items-center justify-center gap-2 border border-stone-300 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Reset Cached State</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
