export type WifiNetwork = {
  ssid: string;
  password: string;
  security: "WPA" | "WEP" | "nopass";
  hidden: boolean;
};

export type ContactCard = {
  name: string;
  org: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
};

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function wifiPayload(network: WifiNetwork): string {
  const ssid = escapeWifi(network.ssid.trim());
  if (!ssid) return "";
  const password = network.security === "nopass" ? "" : network.password;
  const parts = [
    `WIFI:T:${network.security};`,
    `S:${ssid};`,
    password ? `P:${escapeWifi(password)};` : "",
    network.hidden ? "H:true;" : "",
    ";",
  ];
  return parts.join("");
}

function escapeVcard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/([;,])/g, "\\$1").replace(/\n/g, "\\n");
}

export function vcardPayload(card: ContactCard): string {
  const name = card.name.trim();
  if (!name) return "";
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeVcard(name)};;;;`,
    `FN:${escapeVcard(name)}`,
    card.org.trim() ? `ORG:${escapeVcard(card.org)}` : "",
    card.title.trim() ? `TITLE:${escapeVcard(card.title)}` : "",
    card.phone.trim() ? `TEL;TYPE=CELL:${escapeVcard(card.phone)}` : "",
    card.email.trim() ? `EMAIL;TYPE=INTERNET:${escapeVcard(card.email)}` : "",
    card.website.trim() ? `URL:${escapeVcard(card.website)}` : "",
    card.address.trim() ? `ADR;TYPE=WORK:;;${escapeVcard(card.address)};;;;` : "",
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\r\n");
}
