import * as React from "react";
import { ArrowRight, Images, Upload, Lock, Search } from "lucide-react";
import type { BootstrapPayload } from "@/types/bootstrap";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function HomeView({ bootstrap }: { bootstrap: BootstrapPayload }) {
  const isSignedIn = Boolean(bootstrap.user);

  const showcaseItems = React.useMemo(() => {
    const userPhotos = (bootstrap.photos ?? []).map((p) => ({
      filename: p.filename,
      url: p.url,
    }));
    if (userPhotos.length > 0) return userPhotos.slice(0, 4);
    return (bootstrap.samplePhotos ?? []).slice(0, 4);
  }, [bootstrap.photos, bootstrap.samplePhotos]);

  const primaryPhoto = showcaseItems[0] ?? null;
  const secondaryPhotos = showcaseItems.slice(1, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Clean Editorial Header */}
      <section className="animate-fade-up grid items-end gap-6 pb-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]">
            Your personal photo library.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            {isSignedIn
              ? `Signed in as ${bootstrap.user?.username}. Browse, search, and manage your photographs in a fast, private workspace.`
              : "Store, browse, and organize your photographs in one fast, private workspace built for clarity."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
          {isSignedIn ? (
            <>
              <Button size="lg" asChild>
                <a href="/gallery">
                  <Images className="size-4" />
                  Open Gallery
                  <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/upload">
                  <Upload className="size-4" />
                  Upload Photo
                </a>
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" asChild>
                <a href="/register">
                  Create Account
                  <ArrowRight className="size-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/login">Sign In</a>
              </Button>
            </>
          )}
        </div>
      </section>

      <Separator />

      {/* Editorial Contact Sheet Showcase */}
      <section className="animate-fade-up-delay pt-10">
        {primaryPhoto ? (
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Lead Frame */}
            <figure className="group overflow-hidden rounded-xl border border-border bg-card lg:col-span-7">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img
                  src={primaryPhoto.url}
                  alt={primaryPhoto.filename}
                  fetchPriority="high"
                  className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>
              <figcaption className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs">
                <span className="truncate font-medium text-foreground">
                  {primaryPhoto.filename}
                </span>
                <span className="text-muted-foreground">
                  {isSignedIn && (bootstrap.photos?.length ?? 0) > 0
                    ? "Latest upload"
                    : "Sample archive"}
                </span>
              </figcaption>
            </figure>

            {/* Supporting Frames + Concise Spec List */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              {secondaryPhotos.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {secondaryPhotos.map((item, idx) => (
                    <div
                      key={item.url}
                      style={{ "--stagger": idx + 1 } as React.CSSProperties}
                      className="animate-card-reveal group overflow-hidden rounded-lg border border-border bg-card"
                    >
                      <div className="aspect-square overflow-hidden bg-muted">
                        <img
                          src={item.url}
                          alt={item.filename}
                          decoding="async"
                          className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="divide-y divide-border rounded-xl border border-border bg-card">
                <div className="flex items-start gap-3 p-4">
                  <Images className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Distraction-free gallery
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      Neutral light and dark surfaces keep every photograph true
                      to its original color.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <Search className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Instant filtering and lightbox
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      Search by filename, adjust grid density, and browse
                      fullscreen with keyboard shortcuts.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4">
                  <Lock className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <div>
                    <h2 className="text-sm font-medium text-foreground">
                      Private per-user storage
                    </h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      Protected by authenticated sessions, CSRF tokens, and
                      strict ownership checks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <Images className="mb-3 size-8 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">
              No photographs yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Upload your first image to populate your library.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
