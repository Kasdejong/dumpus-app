import { useEffect } from "react";

export type FailureStep =
  | "process"
  | "status"
  | "download"
  | "import"
  // A package read from its file.
  | "read"
  | "open"
  | "switch"
  | "crash"
  | "uncaught";

/**
 * Same as `scrub` in `api/src/app.py`: a message could quote a link, whose UPN
 * is the key of its blob, and that must not leave the device.
 */
function scrub(text: string) {
  return (
    text
      .split(/\s+/)
      .map((word) => (word.includes("://") ? "<url>" : word))
      .join(" ")
      .replace(/[\w+/=.%-]{24,}/g, "<token>")
      .slice(0, 200)
      // Half an emoji, which the API refuses.
      .replace(/[\ud800-\udbff]$/, "")
  );
}

/** The error screens' small print, so that a screenshot says what failed. */
export function failureCode(error: unknown, step: FailureStep) {
  const name = error instanceof Error ? scrub(error.name) : undefined;
  return [step, name].filter(Boolean).join("-");
}

/** Reports nothing: the local build sends no request to the dumpus servers. */
export async function reportClientError(_report: {
  error: unknown;
  step: FailureStep;
  packageID?: string;
  baseURL?: string;
}) {}

export function useFailureReport(
  step: FailureStep,
  error: unknown,
  packageID?: string,
  baseURL?: string,
) {
  useEffect(() => {
    if (error) reportClientError({ error, step, packageID, baseURL });
  }, [step, error, packageID, baseURL]);
}

/** For what no screen catches, which otherwise only shows as a spinner. */
export function useUncaughtErrorReports() {
  useEffect(() => {
    function onError({ error }: ErrorEvent) {
      // Null for a script from another origin, which has nothing to tell.
      if (error) reportClientError({ error, step: "uncaught" });
    }
    function onRejection({ reason }: PromiseRejectionEvent) {
      reportClientError({ error: reason, step: "uncaught" });
    }
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
}
