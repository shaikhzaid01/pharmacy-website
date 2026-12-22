import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = {
        hasError: false,
        error: null,
    };

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            error,
        };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        if (import.meta.env.DEV) {
            console.error('ErrorBoundary caught an error:', error, errorInfo);
        }
    }

    private handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                            <AlertTriangle className="h-8 w-8" />
                        </div>

                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                            Something went wrong
                        </h1>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            An unexpected error occurred while rendering this page. Please reload the page or return to the homepage.
                        </p>

                        {import.meta.env.DEV && this.state.error?.message && (
                            <pre className="mt-4 max-h-32 overflow-auto rounded-xl bg-red-50 p-3 text-left font-mono text-xs text-red-700 whitespace-pre-wrap">
                                {this.state.error.message}
                            </pre>
                        )}

                        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={this.handleReload}
                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 cursor-pointer"
                            >
                                <RotateCcw className="h-4 w-4" />
                                <span>Reload Page</span>
                            </button>

                            <a
                                href="/"
                                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <Home className="h-4 w-4" />
                                <span>Go to Homepage</span>
                            </a>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
