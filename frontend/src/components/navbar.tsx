import { Aperture, Images, Upload, LogOut, Home, User } from "lucide-react";
import type { BootstrapUser, ViewName } from "@/types/bootstrap";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeSwitcher } from "@/components/theme-switcher";

interface NavbarProps {
  view: ViewName;
  user: BootstrapUser | null;
  photoCount?: number;
}

export function Navbar({ view, user, photoCount = 0 }: NavbarProps) {
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "SS";

  const navLinkClass = (active: boolean) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
      active
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border/75 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-transform group-hover:scale-105">
            <Aperture className="size-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            SnapSpace
          </span>
          <Badge variant="outline" className="hidden sm:inline-flex text-[10px] px-1.5 py-0">
            v2
          </Badge>
        </a>

        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-1.5">
          <a href="/" className={navLinkClass(view === "home")}>
            <Home className="size-4" />
            <span className="hidden sm:inline">Home</span>
          </a>

          {user && (
            <>
              <a href="/gallery" className={navLinkClass(view === "gallery")}>
                <Images className="size-4" />
                <span>Gallery</span>
                {photoCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-background/80 px-1.5 py-0.5 text-[11px] font-semibold text-foreground border border-border/70">
                    {photoCount}
                  </span>
                )}
              </a>
              <a href="/upload" className={navLinkClass(view === "upload")}>
                <Upload className="size-4" />
                <span className="hidden sm:inline">Upload</span>
              </a>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 pl-2 pr-3"
                  data-testid="user-menu-trigger"
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                    {initials}
                  </span>
                  <span className="max-w-[110px] truncate text-xs font-medium">
                    {user.username}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="flex items-center gap-2">
                  <User className="size-3.5" />
                  <span className="truncate">{user.username}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/gallery" className="flex items-center gap-2">
                    <Images className="size-4 text-muted-foreground" />
                    Your Gallery
                  </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <a href="/upload" className="flex items-center gap-2">
                    <Upload className="size-4 text-muted-foreground" />
                    Upload Photo
                  </a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild variant="destructive">
                  <a href="/logout" className="flex items-center gap-2" data-testid="logout-link">
                    <LogOut className="size-4" />
                    Sign out
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" asChild>
                <a href="/login">Sign in</a>
              </Button>
              <Button size="sm" asChild>
                <a href="/register">Get started</a>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
