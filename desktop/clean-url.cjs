const trackingParameters = new Set([
  "dclid", "fbclid", "gad_campaignid", "gad_source", "gbraid", "gclid",
  "li_fat_id", "msclkid", "rb_clickid", "srsltid", "ttclid", "twclid",
  "unicorn_click_id", "wbraid", "wickedid", "yclid", "ymclid", "ysclid",
  "__hsfp", "__hssc", "__hstc", "__s", "_bhlid", "_branch_match_id",
  "_branch_referrer", "_gl", "_hsenc", "_hsmi", "_openstat", "at_recipient_id",
  "at_recipient_list", "bbeml", "bsft_clkid", "bsft_uid", "et_rid",
  "hsctatracking", "igshid", "irclickid", "mc_cid", "mc_eid", "mkt_tok",
  "ml_subscriber", "ml_subscriber_hash", "mtm_cid", "oly_anon_id", "oly_enc_id",
  "pk_cid", "s_cid", "sc_customer", "sc_eh", "sc_uid", "sfmc_activityid",
  "sfmc_id", "sms_click", "sms_source", "sms_uph", "ss_email_id", "syclid",
  "vero_conv", "vero_id", "vgo_ee",
  "utm_ad", "utm_affiliate", "utm_brand", "utm_campaign", "utm_campaign_id",
  "utm_campaignid", "utm_channel", "utm_cid", "utm_content", "utm_creative",
  "utm_creative_format", "utm_email", "utm_email_id", "utm_emcid", "utm_emmid",
  "utm_id", "utm_keyword", "utm_marketing_tactic", "utm_medium", "utm_name",
  "utm_newsletter_id", "utm_pubreferrer", "utm_reader", "utm_referrer",
  "utm_source", "utm_source_platform", "utm_term"
]);

const siteRules = [
  [/^(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)$/, ["feature", "is", "pp", "si"]],
  [/^open\.spotify\.com$/, ["si"]],
  [/^(?:[\w-]+\.)*instagram\.com$/, ["ig_rid", "igsh", "stkn"]],
  [/^(?:[\w-]+\.)*facebook\.com$/, ["__cft__[0]", "__tn__", "extid", "mibextid"]],
  [/^(?:[\w-]+\.)*(?:x\.com|twitter\.com)$/, ["cxt", "ref_src", "ref_url", "refsrc"]],
  [/^(?:[\w-]+\.)*linkedin\.com$/, ["refid", "trackingid", "trk"]],
  [/^(?:[\w-]+\.)*reddit\.com$/, ["correlation_id", "ref", "ref_campaign", "ref_source", "share_id"]],
  [/^(?:[\w-]+\.)*tiktok\.com$/, ["sec_uid", "share_app_id", "share_author_id", "tt_from", "web_id"]],
  [/^(?:[\w-]+\.)*ebay\.(?:com|co\.uk|ca|de|fr|it|es|com\.au)$/, [
    "_trkparms", "_trksid", "amdata", "campid", "mkcid", "mkevt", "mkrid", "ssspo", "sssrc", "ssuid"
  ]],
  [/^(?:www\.)?amazon\.(?:com|ca|co\.uk|de|fr|it|es|co\.jp|in|com\.au|com\.br|com\.mx|nl|se|pl|sg|ae|sa|com\.tr|com\.be|eg|ie|co\.za)$/, [
    "ascsubtag", "creativeasin", "linkcode", "linkid", "pd_rd_r", "pd_rd_w", "pd_rd_wg",
    "pf_rd_p", "pf_rd_r", "ref_", "social_share", "sp_csd"
  ]]
];

const signatureParameters = new Set([
  "signature", "sig", "x-amz-signature", "x-goog-signature", "oauth_signature"
]);

function cleanUrl(text) {
  const url = text.trim();
  if (!/^https?:\/\/[^/?#\s]+/i.test(url) || /[\s\u0000-\u001f\u007f<>"\\]/u.test(url)) {
    return text;
  }
  let parsed;
  try {
    parsed = new URL(url);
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

  const hostname = parsed.hostname.replace(/\.$/, "");
  const siteParameters = siteRules.find(([domain]) => domain.test(hostname))?.[1];
  const emailPreferences = /unsubscribe|(?:list|email)[_-]?(?:manage|preferences)|(?:email|subscription)[_-]?preferences/i.test(parsed.pathname)
    || /(?:^|\.)list-manage\.com$/.test(hostname)
    || /(?:^|[?&])(?:action|mode)=unsubscribe(?:&|$)/i.test(parsed.search);
  const kept = parts.filter((_, index) => {
    const key = keys[index];
    if (emailPreferences && (key === "mkt_tok" || key === "mc_eid")) return true;
    return !trackingParameters.has(key) && !siteParameters?.includes(key);
  });
  if (kept.length === parts.length) return text;

  const query = kept.some(Boolean) ? "?" + kept.join("&") : "";
  const fragment = fragmentIndex === -1 ? "" : url.slice(fragmentIndex);
  return text.replace(url, () => head.slice(0, queryIndex) + query + fragment);
}

module.exports = { cleanUrl };
