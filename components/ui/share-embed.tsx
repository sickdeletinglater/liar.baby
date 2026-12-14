"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CopyButton } from "@/components/ui";
import { cn } from "@/lib/utils";

type Mode = "fixed" | "responsive" | "button";

const NETWORKS = [
  {
    id: "x",
    label: "X",
    href: (url: string, text: string) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    icon: (
      <path d="M4 4l16 16M20 4L4 20" strokeWidth={2.2} />
    ),
  },
  {
    id: "facebook",
    label: "Facebook",
    href: (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <path d="M15 4h-2.5A3.5 3.5 0 0 0 9 7.5V10H7v3h2v7h3v-7h2.5l.5-3H12V7.5c0-.3.2-.5.5-.5H15z" />
    ),
  },
  {
    id: "reddit",
    label: "Reddit",
    href: (url: string, text: string) =>
      `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`,
    icon: (
      <>
        <circle cx="12" cy="14" r="7" />
        <circle cx="9.5" cy="13" r="1" />
        <circle cx="14.5" cy="13" r="1" />
        <path d="M9.5 17c1.5 1 3.5 1 5 0M12 7V4" />
      </>
    ),
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    href: (url: string, text: string) =>
      `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
    icon: (
      <>
        <path d="M5 19l1.2-3.5A7 7 0 1 1 9 18.4z" />
        <path d="M9.5 10.5c0 2 1.5 3.5 3.5 3.5" />
      </>
    ),
  },
  {
    id: "mail",
    label: "Email",
    href: (url: string, text: string) => `mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(url)}`,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
  },
] as const;

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-4 w-4"
    >
      {children}
    </svg>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-center justify-center px-3 py-6"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fade-in absolute inset-0 cursor-default bg-[rgba(14,15,17,0.5)] backdrop-blur-[6px]"
      />
      <div className="glass pop-in relative flex max-h-[calc(100dvh-3rem)] w-full max-w-[560px] flex-col overflow-hidden rounded-[24px]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-[var(--color-hover)] hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden className="h-4 w-4">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

const HEIGHT_SCRIPT =
  '<script>addEventListener("message",function(e){var f=document.getElementById("liar-embed");if(f&&e.source===f.contentWindow&&e.data&&e.data.type==="liar-embed-height"){f.style.height=e.data.height+"px"}})</script>';

export function ShareEmbed({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState<"share" | "embed" | null>(null);
  const [mode, setMode] = useState<Mode>("fixed");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [origin, setOrigin] = useState("https://liar.baby");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = `${origin}/tools/${slug}`;
  const embedUrl = `${origin}/embed/${slug}${theme === "light" ? "?theme=light" : ""}`;
  const text = `${name} on liar.baby`;

  const snippets: Record<Mode, string> = {
    fixed: `<iframe id="liar-embed" src="${embedUrl}" width="720" height="560" style="border:1px solid #d4d4ce;border-radius:16px" title="${text}" loading="lazy"></iframe>\n${HEIGHT_SCRIPT}`,
    responsive: `<div style="width:100%;max-width:720px"><iframe id="liar-embed" src="${embedUrl}" title="${text}" loading="lazy" style="width:100%;height:640px;border:1px solid #d4d4ce;border-radius:16px"></iframe></div>\n${HEIGHT_SCRIPT}`,
    button: `<a href="${url}" target="_blank" rel="noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;background:#c04a2c;color:#fff8f4;font:600 14px system-ui;text-decoration:none">Open ${name} on liar.baby</a>`,
  };

  return (
    <>
      <button type="button" className="btn text-[13px]" onClick={() => setOpen("share")}>
        <Icon>
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="6" r="2.5" />
          <circle cx="18" cy="18" r="2.5" />
          <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />
        </Icon>
        Share
      </button>
      <button type="button" className="btn text-[13px]" onClick={() => setOpen("embed")}>
        <Icon>
          <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13 5l-2 14" />
        </Icon>
        Embed
      </button>

      {open === "share" ? (
        <Modal title={`Share ${name}`} onClose={() => setOpen(null)}>
          <div className="flex items-center gap-2 rounded-xl border border-line bg-bg p-2">
            <input
              readOnly
              value={url}
              aria-label="Tool link"
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1 bg-transparent px-2 font-mono text-[12px] text-ink outline-none"
            />
            <CopyButton value={url} label="Copy link" className="btn-primary px-3 py-1.5 text-xs" />
          </div>

          <p className="mt-4 text-[11px] font-medium uppercase tracking-wide text-muted">
            Send it to
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NETWORKS.map((network) => (
              <a
                key={network.id}
                href={network.href(url, text)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-line-strong hover:bg-hover"
              >
                <span className="text-muted">
                  <Icon>{network.icon}</Icon>
                </span>
                {network.label}
              </a>
            ))}
          </div>
        </Modal>
      ) : null}

      {open === "embed" ? (
        <Modal title={`Embed ${name}`} onClose={() => setOpen(null)}>
          <p className="text-[13px] leading-relaxed text-muted">
            Paste one of these into your site. The tool runs inside the frame and works the same
            way, with no sign-in and no uploads.
          </p>

          <div className="mt-3 inline-flex rounded-xl border border-line bg-bg p-0.5">
            {(
              [
                { id: "fixed", label: "Fixed size" },
                { id: "responsive", label: "Responsive" },
                { id: "button", label: "Button" },
              ] as { id: Mode; label: string }[]
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={mode === option.id}
                onClick={() => setMode(option.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  mode === option.id ? "bg-accent/15 text-ink" : "text-muted hover:text-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>

          {mode !== "button" ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-wide text-muted">Theme</span>
              <div className="inline-flex rounded-xl border border-line bg-bg p-0.5">
                {(
                  [
                    { id: "dark", label: "Dark" },
                    { id: "light", label: "Light" },
                  ] as { id: "dark" | "light"; label: string }[]
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={theme === option.id}
                    onClick={() => setTheme(option.id)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                      theme === option.id ? "bg-accent/15 text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-ink/90">
            {snippets[mode]}
          </pre>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <CopyButton value={snippets[mode]} label="Copy code" className="btn-primary px-3 text-xs" />
            <a href={embedUrl} target="_blank" rel="noreferrer" className="btn px-3 text-xs">
              Preview embed
            </a>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-muted">
            {mode === "button"
              ? "This button opens the full tool on liar.baby in a new tab."
              : "The frame loads only the tool, without the site menu or footer, and grows to fit it. Keep it at least 360 px wide."}
          </p>
        </Modal>
      ) : null}
    </>
  );
}
