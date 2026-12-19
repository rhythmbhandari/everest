import { Component } from "react";

// Catches a render error in a 3D view and hands over to the page's fallback.
// Shared by the expedition and Downhill. `label` prefixes the console entry.
export default class SceneErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(`[${this.props.label ?? "everest"}] 3D view failed`, error, info?.componentStack);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
