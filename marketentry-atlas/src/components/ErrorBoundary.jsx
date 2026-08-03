import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error) { console.error('MarketEntry Atlas render error', error); }
  render() {
    if (this.state.hasError) {
      return (
        <main className="container section">
          <div className="error-card">
            <h1>This page could not be displayed</h1>
            <p>Reload the page. If the problem continues, return to the market directory.</p>
            <a className="button" href="/markets">Open market directory</a>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
