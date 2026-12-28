import * as React from "react";
import {
  ArrowRight,
  Images,
  Palette,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import type { BootstrapPayload } from "@/types/bootstrap";
import { useTheme } from "@/components/theme-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function HomeView({ bootstrap }: { bootstrap: BootstrapPayload }) {
  const { setAmbientPhotoUrl, adaptiveAccent, ambientAccent } = useTheme();
  const isSignedIn = Boolean(bootstrap.user);

  const showcaseItems = React.useMemo(() => {
    const userPhotos = (bootstrap.photos ?? []).map((p) => ({
      filename: p.filename,
      url: p.url,
    }));
    if (userPhotos.length > 0) return userPhotos.slice(0, 4);
    return (bootstrap.samplePhotos ?? []).slice(0, 4);
  }, [bootstrap.photos, bootstrap.samplePhotos]);

  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const featured = showcaseItems[selectedIdx] ?? showcaseItems[0] ?? null;

  React.useEffect(() => {
    if (featured?.url) {
      setAmbientPhotoUrl(featured.url);
    }
    return () => setAmbientPhotoUrl(null);
  }, [featured?.url, setAmbientPhotoUrl]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Editorial Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-6">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs">
            <Sparkles className="size-3.5 text-primary" />
            <span>Context-Aware Personal Gallery · v2</span>
          </Badge>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
              Your photography, framed without distraction.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {isSignedIn
                ? `Welcome back, ${bootstrap.user?.username}. Organize, preview, and curate your collection on a color-accurate canvas that adapts to every photograph.`
                : "A calm, private space to store and browse your photographs. Built with crisp surfaces, neutral gallery framing, and subtle photo-aware ambient lighting."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isSignedIn ? (
              <>
                <Button size="lg" asChild>
                  <a href="/gallery">
                    <Images className="size-4" />
                    Open Your Gallery
                    <ArrowRight className="size-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="/upload">
                    <Upload className="size-4" />
                    Upload a Photo
                  </a>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" asChild>
                  <a href="/register">
                    Get Started Free
                    <ArrowRight className="size-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="/login">Sign In</a>
                </Button>
              </>
            )}
          </div>

          {adaptiveAccent && ambientAccent && (
            <div className="flex items-center gap-2.5 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs text-muted-foreground shadow-xs">
              <span
                className="size-2.5 rounded-full ring-2 ring-background"
                style={{
                  backgroundColor: "var(--ambient-swatch, var(--primary))",
                }}
              />
              <span>
                Ambient accent synced to{" "}
                <strong className="font-medium text-foreground">
                  {featured?.filename}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Featured Editorial Photo Frame */}
        <div className="lg:col-span-6">
          <div className="ambient-frame overflow-hidden rounded-2xl border bg-card p-3">
            {featured ? (
              <div className="space-y-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                  <img
                    src={featured.url}
                    alt={featured.filename}
                    fetchPriority="high"
                    className="size-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent p-4">
                    <div className="flex items-center justify-between text-xs text-white/90">
                      <span className="truncate font-medium">
                        {featured.filename}
                      </span>
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] backdrop-blur-xs">
                        {isSignedIn && (bootstrap.photos?.length ?? 0) > 0
                          ? "From your gallery"
                          : "Showcase preview"}
                      </span>
                    </div>
                  </div>
                </div>

                {showcaseItems.length > 1 && (
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <span className="text-xs text-muted-foreground">
                      Select a photo to preview adaptive tinting
                    </span>
                    <div className="flex items-center gap-1.5">
                      {showcaseItems.map((item, idx) => (
                        <button
                          key={item.url}
                          type="button"
                          onClick={() => setSelectedIdx(idx)}
                          aria-label={`Preview ${item.filename}`}
                          className={cn(
                            "size-10 overflow-hidden rounded-lg border-2 transition-all cursor-pointer",
                            idx === selectedIdx
                              ? "border-primary scale-105 shadow-xs"
                              : "border-transparent opacity-65 hover:opacity-100"
                          )}
                        >
                          <img
                            src={item.url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl bg-muted text-center p-6">
                <Images className="size-8 text-muted-foreground" />
                <p className="text-sm font-medium">Your showcase starts here</p>
                <p className="text-xs text-muted-foreground">
                  Upload your first photograph to see adaptive lighting in action.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="mt-16 grid gap-5 sm:grid-cols-3">
        <Card className="transition-colors hover:border-primary/35">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Palette className="size-4" />
            </div>
            <CardTitle className="text-base">Context-Aware Themes</CardTitle>
            <CardDescription className="leading-relaxed">
              Neutral canvases keep gallery photos color-accurate while ambient
              accents subtly echo the active photograph.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="transition-colors hover:border-primary/35">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Upload className="size-4" />
            </div>
            <CardTitle className="text-base">Instant Drag &amp; Drop</CardTitle>
            <CardDescription className="leading-relaxed">
              Drop PNG, JPG, JPEG, or GIF files with instant client-side
              previews, format validation, and reliable Flask storage.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="transition-colors hover:border-primary/35">
          <CardHeader>
            <div className="mb-2 flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ShieldCheck className="size-4" />
            </div>
            <CardTitle className="text-base">Private by Design</CardTitle>
            <CardDescription className="leading-relaxed">
              Protected by Flask-Login sessions, CSRF tokens, and per-user
              ownership checks on every gallery action.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </div>
  );
}
