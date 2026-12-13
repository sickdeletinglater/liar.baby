"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Slider, Stats } from "@/components/ui";

type Subnet = {
  ip: number;
  prefix: number;
};

function parseAddress(value: string): Subnet | null {
  const [rawIp, rawPrefix] = value.trim().split("/");
  const parts = (rawIp ?? "").trim().split(".");
  if (parts.length !== 4) return null;
  let ip = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    ip = ((ip << 8) | octet) >>> 0;
  }
  if (rawPrefix === undefined) return { ip, prefix: 24 };
  if (!/^\d{1,2}$/.test(rawPrefix.trim())) return null;
  const prefix = Number(rawPrefix.trim());
  if (prefix > 32) return null;
  return { ip, prefix };
}

function maskOf(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

function toDotted(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

function toBinary(value: number): string {
  return [24, 16, 8, 0].map((shift) => ((value >>> shift) & 255).toString(2).padStart(8, "0")).join(".");
}

function addressClass(ip: number): string {
  const first = ip >>> 24;
  if (first === 0 || first === 127) return "Loopback or reserved";
  if (first < 128) return "A";
  if (first < 192) return "B";
  if (first < 224) return "C";
  if (first < 240) return "D (multicast)";
  return "E (reserved)";
}

function scope(ip: number): string {
  const first = ip >>> 24;
  const second = (ip >>> 16) & 255;
  if (first === 10) return "Private";
  if (first === 172 && second >= 16 && second <= 31) return "Private";
  if (first === 192 && second === 168) return "Private";
  if (first === 100 && second >= 64 && second <= 127) return "Carrier grade NAT";
  if (first === 169 && second === 254) return "Link local";
  if (first === 127) return "Loopback";
  if (first >= 224) return "Multicast or reserved";
  return "Public";
}

const presets = [24, 25, 30];

export default function SubnetCalc() {
  const [input, setInput] = useState("192.168.1.10/24");
  const parsed = parseAddress(input);
  const [failed, setFailed] = useState(false);

  const subnet = parsed;
  const prefix = subnet?.prefix ?? 24;
  const mask = maskOf(prefix);
  const network = ((subnet?.ip ?? 0) & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  const usable = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.max(total - 2, 0);
  const firstHost = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastHost = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
  const wildcard = (~mask >>> 0) >>> 0;

  const rows = subnet
    ? [
        { label: "Network address", value: `${toDotted(network)}/${prefix}` },
        { label: "Broadcast address", value: toDotted(broadcast) },
        { label: "Subnet mask", value: toDotted(mask) },
        { label: "Wildcard mask", value: toDotted(wildcard) },
        { label: "First host", value: toDotted(firstHost) },
        { label: "Last host", value: toDotted(lastHost) },
        {
          label: "Host range",
          value: prefix >= 32 ? toDotted(network) : `${toDotted(firstHost)} – ${toDotted(lastHost)}`,
        },
        { label: "Address (binary)", value: toBinary(subnet.ip) },
        { label: "Mask (binary)", value: toBinary(mask) },
      ]
    : [];

  return (
    <div className="card p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Address" hint="IPv4 with prefix, for example 10.0.0.0/8">
          <input
            type="text"
            className="field font-mono text-sm"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setFailed(parseAddress(event.target.value) === null);
            }}
            placeholder="192.168.1.10/24"
            spellCheck={false}
            aria-label="IPv4 address with prefix"
          />
        </Field>
        <div className="flex gap-1.5">
          {presets.map((value) => (
            <button
              key={value}
              type="button"
              className="btn btn-ghost px-2.5 py-1 text-[11px]"
              onClick={() => {
                setInput(`${toDotted(network)}/${value}`);
                setFailed(false);
              }}
            >
              /{value}
            </button>
          ))}
        </div>
      </div>

      {failed ? (
        <div className="mt-4">
          <Note>That is not an IPv4 address. Use four numbers 0 to 255, then a slash and a prefix.</Note>
        </div>
      ) : null}

      <div className="mt-5">
        <Slider
          label="Prefix length"
          value={prefix}
          min={0}
          max={32}
          display={`/${prefix}`}
          onChange={(value) => {
            setInput(`${toDotted(subnet?.ip ?? 0)}/${value}`);
            setFailed(false);
          }}
        />
      </div>

      {subnet ? (
        <>
          <div className="mt-4">
            <Stats
              items={[
                { label: "usable hosts", value: usable.toLocaleString("en-US") },
                { label: "addresses", value: total.toLocaleString("en-US") },
                { label: "class", value: addressClass(subnet.ip) },
                { label: "scope", value: scope(subnet.ip) },
              ]}
            />
          </div>

          <div className="mt-4 divide-y divide-line rounded-xl border border-line">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <span className="w-40 shrink-0 text-[12px] text-muted">{row.label}</span>
                <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-ink">{row.value}</code>
                <CopyButton value={row.value} className="btn-ghost px-2 py-1 text-[11px]" />
              </div>
            ))}
          </div>

          {prefix >= 31 ? (
            <p className="mt-3 text-[12px] leading-relaxed text-muted">
              /31 and /32 have no network or broadcast split. /31 holds two hosts (RFC 3021) and /32
              is one address.
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
