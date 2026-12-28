import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Grid2x2,
  Grid3x3,
  Images,
  LayoutGrid,
  Loader2,
  Maximize2,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { BootstrapPayload, PhotoItem } from "@/types/bootstrap";
import { cn, formatBytes } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";

type Density = "compact" | "comfortable" | "large";

const DENSITY_CLASSES: Record<Density, string> = {
  compact: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5",
  comfortable: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5",
  large: "grid-cols-1 md:grid-cols-2 gap-6",
};

export function GalleryView({
  bootstrap,
  onPhotoCountChange,
}: {
  bootstrap: BootstrapPayload;
  onPhotoCountChange?: (count: number) => void;
}) {
  const { pushToast } = useToast();

  const [photos, setPhotos] = React.useState<PhotoItem[]>(
    bootstrap.photos ?? []
  );
  const [query, setQuery] = React.useState("");
  const [density, setDensity] = React.useState<Density>("comfortable");
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<PhotoItem | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  const filteredPhotos = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return photos;
    return photos.filter(
      (p) =>
        p.filename.toLowerCase().includes(q) ||
        (p.ext ?? "").toLowerCase().includes(q)
    );
  }, [photos, query]);

  const activePhoto =
    activeIndex !== null ? filteredPhotos[activeIndex] ?? null : null;

  React.useEffect(() => {
    if (activeIndex === null || filteredPhotos.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredPhotos.length
        );
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filteredPhotos.length]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/photos/${pendingDelete.id}`, {
        method: "DELETE",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          "X-CSRFToken": bootstrap.csrfToken,
        },
      });
      if (!res.ok) {
        throw new Error("Delete failed");
      }
      const next = photos.filter((p) => p.id !== pendingDelete.id);
      setPhotos(next);
      onPhotoCountChange?.(next.length);
      if (activePhoto?.id === pendingDelete.id) {
        setActiveIndex(null);
      }
      pushToast(`Deleted "${pendingDelete.filename}"`, "success");
    } catch {
      window.location.href = `/delete/${pendingDelete.id}`;
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Gallery Header */}
      <div className="animate-fade-up flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-baseline gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Gallery
            </h1>
            <span className="font-mono text-xs text-muted-foreground">
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Click any photograph to open fullscreen view.
          </p>
        </div>

        <Button asChild size="default">
          <a href="/upload">
            <Upload className="size-4" />
            Upload Photo
          </a>
        </Button>
      </div>

      {/* Toolbar: Search + Density */}
      {photos.length > 0 && (
        <div className="animate-fade-up-delay mb-6 flex flex-col gap-3 rounded-lg border border-border bg-card p-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(null);
              }}
              placeholder="Search by filename or format..."
              aria-label="Filter photos"
              className="h-9 pl-9 pr-8"
              data-testid="gallery-search"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {query && (
              <span className="text-xs text-muted-foreground">
                Showing {filteredPhotos.length} of {photos.length}
              </span>
            )}
            <div
              role="group"
              aria-label="Grid density"
              className="inline-flex items-center rounded-md border border-border bg-background p-0.5"
            >
              {(
                [
                  { id: "compact", label: "Compact grid", Icon: Grid3x3 },
                  {
                    id: "comfortable",
                    label: "Comfortable grid",
                    Icon: LayoutGrid,
                  },
                  { id: "large", label: "Large grid", Icon: Grid2x2 },
                ] as const
              ).map(({ id, label, Icon }) => (
                <Tooltip key={id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setDensity(id)}
                      aria-label={label}
                      aria-pressed={density === id}
                      data-testid={`density-${id}`}
                      className={cn(
                        "inline-flex size-8 items-center justify-center rounded transition-colors duration-150 cursor-pointer",
                        density === id
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <Icon className="size-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty States */}
      {photos.length === 0 ? (
        <div
          data-testid="empty-gallery"
          className="animate-fade-up flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-20 text-center"
        >
          <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-secondary text-foreground">
            <Images className="size-6" />
          </div>
          <h2 className="text-base font-semibold text-foreground">
            Your gallery is empty
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Upload a PNG, JPG, JPEG, or GIF image to start your collection.
          </p>
          <Button asChild size="default" className="mt-5">
            <a href="/upload">
              <Upload className="size-4" />
              Upload Photo
            </a>
          </Button>
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Search className="mb-3 size-7 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No matching photographs
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No files matched &ldquo;{query}&rdquo;.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setQuery("")}
          >
            Clear search
          </Button>
        </div>
      ) : (
        /* Photo Grid with Staggered Cinematic Reveal */
        <div
          className={cn("grid", DENSITY_CLASSES[density])}
          data-testid="photo-grid"
        >
          {filteredPhotos.map((photo, index) => (
            <article
              key={photo.id}
              data-testid={`photo-card-${photo.id}`}
              style={{ "--stagger": Math.min(index, 12) } as React.CSSProperties}
              className="gallery-card animate-card-reveal group overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Open ${photo.filename} in lightbox`}
                  className="block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={photo.url}
                    alt={photo.filename}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </button>

                {/* Hover Actions */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-end gap-1.5 bg-gradient-to-b from-black/60 via-black/20 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`View ${photo.filename}`}
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-md bg-zinc-950/75 text-white backdrop-blur-xs transition-colors hover:bg-zinc-950 cursor-pointer"
                      >
                        <Maximize2 className="size-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Preview</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={photo.url}
                        download={photo.filename}
                        aria-label={`Download ${photo.filename}`}
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-md bg-zinc-950/75 text-white backdrop-blur-xs transition-colors hover:bg-zinc-950"
                      >
                        <Download className="size-3.5" />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>Download</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(photo)}
                        aria-label={`Delete ${photo.filename}`}
                        data-testid={`delete-photo-${photo.id}`}
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-md bg-red-600/90 text-white transition-colors hover:bg-red-600 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Delete</TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border px-3.5 py-2.5">
                <p
                  className="truncate text-sm font-medium text-card-foreground"
                  title={photo.filename}
                >
                  {photo.filename}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                    {photo.ext || "IMG"}
                  </Badge>
                  {photo.sizeBytes ? (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {formatBytes(photo.sizeBytes)}
                    </span>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Dialog */}
      <Dialog
        open={activePhoto !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          data-testid="lightbox-dialog"
          className="max-w-5xl overflow-hidden border-zinc-800 bg-zinc-950 p-0 text-zinc-100"
        >
          <DialogTitle className="sr-only">
            {activePhoto?.filename ?? "Photo preview"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Fullscreen photograph preview with keyboard navigation.
          </DialogDescription>

          {activePhoto && (
            <div className="flex flex-col">
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="truncate text-sm font-medium text-zinc-50">
                    {activePhoto.filename}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-zinc-700 bg-zinc-900 text-[10px] text-zinc-200"
                  >
                    {activePhoto.ext || "IMG"}
                  </Badge>
                  {activePhoto.sizeBytes ? (
                    <span className="hidden font-mono text-xs text-zinc-400 sm:inline">
                      {formatBytes(activePhoto.sizeBytes)}
                    </span>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="mr-1 font-mono text-xs text-zinc-400">
                    {(activeIndex ?? 0) + 1} / {filteredPhotos.length}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="text-zinc-200 hover:bg-zinc-800 hover:text-white"
                  >
                    <a href={activePhoto.url} download={activePhoto.filename}>
                      <Download className="size-4" />
                      <span className="hidden sm:inline">Download</span>
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPendingDelete(activePhoto)}
                    className="text-red-400 hover:bg-red-500/15 hover:text-red-300"
                  >
                    <Trash2 className="size-4" />
                    <span className="hidden sm:inline">Delete</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setActiveIndex(null)}
                    aria-label="Close lightbox"
                    className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>

              {/* Image Stage */}
              <div className="relative flex min-h-[55vh] max-h-[75vh] items-center justify-center bg-black p-4 sm:p-6">
                {filteredPhotos.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Previous photo"
                    data-testid="lightbox-prev"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === null
                          ? null
                          : (prev - 1 + filteredPhotos.length) %
                            filteredPhotos.length
                      )
                    }
                    className="absolute left-3 z-10 size-10 rounded-full border border-zinc-700 bg-zinc-950/85 text-white hover:bg-zinc-900 hover:text-white"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                )}

                <img
                  key={activePhoto.id}
                  src={activePhoto.url}
                  alt={activePhoto.filename}
                  className="animate-image-reveal max-h-[68vh] max-w-full rounded-md object-contain"
                />

                {filteredPhotos.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Next photo"
                    data-testid="lightbox-next"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev === null
                          ? null
                          : (prev + 1) % filteredPhotos.length
                      )
                    }
                    className="absolute right-3 z-10 size-10 rounded-full border border-zinc-700 bg-zinc-950/85 text-white hover:bg-zinc-900 hover:text-white"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                )}
              </div>

              {/* Footer Hint */}
              <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-2 text-xs text-zinc-400">
                <span>Arrow keys to navigate, Esc to close</span>
                <span className="font-mono text-[11px]">
                  {activePhoto.filename}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Safe Delete Confirmation AlertDialog */}
      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent data-testid="delete-confirm-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete photograph?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{pendingDelete?.filename}&rdquo; will be permanently
              removed from your gallery. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              disabled={deleting}
              data-testid="confirm-delete-btn"
            >
              {deleting && <Loader2 className="size-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
