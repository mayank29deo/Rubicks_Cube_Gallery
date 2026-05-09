import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Surface to the dev console too.
    // eslint-disable-next-line no-console
    console.error('[Cubed ErrorBoundary]', error, info);
    this.setState({ info });
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh',
          padding: '40px',
          fontFamily: 'monospace',
          color: '#ffe0e0',
          background: '#1a0610',
          overflowY: 'auto',
        }}>
          <h1 style={{ color: '#ff5c7a', fontSize: 22, marginBottom: 12 }}>
            Cubed crashed at render
          </h1>
          <p style={{ marginBottom: 16, color: '#ffb0b0' }}>
            {String(this.state.error?.message || this.state.error)}
          </p>
          <pre style={{
            whiteSpace: 'pre-wrap',
            fontSize: 12,
            background: 'rgba(0,0,0,0.4)',
            padding: 12,
            borderRadius: 8,
            border: '1px solid rgba(255,92,122,0.3)',
            maxWidth: '100%',
            overflow: 'auto',
          }}>
            {this.state.error?.stack}
          </pre>
          {this.state.info?.componentStack && (
            <pre style={{
              whiteSpace: 'pre-wrap',
              fontSize: 11,
              marginTop: 16,
              color: '#ffb0b0',
              background: 'rgba(0,0,0,0.4)',
              padding: 12,
              borderRadius: 8,
            }}>
              {this.state.info.componentStack}
            </pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
