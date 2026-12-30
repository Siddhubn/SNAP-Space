import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  title: string;
  variant?: "success" | "destructive" | "info";
}

interface ToastContextValue {
  pushToast: (title: string, variant?: ToastItem["variant"]) => void;
}

const ToastContext = React.createContext<ToastContextValue>({
  pushToast: () => {},
});

export function useToast() {
  return React.useContext(ToastContext);
}

export function ToastProvider({
  initialFlashes = [],
  children,
}: {
  initialFlashes?: { category: string; message: string }[];
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = React.useState<ToastItem[]>(() =>
    initialFlashes.map((f, idx) => ({
      id: `flash-${idx}-${Date.now()}`,
      title: f.message,
      variant:
        f.category === "success"
          ? "success"
          : f.category === "danger" || f.category === "error"
            ? "destructive"
            : "info",
    }))
  );

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = React.useCallback(
    (title: string, variant: ToastItem["variant"] = "info") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, title, variant }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  React.useEffect(() => {
    if (initialFlashes.length === 0) return;
    const timer = window.setTimeout(() => setToasts([]), 5000);
    return () => window.clearTimeout(timer);
  }, [initialFlashes]);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg backdrop-blur-md",
              t.variant === "success" &&
                "border-emerald-500/30 bg-card/95 text-card-foreground",
              t.variant === "destructive" &&
                "border-destructive/40 bg-card/95 text-destructive",
              (!t.variant || t.variant === "info") &&
                "border-border bg-card/95 text-card-foreground"
            )}
          >
            {t.variant === "success" && (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
            )}
            {t.variant === "destructive" && (
              <AlertCircle className="size-4 shrink-0 text-destructive" />
            )}
            {(!t.variant || t.variant === "info") && (
              <Info className="size-4 shrink-0 text-primary" />
            )}
            <span className="flex-1 leading-snug">{t.title}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
