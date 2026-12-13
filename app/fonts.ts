import localFont from "next/font/local";

export const display = localFont({
  src: [{ path: "./fonts/bricolage-grotesque.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-display-face",
  display: "swap",
  fallback: ["Trebuchet MS", "Segoe UI", "sans-serif"],
});

export const ui = localFont({
  src: [{ path: "./fonts/instrument-sans.woff2", weight: "400 700", style: "normal" }],
  variable: "--font-ui",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
});
