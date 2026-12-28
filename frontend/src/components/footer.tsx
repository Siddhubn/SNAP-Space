import { Aperture } from "lucide-react";
import type { ViewName } from "@/types/bootstrap";

const VIEW_LABELS: Record<ViewName, string> = {
  home: "Editorial Showcase",
  login: "Focused Auth",
  register: "Focused Auth",
  gallery: "Neutral Gallery Canvas",
  upload: "Warm Studio Upload",
};

export function Footer({ view }: { view: ViewName }) {
  return (
    <footer className="mt-auto border-t border-border/70 bg-background/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <Aperture className="size-3.5 text-primary" />
          <span className="font-medium text-foreground">SnapSpace v2</span>
          <span aria-hidden="true">·</span>
          <span>Built by Siddharth B N &amp; Mohammad Zaidaan Shiraz</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-2.5 py-0.5 text-[11px]">
            <span
              className="size-1.5 rounded-full"
              style={{ backgroundColor: "var(--ambient-swatch, var(--primary))" }}
            />
            Surface: {VIEW_LABELS[view]}
          </span>
        </div>
      </div>
    </footer>
  );
}
