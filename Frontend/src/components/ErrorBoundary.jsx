import { Component } from 'react';

/** Catches render errors anywhere below it and shows a recoverable state. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="empty-state" style={{ padding: '80px 24px' }}>
          <div className="icon">⚠️</div>
          <h4>Something went wrong</h4>
          <p>An unexpected error occurred while rendering this page. Please refresh.</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
