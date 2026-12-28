import { readBootstrap } from "@/types/bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { HomeView } from "@/views/home-view";
import { AuthView } from "@/views/auth-view";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function App() {
  const bootstrap = readBootstrap();

  return (
    <ThemeProvider view={bootstrap.view}>
      <TooltipProvider>
        <ToastProvider initialFlashes={bootstrap.flashes}>
          <div className="ambient-backdrop flex min-h-screen flex-col bg-background text-foreground">
            <Navbar
              view={bootstrap.view}
              user={bootstrap.user}
              photoCount={bootstrap.stats?.photoCount ?? bootstrap.photos?.length ?? 0}
            />
            <main id="main-content" className="flex-1">
              {bootstrap.view === "home" && <HomeView bootstrap={bootstrap} />}
              {bootstrap.view === "login" && (
                <AuthView mode="login" bootstrap={bootstrap} />
              )}
              {bootstrap.view === "register" && (
                <AuthView mode="register" bootstrap={bootstrap} />
              )}
              {(bootstrap.view === "gallery" || bootstrap.view === "upload") && (
                <div className="mx-auto max-w-6xl px-4 py-10">
                  <Card>
                    <CardHeader>
                      <CardTitle className="capitalize">{bootstrap.view}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">
                        View ready for redesign in upcoming issues.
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
