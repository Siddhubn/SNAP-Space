import * as React from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileImage,
  Loader2,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import type { BootstrapPayload } from "@/types/bootstrap";
import { cn, formatBytes } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/toast";

const ALLOWED_EXTS = new Set(["png", "jpg", "jpeg", "gif"]);
const MAX_BYTES = 16 * 1024 * 1024;

function validateFile(file: File): string | null {
  const ext = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() ?? ""
    : "";
  if (!ALLOWED_EXTS.has(ext)) {
    return `Unsupported file "${file.name}". Allowed formats: PNG, JPG, JPEG, GIF.`;
  }
  if (file.size > MAX_BYTES) {
    return `File is too large (${formatBytes(file.size)}). Maximum size is 16 MB.`;
  }
  return null;
}

export function UploadView({ bootstrap }: { bootstrap: BootstrapPayload }) {
  const { pushToast } = useToast();
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [dimensions, setDimensions] = React.useState<{
    width: number;
    height: number;
  } | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadedName, setUploadedName] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectFile = (candidate: File | null) => {
    setUploadedName(null);
    if (!candidate) return;
    const validationError = validateFile(candidate);
    if (validationError) {
      setError(validationError);
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setDimensions(null);
      return;
    }

    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(candidate);
    setFile(candidate);
    setPreviewUrl(nextUrl);
    setDimensions(null);
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setDimensions(null);
    setError(null);
    setUploadedName(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0] ?? null;
    selectFile(dropped);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      setError("Please select an image to upload.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("photo", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "X-CSRFToken": bootstrap.csrfToken,
          "X-Requested-With": "XMLHttpRequest",
        },
        body: formData,
      });
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        photo?: { filename: string };
      };
      if (!res.ok) {
        setError(payload.error ?? "Upload failed. Please try again.");
        setUploading(false);
        return;
      }
      const savedName = payload.photo?.filename ?? file.name;
      setUploadedName(savedName);
      pushToast("Image uploaded successfully!", "success");
      window.setTimeout(() => {
        window.location.href = "/gallery";
      }, 650);
    } catch {
      setError("Network error while uploading. Please try again.");
      setUploading(false);
    }
  };

  const fileExt = file?.name.split(".").pop()?.toUpperCase() ?? "";

  return (
    <div className="animate-fade-up mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Upload Photo
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            PNG, JPG, JPEG, or GIF up to 16 MB.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href="/gallery">
            <ArrowLeft className="size-4" />
            Back to Gallery
          </a>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Select Image</CardTitle>
          <CardDescription>
            Drag a file into the area below or choose one from your device.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            {error && (
              <div
                role="alert"
                data-testid="upload-error"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {uploadedName && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-lg border border-emerald-600/35 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  Uploaded <strong>{uploadedName}</strong>. Redirecting to
                  gallery...
                </span>
              </div>
            )}

            <input
              ref={inputRef}
              id="photo-input"
              name="photo"
              type="file"
              accept=".png,.jpg,.jpeg,.gif,image/png,image/jpeg,image/gif"
              onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
              className="sr-only"
              data-testid="upload-file-input"
            />

            {!previewUrl ? (
              <div
                role="button"
                tabIndex={0}
                data-testid="upload-dropzone"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  dragActive
                    ? "border-foreground bg-secondary scale-[1.01]"
                    : "border-border bg-muted/40 hover:border-foreground/40 hover:bg-muted/70"
                )}
              >
                <div className="mb-3 flex size-12 items-center justify-center rounded-lg border border-border bg-background text-foreground">
                  <UploadCloud className="size-6" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  {dragActive
                    ? "Drop image here"
                    : "Drop an image here or click to browse"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PNG, JPG, JPEG, GIF (max 16 MB)
                </p>
              </div>
            ) : (
              <div
                className="animate-image-reveal space-y-4"
                data-testid="upload-preview"
              >
                <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
                  <img
                    src={previewUrl}
                    alt={file?.name ?? "Upload preview"}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      setDimensions({
                        width: img.naturalWidth,
                        height: img.naturalHeight,
                      });
                    }}
                    className="mx-auto max-h-[360px] w-full object-contain"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={clearSelection}
                    disabled={uploading}
                    aria-label="Remove selected photo"
                    className="absolute top-3 right-3 size-8 rounded-full border border-border shadow-sm"
                  >
                    <X className="size-4" />
                  </Button>
                </div>

                {file && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileImage className="size-4 shrink-0 text-foreground" />
                      <span className="truncate text-sm font-medium text-foreground">
                        {file.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">{fileExt}</Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {formatBytes(file.size)}
                      </Badge>
                      {dimensions && (
                        <Badge
                          variant="outline"
                          className="font-mono text-[11px]"
                        >
                          {dimensions.width} x {dimensions.height}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>

          <Separator className="my-5" />

          <CardFooter className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {file ? "Choose another file" : "Browse files"}
            </Button>
            <Button
              type="submit"
              size="default"
              disabled={!file || uploading}
              data-testid="upload-submit-btn"
            >
              {uploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="size-4" />
                  Upload to Gallery
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
