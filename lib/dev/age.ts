const BINARY_HEADER = "age-encryption.org/v1";
const ARMOUR_HEADER = "-----BEGIN AGE ENCRYPTED FILE-----";

function latin1(bytes: Uint8Array): string {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return text;
}

export function isAge(head: Uint8Array): boolean {
  const text = latin1(head).trimStart();
  return text.startsWith(BINARY_HEADER) || text.startsWith(ARMOUR_HEADER);
}

export function ageMode(head: Uint8Array): "encrypt" | "decrypt" {
  return isAge(head) ? "decrypt" : "encrypt";
}

export function ageOutputName(name: string, mode: "encrypt" | "decrypt"): string {
  if (mode === "encrypt") return `${name}.age`;
  const bare = name.replace(/\.age$/i, "");
  return bare && bare !== name ? bare : `${name}.decrypted`;
}
