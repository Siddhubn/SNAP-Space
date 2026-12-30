import { Camera } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <Camera className="size-3.5 text-foreground" />
          <span className="font-medium text-foreground">SnapSpace</span>
        </div>
        <p>Siddharth B N &amp; Mohammad Zaidaan Shiraz</p>
      </div>
    </footer>
  );
}
