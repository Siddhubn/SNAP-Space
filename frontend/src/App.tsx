import * as React from "react";
import { readBootstrap } from "@/types/bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HomeView } from "@/views/home-view";
import { AuthView } from "@/views/auth-view";
import { GalleryView } from "@/views/gallery-view";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
            <Navbar
              view={bootstrap.view}
              user={bootstrap.user}
              photoCount={photoCount}
            />
            <main id="main-content" className="flex-1">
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
                <div className="mx-auto max-w-6xl px-4 py-10">
                  <Card>
                    <CardHeader>
                      <CardTitle>Upload</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        Upload view redesign coming next.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </main>
            <Footer view={bootstrap.view} />
          </div>
        </ToastProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
