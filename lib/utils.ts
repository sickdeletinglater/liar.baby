export function cn(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(" ");
}

export function displayName(name: string): string {
  return name
    .split(" ")
    .map((word) => {
      const bare = word.replace(/[^A-Za-z0-9]/g, "");
      if (bare.length > 1 && /^[A-Z0-9]+$/.test(bare)) return word;
      if (/^[A-Z][a-z]+\d/.test(bare)) return word;
      return word.toLowerCase();
    })
    .join(" ");
}

export function displayTagline(tagline: string): string {
  return tagline.charAt(0).toLowerCase() + tagline.slice(1);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadText(text: string, filename: string, type = "text/plain"): void {
  downloadBlob(new Blob([text], { type: `${type};charset=utf-8` }), filename);
}

export function baseName(name: string): string {
  return name.replace(/\.[^.]+$/, "");
}

export function extensionOf(name: string): string {
  const match = name.match(/\.([^.]+)$/);
  return match ? match[1].toLowerCase() : "";
}

export function withExtension(name: string, extension: string): string {
  return `${baseName(name)}.${extension}`;
}

export function sanitizeFilename(name: string, fallback: string): string {
  const clean = name.trim().replace(/[\\/:*?"<>|]+/g, "-");
  return clean || fallback;
}
