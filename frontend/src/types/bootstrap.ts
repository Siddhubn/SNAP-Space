export type ViewName = "home" | "login" | "register" | "gallery" | "upload";

export interface BootstrapUser {
  id: number;
  username: string;
}

export interface FlashMessage {
  category: "success" | "danger" | "error" | "info" | "warning" | string;
  message: string;
}

export interface PhotoItem {
  id: number;
  filename: string;
  url: string;
  sizeBytes?: number | null;
  ext?: string;
}

export interface SamplePhoto {
  filename: string;
  url: string;
}

export interface BootstrapPayload {
  view: ViewName;
  user: BootstrapUser | null;
  csrfToken: string;
  flashes: FlashMessage[];
  formErrors?: Record<string, string[]>;
  formValues?: Record<string, string>;
  photos?: PhotoItem[];
  samplePhotos?: SamplePhoto[];
  stats?: {
    photoCount: number;
  };
}

export function readBootstrap(): BootstrapPayload {
  const el = document.getElementById("snapspace-bootstrap");
  if (!el?.textContent) {
    return {
      view: "home",
      user: null,
      csrfToken: "",
      flashes: [],
      photos: [],
      samplePhotos: [],
      stats: { photoCount: 0 },
    };
  }
  try {
    return JSON.parse(el.textContent) as BootstrapPayload;
  } catch {
    return {
      view: "home",
      user: null,
      csrfToken: "",
      flashes: [],
      photos: [],
      samplePhotos: [],
      stats: { photoCount: 0 },
    };
  }
}
