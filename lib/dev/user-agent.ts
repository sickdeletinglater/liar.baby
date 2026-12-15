export type ParsedAgent = {
  browser: string;
  version: string;
  engine: string;
  os: string;
  device: string;
  mobile: string;
};

const EMPTY: ParsedAgent = {
  browser: "Unknown",
  version: "",
  engine: "Unknown",
  os: "Unknown",
  device: "Unknown",
  mobile: "no",
};

function matchVersion(agent: string, patterns: RegExp[]): string {
  for (const pattern of patterns) {
    const found = pattern.exec(agent);
    if (found) return found[1] ?? found[0];
  }
  return "";
}

function browserOf(agent: string): { browser: string; version: string; engine: string } {
  if (/Googlebot\//i.test(agent)) {
    return { browser: "Googlebot", version: matchVersion(agent, [/Googlebot\/([\d.]+)/i]), engine: "Blink" };
  }
  if (/bingbot/i.test(agent)) {
    return { browser: "Bingbot", version: matchVersion(agent, [/bingbot\/([\d.]+)/i]), engine: "EdgeHTML" };
  }
  if (/Edg(?:A|iOS)?\//.test(agent)) {
    return {
      browser: "Edge",
      version: matchVersion(agent, [/Edg(?:A|iOS)?\/([\d.]+)/]),
      engine: "Blink",
    };
  }
  if (/OPR\/|Opera/.test(agent)) {
    return {
      browser: "Opera",
      version: matchVersion(agent, [/OPR\/([\d.]+)/, /Opera[ /]([\d.]+)/]),
      engine: "Blink",
    };
  }
  if (/SamsungBrowser\//.test(agent)) {
    return { browser: "Samsung Internet", version: matchVersion(agent, [/SamsungBrowser\/([\d.]+)/]), engine: "Blink" };
  }
  if (/Firefox\/|FxiOS\//.test(agent)) {
    return { browser: "Firefox", version: matchVersion(agent, [/Firefox\/([\d.]+)/, /FxiOS\/([\d.]+)/]), engine: "Gecko" };
  }
  if (/CriOS\//.test(agent)) {
    return { browser: "Chrome", version: matchVersion(agent, [/CriOS\/([\d.]+)/]), engine: "WebKit" };
  }
  if (/Chrome\/|Chromium\//.test(agent)) {
    return { browser: "Chrome", version: matchVersion(agent, [/Chrome\/([\d.]+)/, /Chromium\/([\d.]+)/]), engine: "Blink" };
  }
  if (/Safari\//.test(agent) && /Version\//.test(agent)) {
    return { browser: "Safari", version: matchVersion(agent, [/Version\/([\d.]+)/]), engine: "WebKit" };
  }
  if (/MSIE |Trident\//.test(agent)) {
    return {
      browser: "Internet Explorer",
      version: matchVersion(agent, [/MSIE ([\d.]+)/, /rv:([\d.]+)/]),
      engine: "Trident",
    };
  }
  if (/curl\//.test(agent)) {
    return { browser: "curl", version: matchVersion(agent, [/curl\/([\d.]+)/]), engine: "none" };
  }
  if (/Wget\//i.test(agent)) {
    return { browser: "Wget", version: matchVersion(agent, [/Wget\/([\d.]+)/i]), engine: "none" };
  }
  if (/python-requests/i.test(agent)) {
    return { browser: "python-requests", version: matchVersion(agent, [/python-requests\/([\d.]+)/i]), engine: "none" };
  }
  return { browser: "Unknown", version: "", engine: "Unknown" };
}

function osOf(agent: string): string {
  if (/Windows NT 10\.0/.test(agent)) return "Windows 10 or 11";
  if (/Windows NT 6\.3/.test(agent)) return "Windows 8.1";
  if (/Windows NT 6\.2/.test(agent)) return "Windows 8";
  if (/Windows NT 6\.1/.test(agent)) return "Windows 7";
  if (/Windows Phone/.test(agent)) return "Windows Phone";
  if (/Android/.test(agent)) {
    const version = matchVersion(agent, [/Android ([\d.]+)/]);
    return version ? `Android ${version}` : "Android";
  }
  if (/iPhone|iPod/.test(agent)) return `iOS ${matchVersion(agent, [/OS ([\d_]+)/]).replace(/_/g, ".").trim()}`.trim();
  if (/iPad/.test(agent)) return `iPadOS ${matchVersion(agent, [/OS ([\d_]+)/]).replace(/_/g, ".").trim()}`.trim();
  if (/Mac OS X/.test(agent)) {
    const version = matchVersion(agent, [/Mac OS X ([\d_.]+)/]).replace(/_/g, ".");
    return version ? `macOS ${version}` : "macOS";
  }
  if (/CrOS/.test(agent)) return "ChromeOS";
  if (/Ubuntu/.test(agent)) return "Ubuntu";
  if (/Linux/.test(agent)) return "Linux";
  return "Unknown";
}

function deviceOf(agent: string): { device: string; mobile: string } {
  if (/bot|crawler|spider|slurp/i.test(agent) && !/CUBOT/i.test(agent)) return { device: "bot", mobile: "no" };
  if (/iPad|Tablet|PlayBook|Silk/.test(agent)) return { device: "tablet", mobile: "no" };
  if (/Mobi|iPhone|iPod|Windows Phone|Android.*Mobile/.test(agent)) return { device: "phone", mobile: "yes" };
  if (/Android/.test(agent)) return { device: "tablet", mobile: "no" };
  if (/SmartTV|SMART-TV|AppleTV|Roku/.test(agent)) return { device: "tv", mobile: "no" };
  return { device: "desktop", mobile: "no" };
}

export function parseAgent(agent: string): ParsedAgent {
  const trimmed = agent.trim();
  if (!trimmed) return EMPTY;
  const browser = browserOf(trimmed);
  const { device, mobile } = deviceOf(trimmed);
  return {
    browser: browser.browser,
    version: browser.version,
    engine: browser.engine,
    os: osOf(trimmed),
    device,
    mobile,
  };
}

export const AGENT_EXAMPLES: { label: string; value: string }[] = [
  {
    label: "Chrome, Windows",
    value:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
  {
    label: "Safari, iPhone",
    value:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  },
  {
    label: "Firefox, Linux",
    value: "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0",
  },
  {
    label: "Edge, Windows",
    value:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
  },
  {
    label: "Googlebot",
    value: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  },
  { label: "curl", value: "curl/8.7.1" },
];
