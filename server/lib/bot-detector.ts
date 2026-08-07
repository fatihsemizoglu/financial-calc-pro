import type { Request } from 'express';

const BOT_UA_PATTERN = new RegExp(
  [
    // Search engines
    'googlebot',
    'google-inspectiontool',
    'storebot-google',
    'google-read-aloud',
    'adsbot-google',
    'mediapartners-google',
    'apis-google',
    'feedfetcher-google',
    'bingbot',
    'bingpreview',
    'adidxbot',
    'slurp',
    'duckduckbot',
    'duckassistbot',
    'baiduspider',
    'yandex(bot|images|video|mobilebot)',
    'sogou',
    'exabot',
    'seznambot',
    'naver',
    'petalbot',
    'applebot',
    'ia_archiver',
    // Social / messaging scrapers
    'twitterbot',
    'facebookexternalhit',
    'facebookcatalog',
    'facebot',
    'linkedinbot',
    'slackbot',
    'slack-imgproxy',
    'whatsapp',
    'telegrambot',
    'discordbot',
    'pinterest(bot)?',
    'redditbot',
    'skypeuripreview',
    'vkshare',
    'tumblr',
    'flipboard',
    'viber',
    'line-poker',
    'nuzzel',
    'quora link preview',
    'embedly',
    'outbrain',
    'w3c_validator',
    'bitrix link preview',
    'xing-contenttabreceiver',
    // AI crawlers
    'gptbot',
    'oai-searchbot',
    'chatgpt-user',
    'perplexitybot',
    'perplexity-user',
    'claudebot',
    'claude-web',
    'anthropic-ai',
    'ccbot',
    'google-extended',
    'bytespider',
    'amazonbot',
    'youbot',
    'diffbot',
    'cohere-ai',
    'meta-externalagent',
    // Generic
    'developers\\.google\\.com/\\+/web/snippet',
    'preview',
    'scraper',
    'crawler',
    'spider',
  ].join('|'),
  'i',
);

export function isBotRequest(req: Request): boolean {
  const ua = req.get('user-agent') || '';
  if (!ua) return true;
  if (req.query._escaped_fragment_ !== undefined) return true;
  if (process.env.BOT_META_FORCE === '1' || req.query.__prerender === '1') return true;
  return BOT_UA_PATTERN.test(ua);
}
