export interface PhotoAccent {
  hue: number;
  saturation: number;
  swatchLight: string;
  swatchDark: string;
  glowLight: string;
  glowDark: string;
  borderLight: string;
  borderDark: string;
  surfaceLight: string;
  surfaceDark: string;
}

const accentCache = new Map<string, PhotoAccent>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function buildAccentFromHsl(hue: number, rawSat: number): PhotoAccent {
  const s = Math.max(28, Math.min(68, rawSat));
  return {
    hue,
    saturation: s,
    swatchLight: `hsl(${hue} ${s}% 44%)`,
    swatchDark: `hsl(${hue} ${Math.min(72, s + 8)}% 66%)`,
    glowLight: `hsla(${hue}, ${s}%, 52%, 0.16)`,
    glowDark: `hsla(${hue}, ${Math.min(74, s + 10)}%, 56%, 0.24)`,
    borderLight: `hsla(${hue}, ${s}%, 44%, 0.34)`,
    borderDark: `hsla(${hue}, ${Math.min(74, s + 10)}%, 62%, 0.42)`,
    surfaceLight: `hsla(${hue}, ${s}%, 54%, 0.07)`,
    surfaceDark: `hsla(${hue}, ${s}%, 54%, 0.12)`,
  };
}

export async function extractPhotoAccent(
  imageUrl: string
): Promise<PhotoAccent | null> {
  if (!imageUrl) return null;
  const cached = accentCache.get(imageUrl);
  if (cached) return cached;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Weighted hue bucket sampling (12 buckets of 30deg)
        const buckets = Array.from({ length: 12 }, () => ({
          weight: 0,
          r: 0,
          g: 0,
          b: 0,
        }));

        let totalR = 0;
        let totalG = 0;
        let totalB = 0;
        let totalCount = 0;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          totalR += r;
          totalG += g;
          totalB += b;
          totalCount += 1;

          const [h, s, l] = rgbToHsl(r, g, b);
          if (l < 14 || l > 88 || s < 14) continue;
          const weight = (s / 100) * (1 - Math.abs(l - 50) / 55);
          const idx = Math.floor(h / 30) % 12;
          buckets[idx].weight += weight;
          buckets[idx].r += r * weight;
          buckets[idx].g += g * weight;
          buckets[idx].b += b * weight;
        }

        let best = buckets[0];
        for (const bucket of buckets) {
          if (bucket.weight > best.weight) best = bucket;
        }

        let hue = 224;
        let sat = 36;
        if (best.weight > 0.25) {
          const [h, s] = rgbToHsl(
            best.r / best.weight,
            best.g / best.weight,
            best.b / best.weight
          );
          hue = h;
          sat = s;
        } else if (totalCount > 0) {
          const [h, s] = rgbToHsl(
            totalR / totalCount,
            totalG / totalCount,
            totalB / totalCount
          );
          hue = h;
          sat = Math.max(24, s);
        }

        const accent = buildAccentFromHsl(hue, sat);
        accentCache.set(imageUrl, accent);
        resolve(accent);
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
