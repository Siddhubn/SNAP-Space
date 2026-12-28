import { readBootstrap } from "@/types/bootstrap";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToastProvider } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function App() {
  const bootstrap = readBootstrap();

  return (
    <TooltipProvider>
      <ToastProvider initialFlashes={bootstrap.flashes}>
        <div className="min-h-screen bg-background text-foreground">
          <header className="border-b border-border bg-background/80 backdrop-blur-md">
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
                  shadcn/ui frontend architecture wired to Flask backend.
                </p>
              </CardContent>
            </Card>
          </main>
        </div>
      </ToastProvider>
    </TooltipProvider>
  );
}
