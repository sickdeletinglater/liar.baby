export type UtmParams = {
  source: string;
  medium: string;
  campaign: string;
  term: string;
  content: string;
};

export const UTM_KEYS: Record<keyof UtmParams, string> = {
  source: "utm_source",
  medium: "utm_medium",
  campaign: "utm_campaign",
  term: "utm_term",
  content: "utm_content",
};

function normalise(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_.~-]/g, "");
}

export function buildUtmLink(
  base: string,
  params: UtmParams,
): { url: string; error: string; warnings: string[] } {
  const input = base.trim();
  if (!input) return { url: "", error: "", warnings: [] };

  const warnings: string[] = [];
  let normalisedBase = input;
  if (!/^https?:\/\//i.test(normalisedBase)) {
    normalisedBase = `https://${normalisedBase}`;
    warnings.push("Added https:// to the base URL.");
  }

  let url: URL;
  try {
    url = new URL(normalisedBase);
  } catch {
    return { url: "", error: "This is not a valid URL.", warnings };
  }

  const existing = Array.from(url.searchParams.keys()).some((key) => key.startsWith("utm_"));
  if (existing) {
    for (const key of Object.values(UTM_KEYS)) url.searchParams.delete(key);
    warnings.push("Replaced the UTM parameters that were already in the link.");
  }

  for (const [field, key] of Object.entries(UTM_KEYS) as [keyof UtmParams, string][]) {
    const value = normalise(params[field]);
    if (value) url.searchParams.set(key, value);
  }

  if (!params.source.trim()) warnings.push("Add a source so you can see where the traffic came from.");
  if (!params.medium.trim()) warnings.push("Add a medium such as email, social or cpc.");

  return { url: url.toString(), error: "", warnings };
}
