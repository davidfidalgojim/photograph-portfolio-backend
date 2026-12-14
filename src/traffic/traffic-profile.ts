import type { Request } from 'express';
import { lookup } from 'geoip-country';
import type { PageViewDto } from './page-view.dto';

function tag(value?: string) {
  const clean = value?.trim().toLowerCase() ?? '';
  return /^[\p{L}\p{N}][\p{L}\p{N} ._+()-]*$/u.test(clean) ? clean : '';
}

export function acquisition(view: PageViewDto) {
  const medium = tag(view.medium);
  const campaign = tag(view.campaign);
  const host = view.referrer?.toLowerCase().replace(/^www\./, '') ?? '';
  const source = tag(view.source) || host;
  const social =
    /(^|[. ])(facebook|instagram|tiktok|linkedin|youtube|pinterest|threads|twitter)([. ]|$)|^(x\.com|t\.co|lnkd\.in|youtu\.be)$/;
  const search = /^(google\.|bing\.|duckduckgo\.|search\.yahoo\.|ecosia\.|baidu\.|yandex\.)/;

  let channel = 'direct';
  if (/^(cpc|ppc|paid|paid[ _-].+|display|retargeting|cpm|sem)$/.test(medium)) channel = 'paid';
  else if (/^(email|e-mail|newsletter)$/.test(medium)) channel = 'email';
  else if (/^(social|social[ _-].+)$/.test(medium) || social.test(source)) channel = 'social';
  else if (medium === 'organic' || search.test(host)) channel = 'organic';
  else if (view.source || campaign || medium) channel = 'campaign';
  else if (host) channel = 'referral';

  return { channel, source, medium, campaign };
}

export function clientProfile(request: Request) {
  const agent = (request.get('user-agent') ?? '').slice(0, 512);
  const bot = /bot|crawler|spider|slurp|preview|headless|curl\//i.test(agent);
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
  const address = request.ip?.replace(/^::ffff:/i, '');
  const country = address ? (lookup(address)?.country ?? '') : '';
  return { bot, device, browser, os, country };
}
