import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, type ReactNode } from "react";
import i18n from "../lib/i18n";
type Props = { children: ReactNode };
type State = { hasError: boolean };
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    console.error("TABENAVI interface error", error.message);
  }
  render() {
    if (this.state.hasError)
      return (
        <main
          className="empty-state"
          style={{ minHeight: "100vh" }}
          role="alert"
        >
          <AlertTriangle size={40} />
          <h2>{i18n.t("error")}</h2>
          <p>{i18n.t("networkError")}</p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            <RotateCcw size={16} />
            {i18n.t("retry")}
          </button>
        </main>
      );
    return this.props.children;
  }
}
