import * as React from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileImage,
  ImagePlus,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import type { BootstrapPayload } from "@/types/bootstrap";
import { useTheme } from "@/components/theme-provider";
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
const MAX_BYTES = 16 * 1024 * 1024; // 16 MB

function validateFile(file: File): string | null {
  const ext = file.name.includes(".")
    ? file.name.split(".").pop()?.toLowerCase() ?? ""
    : "";
  if (!ALLOWED_EXTS.has(ext)) {
    return `Unsupported file type "${file.name}". Please choose a PNG, JPG, JPEG, or GIF image.`;
  }
  if (file.size > MAX_BYTES) {
    return `File is too large (${formatBytes(file.size)}). Maximum allowed size is 16 MB.`;
  }
  return null;
}

export function UploadView({ bootstrap }: { bootstrap: BootstrapPayload }) {
  const { setAmbientPhotoUrl } = useTheme();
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
      setAmbientPhotoUrl(null);
    };
  }, [previewUrl, setAmbientPhotoUrl]);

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
      setAmbientPhotoUrl(null);
      return;
    }

    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(candidate);
    setFile(candidate);
    setPreviewUrl(nextUrl);
    setDimensions(null);
    setAmbientPhotoUrl(nextUrl);
  };

  const clearSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setDimensions(null);
    setError(null);
    setUploadedName(null);
    setAmbientPhotoUrl(null);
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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-12">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Upload Photograph
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drag and drop an image or browse your device. Supports PNG, JPG,
            JPEG, and GIF up to 16 MB.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <a href="/gallery">
            <ArrowLeft className="size-4" />
            Back to Gallery
          </a>
        </Button>
      </div>

      <Card className="ambient-frame overflow-hidden shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Add to Your Collection</CardTitle>
          <CardDescription>
            Preview your photograph with adaptive ambient framing before saving
            it to SnapSpace.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-5">
            {error && (
              <div
                role="alert"
                data-testid="upload-error"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/35 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {uploadedName && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-300"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  Uploaded <strong>{uploadedName}</strong> — redirecting to your
                  gallery…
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
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-14 text-center transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  dragActive
                    ? "border-primary bg-accent/70 scale-[1.01]"
                    : "border-border bg-muted/35 hover:border-primary/60 hover:bg-accent/35"
                )}
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <ImagePlus className="size-7" />
                </div>
                <p className="text-base font-semibold text-foreground">
                  {dragActive
                    ? "Drop your photograph here"
                    : "Drag & drop your photograph here"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  or click to browse files from your device
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
                  {["PNG", "JPG", "JPEG", "GIF"].map((fmt) => (
                    <Badge key={fmt} variant="secondary" className="text-[11px]">
                      {fmt}
                    </Badge>
                  ))}
                  <Badge variant="outline" className="text-[11px]">
                    Max 16 MB
                  </Badge>
                </div>
              </div>
            ) : (
              <div className="space-y-4" data-testid="upload-preview">
                <div className="relative overflow-hidden rounded-xl border border-border bg-muted/40">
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
                    className="mx-auto max-h-[380px] w-full object-contain"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    onClick={clearSelection}
                    disabled={uploading}
                    aria-label="Remove selected photo"
                    className="absolute top-3 right-3 size-8 rounded-full shadow-md"
                  >
                    <X className="size-4" />
                  </Button>
                </div>

                {file && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-muted/40 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileImage className="size-4 shrink-0 text-primary" />
                      <span className="truncate text-sm font-medium">
                        {file.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">{fileExt}</Badge>
                      <Badge variant="outline">{formatBytes(file.size)}</Badge>
                      {dimensions && (
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {dimensions.width} × {dimensions.height}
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
              {file ? "Choose a different photo" : "Browse files"}
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={!file || uploading}
              data-testid="upload-submit-btn"
            >
              {uploading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Uploading…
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
