import * as React from "react";
import { AlertCircle, Aperture, Eye, EyeOff, Loader2 } from "lucide-react";
import type { BootstrapPayload } from "@/types/bootstrap";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export function AuthView({
  mode,
  bootstrap,
}: {
  mode: "login" | "register";
  bootstrap: BootstrapPayload;
}) {
  const isRegister = mode === "register";
  const serverErrors = bootstrap.formErrors ?? {};

  const [username, setUsername] = React.useState(
    bootstrap.formValues?.username ?? ""
  );
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [clientErrors, setClientErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [submitting, setSubmitting] = React.useState(false);

  const authFlashErrors = (bootstrap.flashes ?? []).filter(
    (f) => f.category === "danger" || f.category === "error"
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const nextErrors: Record<string, string> = {};
    const trimmed = username.trim();
    if (trimmed.length < 3 || trimmed.length > 25) {
      nextErrors.username = "Username must be between 3 and 25 characters.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (isRegister && password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    if (isRegister && password !== confirmPassword) {
      nextErrors.confirm_password = "Passwords must match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      e.preventDefault();
      setClientErrors(nextErrors);
      return;
    }

    setClientErrors({});
    setSubmitting(true);
  };

  const usernameError = clientErrors.username ?? serverErrors.username?.[0];
  const passwordError = clientErrors.password ?? serverErrors.password?.[0];
  const confirmError =
    clientErrors.confirm_password ?? serverErrors.confirm_password?.[0];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-9rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <Aperture className="size-5" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isRegister ? "Create your SnapSpace" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isRegister
            ? "Start organizing and showcasing your photographs in seconds."
            : "Sign in to access your private photo gallery."}
        </p>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">
            {isRegister ? "Register" : "Sign In"}
          </CardTitle>
          <CardDescription>
            {isRegister
              ? "Choose a username (3–25 chars) and a secure password."
              : "Enter your SnapSpace credentials below."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {authFlashErrors.length > 0 && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-lg border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{authFlashErrors[0].message}</span>
            </div>
          )}

          <form
            method="POST"
            action={isRegister ? "/register" : "/login"}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4"
          >
            <input
              type="hidden"
              name="csrf_token"
              value={bootstrap.csrfToken}
            />

            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                placeholder="e.g. siddharth"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                aria-invalid={Boolean(usernameError)}
                required
              />
              {usernameError && (
                <p className="text-xs font-medium text-destructive">
                  {usernameError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={isRegister ? "Minimum 6 characters" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(passwordError)}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p className="text-xs font-medium text-destructive">
                  {passwordError}
                </p>
              )}
            </div>

            {isRegister && (
              <div className="space-y-2">
                <Label htmlFor="confirm_password">Confirm Password</Label>
                <Input
                  id="confirm_password"
                  name="confirm_password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(confirmError)}
                  required
                />
                {confirmError && (
                  <p className="text-xs font-medium text-destructive">
                    {confirmError}
                  </p>
                )}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting}
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {isRegister ? "Create Account" : "Sign In"}
            </Button>
          </form>
        </CardContent>

        <Separator />

        <CardFooter className="justify-center pt-5 text-sm text-muted-foreground">
          {isRegister ? (
            <p>
              Already have an account?{" "}
              <a
                href="/login"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </a>
            </p>
          ) : (
            <p>
              New to SnapSpace?{" "}
              <a
                href="/register"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </a>
            </p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
