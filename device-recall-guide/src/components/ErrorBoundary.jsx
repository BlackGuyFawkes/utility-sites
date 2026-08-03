import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('Unhandled UI error', error, info); }
  render() {
    if (this.state.error) {
      return <section className="container section"><div className="error-card"><h1>This page could not load</h1><p>Refresh the page. If the problem continues, use the recall search or verify the record directly with FDA.</p><a className="button" href="/recalls">Open recall directory</a></div></section>;
    }
    return this.props.children;
  }
}
