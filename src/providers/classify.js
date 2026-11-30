// Offline network classifier: what kind of connection is this, really?
import {
  HOSTING_ASNS, VPN_ASNS, RELAY_ASNS, SATELLITE_ASNS, CRAWLER_ASNS, NAME_PATTERNS, HOST_COMMUNITIES,
} from '../data/networks.js';

const STRONG_HOST_NAME = /\b(amazon|aws|google cloud|microsoft|azure|digitalocean|ovh|hetzner|linode|vultr|choopa|contabo|leaseweb|m247|datacamp|cdn77|scaleway|oracle cloud|alibaba|aliyun|tencent cloud|huawei cloud|g-?core|hostinger|frantech|buyvm|psychz|quadranet|colocrossing|hostwinds|zenlayer|clouvider|xtom|worldstream|nforce|timeweb|selectel|aeza|stark industries|pq hosting|vdsina|beget|hostkey|firstvds|ruvds)\b/i;

export const MOBILE_REASON = 'Mobile carrier — roaming SIMs report their HOME country';

export function asnNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'number') return value;
  const m = /(\d{1,10})/.exec(String(value));
  return m ? Number(m[1]) : null;
}

/**
 * @param {{asn?: number|string, org?: string, isp?: string, flags?: object}} net
 * @returns {{type: string, anonymized: number|null, reasons: string[], hint: object|null, crawler: boolean}}
 */
export function classifyNetwork(net = {}) {
  const asn = asnNumber(net.asn);
  const name = [net.org, net.isp, net.asnName].filter(Boolean).join(' · ');
  const flags = net.flags || {};
  const reasons = [];
  const positives = [];
  let type = null;
  const add = (score, why) => {
    positives.push(score);
    reasons.push(why);
  };

  if (flags.tor) {
    type = 'tor';
    add(0.98, `Tor exit node${flags.torSource ? ` (${flags.torSource})` : ''}`);
  }
  if (flags.relay || (asn && RELAY_ASNS.has(asn)) || NAME_PATTERNS.relay.test(name)) {
    type = type || 'relay';
    reasons.push(flags.relay ? `Privacy relay${flags.relaySource ? ` (${flags.relaySource})` : ''} — keeps your rough location` : `Relay network ${asn ? `AS${asn}` : name} — location-preserving`);
  }
  if (flags.vpn) add(0.93, `VPN exit${flags.vpnSource ? ` (${flags.vpnSource})` : ''}`);
  if (asn && VPN_ASNS.has(asn)) add(0.95, `AS${asn} belongs to a commercial VPN operator`);
  else if (NAME_PATTERNS.vpn.test(name)) add(0.88, `Network name looks like a VPN: “${name}”`);
  if (flags.proxy) add(0.85, `Proxy${flags.proxySource ? ` (${flags.proxySource})` : ''}`);
  if (flags.hosting) add(0.86, `Datacenter range${flags.hostingSource ? ` (${flags.hostingSource})` : ''}`);
  if (asn && HOSTING_ASNS.has(asn)) add(0.86, `AS${asn} is a hosting / cloud network`);
  else if (STRONG_HOST_NAME.test(name)) add(0.82, `“${name}” is a hosting company`);
  else if (NAME_PATTERNS.hosting.test(name)) add(0.55, `“${name}” sounds like hosting`);

  let satellite = Boolean(flags.satellite) || (asn && SATELLITE_ASNS.has(asn)) || NAME_PATTERNS.satellite.test(name);
  const crawler = Boolean(asn && CRAWLER_ASNS.has(asn));

  let anonymized = null;
  if (positives.length) {
    anonymized = 1 - positives.reduce((acc, s) => acc * (1 - s), 1);
  } else if (net.checked) {
    anonymized = 0.04; // a detector looked and found nothing
  } else if (name || asn) {
    anonymized = 0.12; // we know the network and it does not look like hosting
  }
  if (type === 'relay' && positives.length === 0) anonymized = 0.08;

  if (!type) {
    if (positives.length && anonymized >= 0.5) type = flags.vpn || (asn && VPN_ASNS.has(asn)) || NAME_PATTERNS.vpn.test(name) ? 'vpn' : 'datacenter';
    else if (satellite) type = 'satellite';
    else if (flags.mobile || (NAME_PATTERNS.mobile.test(name) && !positives.length)) type = 'mobile';
    else if (name || asn) type = 'residential';
    else type = 'unknown';
  }
  if (satellite && type !== 'tor') reasons.push('Satellite ISP — IP country is often the ground station, not the dish');
  if (type === 'mobile') reasons.push(MOBILE_REASON);

  let hint = null;
  if (anonymized !== null && anonymized >= 0.5) {
    for (const hc of HOST_COMMUNITIES) {
      if ((asn && hc.asns.includes(asn)) || hc.pattern.test(name)) {
        hint = hc;
        reasons.push(hc.label);
        break;
      }
    }
  }
  return { type, anonymized, reasons, hint, crawler, satellite: Boolean(satellite), asn, name };
}
