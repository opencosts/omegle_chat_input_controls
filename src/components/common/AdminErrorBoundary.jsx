import { Component } from 'react';

export default class AdminErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Admin console rendering failed.', error, info);
  }

  render() {
    if (this.state.error) {
      const message = this.state.error instanceof Error
        ? this.state.error.message
        : 'An unexpected rendering error occurred.';
      return (
        <main className="admin-gate" role="alert">
          <div className="admin-gate-card">
            <h1>Admin page could not be displayed</h1>
            <p>{message}</p>
            <button className="admin-primary-button" type="button" onClick={() => this.setState({ error: null })}>
              Try again
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
