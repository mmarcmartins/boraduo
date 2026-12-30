import { Component, type ErrorInfo, type ReactNode } from "react";
import type { AuthUser } from "@/types";
import { ServerErrorView } from "./ServerErrorView";

export interface GlobalErrorBoundaryProps {
  children: ReactNode;
  user?: AuthUser | null;
  homeHref?: string;
}

interface GlobalErrorBoundaryState {
  hasError: boolean;
}

export class GlobalErrorBoundary extends Component<
  GlobalErrorBoundaryProps,
  GlobalErrorBoundaryState
> {
  override state: GlobalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): GlobalErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled by fallback UI; avoid leaking sensitive state to users.
  }

  override render() {
    if (this.state.hasError) {
      return (
        <ServerErrorView
          user={this.props.user ?? null}
          homeHref={this.props.homeHref ?? "/"}
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
