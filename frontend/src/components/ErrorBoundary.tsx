import React, { Component, ErrorInfo, ReactNode } from 'react';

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
    console.error('StockPro React ErrorBoundary caught an error:', error, errorInfo);
  }

  public handleReload = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: 'radial-gradient(circle at 10% 10%, rgba(16, 185, 129, 0.1) 0%, transparent 50%), radial-gradient(circle at 90% 90%, rgba(99, 102, 241, 0.08) 0%, transparent 50%), #f8fafc',
            color: '#0f172a',
            textAlign: 'center',
            fontFamily: 'sans-serif',
          }}
        >
          <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🔄</div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            StockPro Ziguinchor
          </h2>
          <p style={{ color: '#64748b', maxWidth: '440px', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
            Une anomalie temporaire a été interceptée. Cliquez ci-dessous pour recharger l'interface en toute sécurité.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{
              padding: '0.85rem 1.75rem',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)',
            }}
          >
            Accéder à StockPro ➔
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
