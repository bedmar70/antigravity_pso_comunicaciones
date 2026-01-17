import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        // You can also log the error to an error reporting service
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-900 text-white p-8">
                    <div className="max-w-xl rounded-lg border border-red-500/30 bg-red-900/20 p-8 shadow-2xl">
                        <h1 className="mb-4 text-2xl font-bold text-red-500">¡Algo salió mal!</h1>
                        <p className="mb-6 text-gray-300">
                            La aplicación ha encontrado un error crítico y no puede continuar.
                        </p>
                        <div className="mb-6 overflow-auto rounded bg-black/50 p-4 font-mono text-sm text-red-300 border border-white/10 max-h-60">
                            {this.state.error && this.state.error.toString()}
                            <br />
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </div>
                        <button
                            onClick={() => window.location.reload()}
                            className="rounded bg-red-600 px-4 py-2 font-bold text-white hover:bg-red-700 transition-colors shadow-lg"
                        >
                            Recargar Aplicación
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
