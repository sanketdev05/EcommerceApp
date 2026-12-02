import * as Sentry from "@sentry/react";

export function getRootError() {
  return {
    // Called when an error is thrown and not caught by an ErrorBoundary.
    onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
      console.warn("Uncaught error", error, errorInfo.componentStack);
    }),
    // Called when React catches an error in an ErrorBoundary.
    onCaughtError: Sentry.reactErrorHandler(),
    // Called when React automatically recovers from errors.
    onRecoverableError: Sentry.reactErrorHandler(),
  };
}
