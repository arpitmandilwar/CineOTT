import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold">Something went wrong.</h1>
        <p className="mt-3 text-muted">{String(this.state.error.message)}</p>
        <button onClick={() => window.location.reload()} className="btn-primary mt-6">
          Reload
        </button>
      </div>
    );
  }
}