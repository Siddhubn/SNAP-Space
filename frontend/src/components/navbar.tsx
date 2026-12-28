import { Camera, Images, Upload, LogOut, Home, User } from "lucide-react";
import type { BootstrapUser, ViewName } from "@/types/bootstrap";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
      "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150",
      active
        ? "bg-secondary text-foreground"
        : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="/"
          className="group flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground transition-transform duration-200 group-hover:scale-105">
            <Camera className="size-4" />
          </span>
          <span className="text-base font-semibold tracking-tight text-foreground">
            SnapSpace
          </span>
        </a>

        <nav aria-label="Primary" className="flex items-center gap-1">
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
                  <span className="ml-0.5 rounded bg-background px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground border border-border">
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
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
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
                    Gallery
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
                  <a
                    href="/logout"
                    className="flex items-center gap-2"
                    data-testid="logout-link"
                  >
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
                <a href="/register">Create account</a>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
