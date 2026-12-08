import { Component, type ReactNode } from "react";
export default class ErrorBoundary extends Component<
  { children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    if (this.state.error)
      return (
        <div className="empty">
          <h1>Ceva nu a mers cum trebuie.</h1>
          <p>
            Datele salvate rămân pe dispozitiv. Reîncarcă aplicația pentru a
            încerca din nou.
          </p>
          <button className="btn primary" onClick={() => location.reload()}>
            Reîncarcă
          </button>
        </div>
      );
    return this.props.children;
  }
}
