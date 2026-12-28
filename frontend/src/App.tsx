import { readBootstrap } from "@/types/bootstrap";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  const bootstrap = readBootstrap();

  return (
    <ThemeProvider view={bootstrap.view}>
      <TooltipProvider>
        <ToastProvider initialFlashes={bootstrap.flashes}>
          <div className="ambient-backdrop min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
                <a href="/" className="text-lg font-semibold tracking-tight">
                  SnapSpace
                </a>
                <nav className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" asChild>
                    <a href="/">Home</a>
                  </Button>
                  {bootstrap.user ? (
                    <>
                      <Button variant="ghost" size="sm" asChild>
                        <a href="/gallery">Gallery</a>
                      </Button>
                      <Button variant="ghost" size="sm" asChild>
                        <a href="/upload">Upload</a>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <a href="/logout">Logout</a>
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="ghost" size="sm" asChild>
                        <a href="/login">Login</a>
                      </Button>
                      <Button size="sm" asChild>
                        <a href="/register">Register</a>
                      </Button>
                    </>
                  )}
                  <ThemeSwitcher />
                </nav>
              </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-10">
              <Card>
                <CardHeader>
                  <CardTitle>SnapSpace v2 — {bootstrap.view}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Context-aware theme system active.
                  </p>
                </CardContent>
              </Card>
            </main>
          </div>
        </ToastProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
