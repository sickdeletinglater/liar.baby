export type SignatureDetails = {
  name: string;
  title: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  photo: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildSignature(details: SignatureDetails): string {
  const name = details.name.trim();
  if (!name) return "";

  const lines = [
    details.title.trim() ? escapeHtml(details.title.trim()) : "",
    details.company.trim() ? escapeHtml(details.company.trim()) : "",
    details.phone.trim() ? escapeHtml(details.phone.trim()) : "",
    details.email.trim() ? escapeHtml(details.email.trim()) : "",
    details.website.trim() ? escapeHtml(details.website.trim()) : "",
  ].filter(Boolean);

  const photo = details.photo.trim()
    ? `<td style="padding-right:16px;vertical-align:top"><img src="${escapeHtml(details.photo.trim())}" alt="${escapeHtml(name)}" width="72" height="72" style="display:block;width:72px;height:72px;border-radius:8px;object-fit:cover"></td>`
    : "";

  return `<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#1a1a1a">
<tr>${photo}<td style="vertical-align:top">
<strong style="font-size:15px;color:#111">${escapeHtml(name)}</strong><br>
${lines.join('<br>\n')}
</td></tr>
</table>`;
}
