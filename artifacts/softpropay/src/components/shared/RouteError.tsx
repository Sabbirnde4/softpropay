import { Link, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reportLovableError } from "@/lib/lovable-error-reporting";

type Props = {
  error: unknown;
  reset: () => void;
  title?: string;
  description?: string;
  boundary?: string;
};


/**
 * Reusable per-route error boundary UI. Logs the error, reports it, and
 * offers "Try again" (re-runs the loader via router.invalidate) and "Go home".
 */
export function RouteError({
  error,
  reset,
  title = "Something went wrong",
  description = "We couldn't load this page. Please try again in a moment.",
  boundary = "route",
}: Props) {
  const router = useRouter();

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(`[${boundary}]`, error);
    reportLovableError(error, { boundary });
  }, [error, boundary]);

  return (
    <div className="container-page py-16 sm:py-24">
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-6 text-center shadow-card">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-lg font-semibold text-foreground sm:text-xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        {import.meta.env.DEV && error instanceof Error && error.message && (
          <p className="mt-3 rounded-md bg-muted/50 p-2 text-left font-mono text-[11px] text-muted-foreground">
            {error.message}
          </p>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="gap-1.5"
          >
            <RefreshCw className="h-4 w-4" /> Try again
          </Button>
          <Link to="/">
            <Button variant="outline" className="gap-1.5">
              <Home className="h-4 w-4" /> Go home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
