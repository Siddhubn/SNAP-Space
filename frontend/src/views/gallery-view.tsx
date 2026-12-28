import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  Grid2x2,
  Grid3x3,
  Images,
  LayoutGrid,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { BootstrapPayload, PhotoItem } from "@/types/bootstrap";
import { useTheme } from "@/components/theme-provider";
import { extractPhotoAccent, type PhotoAccent } from "@/lib/color-extract";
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
  const { adaptiveAccent, resolvedTheme, setAmbientPhotoUrl } = useTheme();
  const { pushToast } = useToast();

  const [photos, setPhotos] = React.useState<PhotoItem[]>(
    bootstrap.photos ?? []
  );
  const [query, setQuery] = React.useState("");
  const [density, setDensity] = React.useState<Density>("comfortable");
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [lightboxAccent, setLightboxAccent] =
    React.useState<PhotoAccent | null>(null);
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

  // Extract photo-derived ambient tint for the open lightbox photo
  React.useEffect(() => {
    let cancelled = false;
    if (!activePhoto || !adaptiveAccent) {
      setLightboxAccent(null);
      return;
    }
    setAmbientPhotoUrl(activePhoto.url);
    extractPhotoAccent(activePhoto.url).then((accent) => {
      if (!cancelled) setLightboxAccent(accent);
    });
    return () => {
      cancelled = true;
    };
  }, [activePhoto, adaptiveAccent, setAmbientPhotoUrl]);

  React.useEffect(() => {
    if (!activePhoto) {
      setAmbientPhotoUrl(null);
    }
  }, [activePhoto, setAmbientPhotoUrl]);

  // Keyboard navigation in Lightbox (ArrowLeft / ArrowRight)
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
      // Fallback to classic Flask route if JSON API fails
      window.location.href = `/delete/${pendingDelete.id}`;
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const lightboxOverlayStyle: React.CSSProperties | undefined =
    adaptiveAccent && lightboxAccent
      ? {
          backgroundImage: `radial-gradient(ellipse 75% 65% at 50% 45%, ${
            resolvedTheme === "dark"
              ? lightboxAccent.glowDark
              : lightboxAccent.glowLight
          }, rgba(0, 0, 0, 0.84) 75%)`,
        }
      : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Gallery Header */}
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Your Gallery
            </h1>
            <Badge variant="secondary" className="font-mono text-xs">
              {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Color-accurate neutral canvas. Click any photograph for fullscreen
            lightbox preview.
          </p>
        </div>

        <Button asChild size="default">
          <a href="/upload">
            <Upload className="size-4" />
            Upload Photo
          </a>
        </Button>
      </div>

      {/* Toolbar: Search + Density Toggle */}
      {photos.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-border/80 bg-card/70 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(null);
              }}
              placeholder="Filter by filename or format..."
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
              className="inline-flex items-center rounded-lg border border-border bg-background p-0.5"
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
                        "inline-flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer",
                        density === id
                          ? "bg-primary text-primary-foreground shadow-xs"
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
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-20 text-center"
        >
          <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Images className="size-7" />
          </div>
          <h2 className="text-lg font-semibold">Your gallery is empty</h2>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            Upload your first PNG, JPG, JPEG, or GIF photograph to start
            building your personal SnapSpace collection.
          </p>
          <Button asChild size="lg" className="mt-6">
            <a href="/upload">
              <Upload className="size-4" />
              Upload Your First Photo
            </a>
          </Button>
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-16 text-center">
          <Search className="mb-3 size-8 text-muted-foreground" />
          <h2 className="text-base font-semibold">No matching photographs</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            No photos matched &ldquo;{query}&rdquo;. Try a different keyword.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setQuery("")}
          >
            Clear filter
          </Button>
        </div>
      ) : (
        /* Photo Grid */
        <div className={cn("grid", DENSITY_CLASSES[density])} data-testid="photo-grid">
          {filteredPhotos.map((photo, index) => (
            <article
              key={photo.id}
              data-testid={`photo-card-${photo.id}`}
              onMouseEnter={() => {
                if (adaptiveAccent && activeIndex === null) {
                  setAmbientPhotoUrl(photo.url);
                }
              }}
              onMouseLeave={() => {
                if (activeIndex === null) {
                  setAmbientPhotoUrl(null);
                }
              }}
              className="gallery-card group overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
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
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Hover Action Overlay */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-end gap-1.5 bg-gradient-to-b from-black/55 via-black/15 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`View ${photo.filename}`}
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-lg bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/80 cursor-pointer"
                      >
                        <Expand className="size-3.5" />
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
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-lg bg-black/55 text-white backdrop-blur-xs transition-colors hover:bg-black/80"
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
                        className="pointer-events-auto inline-flex size-8 items-center justify-center rounded-lg bg-red-600/80 text-white backdrop-blur-xs transition-colors hover:bg-red-600 cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Delete</TooltipContent>
                  </Tooltip>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                <p
                  className="truncate text-sm font-medium text-card-foreground"
                  title={photo.filename}
                >
                  {photo.filename}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                    {photo.ext || "IMG"}
                  </Badge>
                  {photo.sizeBytes ? (
                    <span className="text-[11px] text-muted-foreground">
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
          overlayStyle={lightboxOverlayStyle}
          data-testid="lightbox-dialog"
          className="max-w-5xl border-white/15 bg-zinc-950/92 p-0 text-zinc-100 overflow-hidden"
          style={
            adaptiveAccent && lightboxAccent
              ? {
                  borderColor: lightboxAccent.borderDark,
                  boxShadow: `0 28px 80px -16px ${lightboxAccent.glowDark}`,
                }
              : undefined
          }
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
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  {adaptiveAccent && lightboxAccent && (
                    <span
                      title="Photo-derived ambient color"
                      className="size-3 shrink-0 rounded-full ring-2 ring-white/25"
                      style={{ backgroundColor: lightboxAccent.swatchDark }}
                    />
                  )}
                  <span className="truncate text-sm font-medium text-white">
                    {activePhoto.filename}
                  </span>
                  <Badge
                    variant="outline"
                    className="border-white/20 bg-white/10 text-[10px] text-zinc-200"
                  >
                    {activePhoto.ext || "IMG"}
                  </Badge>
                  {activePhoto.sizeBytes ? (
                    <span className="hidden text-xs text-zinc-400 sm:inline">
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
                    className="text-zinc-200 hover:bg-white/10 hover:text-white"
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
                    className="text-zinc-300 hover:bg-white/10 hover:text-white"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              </div>

              {/* Image Stage */}
              <div className="relative flex min-h-[55vh] max-h-[75vh] items-center justify-center bg-black/50 p-4 sm:p-6">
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
                    className="absolute left-3 z-10 size-10 rounded-full bg-black/55 text-white hover:bg-black/80 hover:text-white"
                  >
                    <ChevronLeft className="size-5" />
                  </Button>
                )}

                <img
                  src={activePhoto.url}
                  alt={activePhoto.filename}
                  className="max-h-[68vh] max-w-full rounded-lg object-contain shadow-2xl"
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
                    className="absolute right-3 z-10 size-10 rounded-full bg-black/55 text-white hover:bg-black/80 hover:text-white"
                  >
                    <ChevronRight className="size-5" />
                  </Button>
                )}
              </div>

              {/* Lightbox Footer Hint */}
              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-zinc-400">
                <span>Use ← / → keys to browse · Esc to close</span>
                {adaptiveAccent && lightboxAccent && (
                  <span className="inline-flex items-center gap-1.5 text-zinc-300">
                    <Sparkles className="size-3" />
                    Ambient backdrop matched to photo
                  </span>
                )}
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
            <AlertDialogTitle>Delete this photograph?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{pendingDelete?.filename}&rdquo; will be permanently
              removed from your SnapSpace gallery. This action cannot be undone.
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
              Delete Photo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
