import type { Request } from 'express';
import { lookup } from 'geoip-country';
import type { PageViewDto } from './page-view.dto';
import { trafficClientAddress } from './traffic-filter.service';

function tag(value?: string) {
  const clean = value?.trim().toLowerCase() ?? '';
  return /^[\p{L}\p{N}][\p{L}\p{N} ._+()-]*$/u.test(clean) ? clean : '';
}

export function acquisition(view: PageViewDto) {
  const medium = tag(view.medium);
  const campaign = tag(view.campaign);
  const referrer = view.referrer?.toLowerCase().replace(/\.$/, '').replace(/^www\./, '') ?? '';
  const host = referrer.replace(/^(?:m|l|lm)\.(?=facebook\.com$|instagram\.com$|tiktok\.com$)/, '');
  const source = tag(view.source) || host;
  const social = /^(?:(?:[a-z0-9-]+\.)*(?:facebook\.com|instagram\.com|tiktok\.com|linkedin\.com|youtube\.com|pinterest\.com|threads\.net|twitter\.com|x\.com)|facebook|instagram|tiktok|linkedin|youtube|pinterest|threads|twitter|reddit(?:\.com)?|t\.co|lnkd\.in|youtu\.be)$/;
  const search = /^(?:google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|bing\.com|duckduckgo\.com|(?:[a-z]{2}\.)?search\.yahoo\.com|search\.brave\.com|ecosia\.org|(?:www\.)?baidu\.com|yandex\.(?:ru|com))$/;

  let channel = 'direct';
  if (/^(cpc|ppc|paid|paid[ _-].+|display|retargeting|cpm|sem)$/.test(medium)) channel = 'paid';
  else if (/^(email|e-mail|newsletter)$/.test(medium)) channel = 'email';
  else if (/^(social|social[ _-].+)$/.test(medium)) channel = 'social';
  else if (medium === 'organic') channel = 'organic';
  else if (medium === 'referral') channel = 'referral';
  else if (social.test(source)) channel = 'social';
  else if (search.test(host)) channel = 'organic';
  else if (tag(view.source) || campaign || medium) channel = 'campaign';
  else if (host) channel = 'referral';

  return { channel, source, medium, campaign, referrer };
}

export function clientProfile(request: Request) {
  const agent = (request.get('user-agent') ?? '').slice(0, 512);
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(agent)
    ? 'tableta'
    : /Mobile|iPhone|Android/i.test(agent)
      ? 'móvil'
      : agent
        ? 'ordenador'
        : 'desconocido';
  const browser = /Edg[AiO]?\//i.test(agent)
    ? 'Edge'
    : /OPR\/|Opera/i.test(agent)
      ? 'Opera'
      : /Firefox\/|FxiOS\//i.test(agent)
        ? 'Firefox'
        : /Chrome\/|CriOS\//i.test(agent)
          ? 'Chrome'
          : /Safari\//i.test(agent)
            ? 'Safari'
            : 'Otro';
  const os = /Android/i.test(agent)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(agent)
      ? 'iOS'
      : /Windows/i.test(agent)
        ? 'Windows'
        : /CrOS/i.test(agent)
          ? 'ChromeOS'
          : /Macintosh|Mac OS/i.test(agent)
            ? 'macOS'
            : /Linux/i.test(agent)
              ? 'Linux'
              : 'Otro';
  const address = trafficClientAddress(request);
  const country = address ? (lookup(address)?.country ?? '') : '';
  return { device, browser, os, country };
}
