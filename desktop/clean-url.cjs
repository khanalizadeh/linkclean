const trackingParameters = new Set([
  "fbclid", "gclid", "dclid", "gbraid", "wbraid", "msclkid", "ttclid",
  "twclid", "li_fat_id", "igshid", "mc_cid", "mc_eid", "_hsenc", "_hsmi",
  "mkt_tok", "srsltid",
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
  "utm_id", "utm_source_platform", "utm_creative_format", "utm_marketing_tactic"
]);

const signatureParameters = new Set([
  "signature", "sig", "x-amz-signature", "x-goog-signature", "oauth_signature"
]);

function cleanUrl(text) {
  const url = text.trim();
  if (!/^https?:\/\/[^/?#\s]+/i.test(url) || /[\s\u0000-\u001f\u007f<>"\\]/u.test(url)) {
    return text;
  }
  try {
    new URL(url);
  } catch {
    return text;
  }

  const fragmentIndex = url.indexOf("#");
  const head = fragmentIndex === -1 ? url : url.slice(0, fragmentIndex);
  const queryIndex = head.indexOf("?");
  if (queryIndex === -1) return text;

  const parts = head.slice(queryIndex + 1).split("&");
  const keys = parts.map((part) => {
    const raw = part.split("=", 1)[0];
    try {
      return decodeURIComponent(raw).toLowerCase();
    } catch {
      return raw.toLowerCase();
    }
  });
  if (keys.some((key) => signatureParameters.has(key))) return text;

  const kept = parts.filter((_, index) => !trackingParameters.has(keys[index]));
  if (kept.length === parts.length) return text;

  const query = kept.some(Boolean) ? "?" + kept.join("&") : "";
  const fragment = fragmentIndex === -1 ? "" : url.slice(fragmentIndex);
  return text.replace(url, () => head.slice(0, queryIndex) + query + fragment);
}

module.exports = { cleanUrl };
