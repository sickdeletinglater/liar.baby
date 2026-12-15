export type OffsetBase = "hex" | "decimal";

function offsetLabel(offset: number, base: OffsetBase, width: number): string {
  return base === "hex" ? offset.toString(16).padStart(width, "0") : String(offset).padStart(width, "0");
}

function asciiChar(byte: number): string {
  return byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : ".";
}

/** Classic offset / hex / ASCII dump, the same shape as `xxd` or `hexdump -C`. */
export function formatDump(bytes: Uint8Array, bytesPerLine: number, base: OffsetBase): string {
  const size = Math.max(1, Math.min(64, Math.round(bytesPerLine)));
  const rows: string[] = [];
  const width = base === "hex" ? Math.max(4, (bytes.length - 1).toString(16).length) : 8;

  for (let offset = 0; offset < bytes.length; offset += size) {
    const chunk = bytes.subarray(offset, offset + size);
    const hex: string[] = [];
    for (let index = 0; index < size; index += 1) {
      hex.push(index < chunk.length ? chunk[index].toString(16).padStart(2, "0") : "  ");
    }
    const text = Array.from(chunk, asciiChar).join("");
    rows.push(`${offsetLabel(offset, base, width)}  ${hex.join(" ")}  |${text}|`);
  }

  return rows.length ? rows.join("\n") : "";
}
