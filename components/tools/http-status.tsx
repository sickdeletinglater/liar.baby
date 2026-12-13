"use client";

import { useMemo, useState } from "react";
import { Field, Stats } from "@/components/ui";

type HttpStatus = {
  code: number;
  name: string;
  meaning: string;
};

const STATUSES: HttpStatus[] = [
  { code: 100, name: "Continue", meaning: "The server received the request headers. Send the body." },
  { code: 101, name: "Switching Protocols", meaning: "The server accepts the client's protocol switch." },
  { code: 102, name: "Processing", meaning: "The server is working on a long request." },
  { code: 103, name: "Early Hints", meaning: "The server sends hints before the final response." },
  { code: 200, name: "OK", meaning: "The request succeeded and the response contains the result." },
  { code: 201, name: "Created", meaning: "The request made a new resource." },
  { code: 202, name: "Accepted", meaning: "The request is queued for processing." },
  { code: 203, name: "Non-Authoritative Information", meaning: "The response came from a cache or proxy." },
  { code: 204, name: "No Content", meaning: "The request worked and there is no body to return." },
  { code: 205, name: "Reset Content", meaning: "The client should reset the document view." },
  { code: 206, name: "Partial Content", meaning: "The response contains part of the resource." },
  { code: 207, name: "Multi-Status", meaning: "The response contains several independent statuses." },
  { code: 208, name: "Already Reported", meaning: "The resource was already listed in this response." },
  { code: 226, name: "IM Used", meaning: "The server applied delta encoding to the response." },
  { code: 300, name: "Multiple Choices", meaning: "The request has more than one possible response." },
  { code: 301, name: "Moved Permanently", meaning: "The resource has a new permanent URL." },
  { code: 302, name: "Found", meaning: "The resource is temporarily at another URL." },
  { code: 303, name: "See Other", meaning: "Use a GET request at the other URL." },
  { code: 304, name: "Not Modified", meaning: "The cached copy is still fresh." },
  { code: 307, name: "Temporary Redirect", meaning: "Repeat the request at the other URL." },
  { code: 308, name: "Permanent Redirect", meaning: "Repeat the request at the new permanent URL." },
  { code: 400, name: "Bad Request", meaning: "The server cannot process the request as sent." },
  { code: 401, name: "Unauthorized", meaning: "The request needs authentication." },
  { code: 402, name: "Payment Required", meaning: "Payment is needed to access the resource." },
  { code: 403, name: "Forbidden", meaning: "The server refuses to authorize the request." },
  { code: 404, name: "Not Found", meaning: "The server cannot find the resource." },
  { code: 405, name: "Method Not Allowed", meaning: "The resource does not support this HTTP method." },
  { code: 406, name: "Not Acceptable", meaning: "No response format matches the request." },
  { code: 407, name: "Proxy Authentication Required", meaning: "The proxy needs authentication." },
  { code: 408, name: "Request Timeout", meaning: "The client took too long to send the request." },
  { code: 409, name: "Conflict", meaning: "The request conflicts with the current resource state." },
  { code: 410, name: "Gone", meaning: "The resource is gone and will not come back." },
  { code: 411, name: "Length Required", meaning: "The request needs a Content-Length header." },
  { code: 412, name: "Precondition Failed", meaning: "A request precondition is false." },
  { code: 413, name: "Content Too Large", meaning: "The request body is larger than the server allows." },
  { code: 414, name: "URI Too Long", meaning: "The request URL is too long for the server." },
  { code: 415, name: "Unsupported Media Type", meaning: "The request body uses an unsupported format." },
  { code: 416, name: "Range Not Satisfiable", meaning: "The requested byte range is not available." },
  { code: 417, name: "Expectation Failed", meaning: "The server cannot meet the Expect header." },
  { code: 418, name: "I'm a teapot", meaning: "The server is a teapot. A short joke status." },
  { code: 421, name: "Misdirected Request", meaning: "The request reached a server that cannot answer it." },
  { code: 422, name: "Unprocessable Content", meaning: "The request is valid but its content cannot be processed." },
  { code: 423, name: "Locked", meaning: "The resource is locked." },
  { code: 424, name: "Failed Dependency", meaning: "The request failed because an earlier request failed." },
  { code: 425, name: "Too Early", meaning: "The server will not replay a request that may be repeated." },
  { code: 426, name: "Upgrade Required", meaning: "The client must switch to a newer protocol." },
  { code: 428, name: "Precondition Required", meaning: "The server requires a conditional request." },
  { code: 429, name: "Too Many Requests", meaning: "The client sent too many requests in a short time." },
  { code: 431, name: "Request Header Fields Too Large", meaning: "The request headers are too large." },
  { code: 451, name: "Unavailable For Legal Reasons", meaning: "The resource is blocked for legal reasons." },
  { code: 500, name: "Internal Server Error", meaning: "The server hit an unexpected problem." },
  { code: 501, name: "Not Implemented", meaning: "The server does not support this request method." },
  { code: 502, name: "Bad Gateway", meaning: "An upstream server sent an invalid response." },
  { code: 503, name: "Service Unavailable", meaning: "The server is overloaded or down." },
  { code: 504, name: "Gateway Timeout", meaning: "An upstream server did not answer in time." },
  { code: 505, name: "HTTP Version Not Supported", meaning: "The server does not support the HTTP version." },
  { code: 506, name: "Variant Also Negotiates", meaning: "A content negotiation loop occurred." },
  { code: 507, name: "Insufficient Storage", meaning: "The server cannot store the request result." },
  { code: 508, name: "Loop Detected", meaning: "The server found a loop while processing the request." },
  { code: 510, name: "Not Extended", meaning: "The request needs more extensions to the server." },
  { code: 511, name: "Network Authentication Required", meaning: "The client must authenticate with the network." },
];

const GROUP_LABELS: Record<number, string> = {
  1: "1xx · Informational",
  2: "2xx · Success",
  3: "3xx · Redirection",
  4: "4xx · Client error",
  5: "5xx · Server error",
};

function groupOf(code: number): number {
  return Math.floor(code / 100);
}

export default function HttpStatus() {
  const [term, setTerm] = useState("");
  const needle = term.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!needle) return STATUSES;
    return STATUSES.filter((status) =>
      [String(status.code), status.name, status.meaning].join(" ").toLowerCase().includes(needle),
    );
  }, [needle]);

  const grouped = useMemo(() => {
    const groups = new Map<number, HttpStatus[]>();
    for (const status of filtered) {
      const key = groupOf(status.code);
      const items = groups.get(key) ?? [];
      items.push(status);
      groups.set(key, items);
    }
    return [...groups.entries()];
  }, [filtered]);

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Search" hint="code or name">
          <input
            type="search"
            className="field"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Try 404 or not found"
            aria-label="Search HTTP status codes"
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        <Stats
          items={[
            { label: "shown", value: String(filtered.length) },
            { label: "total", value: String(STATUSES.length) },
          ]}
        />
      </div>

      {grouped.length ? (
        <div className="mt-5 space-y-6">
          {grouped.map(([group, items]) => (
            <section key={group}>
              <h2 className="label">{GROUP_LABELS[group]}</h2>
              <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line">
                {items.map((status) => (
                  <li key={status.code} className="flex gap-4 px-4 py-3">
                    <span className="w-11 shrink-0 font-mono text-sm text-accent-2">
                      {status.code}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm text-ink">{status.name}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{status.meaning}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-line bg-bg px-4 py-5 text-sm text-muted">
          No status code matches “{term.trim()}”.
        </p>
      )}

    </div>
  );
}
