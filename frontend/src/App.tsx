import * as React from "react";
import { readBootstrap } from "@/types/bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Skeleton } from "@/components/ui/skeleton";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

const HomeView = React.lazy(() =>
  import("@/views/home-view").then((m) => ({ default: m.HomeView }))
);
const AuthView = React.lazy(() =>
  import("@/views/auth-view").then((m) => ({ default: m.AuthView }))
);
const GalleryView = React.lazy(() =>
  import("@/views/gallery-view").then((m) => ({ default: m.GalleryView }))
);
const UploadView = React.lazy(() =>
  import("@/views/upload-view").then((m) => ({ default: m.UploadView }))
);

function ViewSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
        <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      </div>
    </div>
  );
}

export default function App() {
  const bootstrap = readBootstrap();
  const [photoCount, setPhotoCount] = React.useState(
    bootstrap.stats?.photoCount ?? bootstrap.photos?.length ?? 0
  );

  return (
    <ThemeProvider view={bootstrap.view}>
      <TooltipProvider>
        <ToastProvider initialFlashes={bootstrap.flashes}>
          <div className="ambient-backdrop flex min-h-screen flex-col bg-background text-foreground">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-lg"
            >
              Skip to main content
            </a>
            <Navbar
              view={bootstrap.view}
              user={bootstrap.user}
              photoCount={photoCount}
            />
            <main id="main-content" className="flex-1">
              <React.Suspense fallback={<ViewSkeleton />}>
                {bootstrap.view === "home" && <HomeView bootstrap={bootstrap} />}
                {bootstrap.view === "login" && (
                  <AuthView mode="login" bootstrap={bootstrap} />
                )}
                {bootstrap.view === "register" && (
                  <AuthView mode="register" bootstrap={bootstrap} />
                )}
                {bootstrap.view === "gallery" && (
                  <GalleryView
                    bootstrap={bootstrap}
                    onPhotoCountChange={setPhotoCount}
                  />
                )}
                {bootstrap.view === "upload" && (
                  <UploadView bootstrap={bootstrap} />
                )}
              </React.Suspense>
            </main>
            <Footer view={bootstrap.view} />
          </div>
        </ToastProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
