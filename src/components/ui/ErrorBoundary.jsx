import { Component } from 'react';

// Catches render errors (including WebGL start-up failures) so the user sees
// a readable message instead of an empty page.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Virtual Mobile Store crashed:', error, info);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          background: '#07080c',
          color: '#eef1f7',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ maxWidth: 420, textAlign: 'center' }}>
          <h1 style={{ fontSize: 20, margin: '0 0 12px' }}>Something went wrong</h1>
          <p style={{ fontSize: 14, lineHeight: 1.5, color: '#8a93a6' }}>
            The 3D scene could not start on this device or browser. Try reloading. If it keeps
            happening, use Chrome for Android with hardware acceleration enabled.
          </p>
          <pre
            style={{
              fontSize: 11,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: '#ff6b6b',
              textAlign: 'left',
              maxHeight: 140,
              overflow: 'auto',
            }}
          >
            {String(error?.message || error)}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 12,
              minHeight: 44,
              padding: '0 24px',
              borderRadius: 999,
              border: 'none',
              background: '#7cf7c6',
              color: '#06140f',
              fontWeight: 600,
            }}
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
