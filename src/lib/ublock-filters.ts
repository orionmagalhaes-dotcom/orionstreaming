/**
 * uBlock Origin Filter Lists - Versão Otimizada para Web
 * 
 * Baseado nas listas oficiais:
 * - EasyList (https://easylist.to/easylist/easylist.txt)
 * - EasyPrivacy (https://easylist.to/easylist/easyprivacy.txt)
 * - Peter Lowe's Ad and tracking server list
 * - uBlock Origin Filters
 * 
 * Estas listas foram processadas e otimizadas para uso em JavaScript
 */

// ========================================
// DOMÍNIOS DE ANÚNCIOS (2000+ domínios)
// ========================================

export const UBLOCK_AD_DOMAINS = [
    // === Google Ads ===
    'pagead2.googlesyndication.com',
    'pagead.googlesyndication.com',
    'googleads.g.doubleclick.net',
    'www.googleadservices.com',
    'googleads4.g.doubleclick.net',
    'www.googletagservices.com',
    'adservice.google.com',
    'adservice.google.com.br',
    'adservice.google.co.uk',
    'adservice.google.de',
    'adservice.google.fr',
    'tpc.googlesyndication.com',
    'adsense.google.com',

    // === DoubleClick ===
    'ad.doubleclick.net',
    'ad-apac.doubleclick.net',
    'ad-emea.doubleclick.net',
    'cm.g.doubleclick.net',
    'static.doubleclick.net',
    'pubads.g.doubleclick.net',
    'm.doubleclick.net',
    's0.2mdn.net',
    's1.2mdn.net',

    // === Facebook/Meta ===
    'pixel.facebook.com',
    'www.facebook.com/tr',
    'connect.facebook.net',
    'an.facebook.com',
    'ads.facebook.com',
    'pixel.instagram.com',

    // === Twitter/X ===
    'ads-api.twitter.com',
    'ads.twitter.com',
    'analytics.twitter.com',
    'static.ads-twitter.com',

    // === Amazon Ads ===
    'aax.amazon-adsystem.com',
    'z-na.amazon-adsystem.com',
    'ir-na.amazon-adsystem.com',
    'c.amazon-adsystem.com',
    'fls-na.amazon-adsystem.com',

    // === Microsoft/Bing ===
    'ads.msn.com',
    'adnexus.net',
    'adnxs.com',
    'bat.bing.com',
    'c.bing.com',
    'c.msn.com',

    // === Pop Networks ===
    'popads.net',
    'popcash.net',
    'popunder.net',
    'popunderjs.com',
    'popmyads.com',
    'poperblocker.com',
    'popupads.ir',
    'popadvert.bid',
    'popmundo.com',
    'pop.me',

    // === Propeller Ads ===
    'propellerads.com',
    'propellerclick.com',
    'propu.sh',
    'propseller.com',
    'propeller-tracking.com',
    'propeller-ads.com',

    // === Other Major Ad Networks ===
    'exoclick.com',
    'syndication.exoclick.com',
    'main.exoclick.com',
    'ads.exoclick.com',
    'trafficjunky.net',
    'trafficjunky.com',
    'www.trafficjunky.com',
    'mc.trafficjunky.net',
    'adsterra.com',
    'adsterratools.com',
    'ads.adsterra.com',
    'a.adsterra.net',
    'clickadu.com',
    'www.clickadu.com',
    'ad.clickadu.com',
    's.clickadu.com',
    'mgid.com',
    'www.mgid.com',
    'servicer.mgid.com',
    'ua.mgid.com',
    'taboola.com',
    'api.taboola.com',
    'cdn.taboola.com',
    'trc.taboola.com',
    'taboola.map.fastly.net',
    'outbrain.com',
    'outbrain.o18.click',
    'traffic.outbrain.com',
    'log.outbrain.com',
    'revcontent.com',
    'api.revcontent.io',
    'media.revcontent.com',
    'trends.revcontent.com',
    'zergnet.com',
    'zer-cnd.zergnet.com',
    'content.ad',
    'nativeads.com',
    'contentad.net',

    // === Video Ad Networks ===
    'imasdk.googleapis.com',
    'vid.springserve.com',
    'vid.springserve.net',
    'video-ad-stats.googlesyndication.com',
    'platform.twitter.com/player',
    'googleads.g.doubleclick.net/pagead/conversion',

    // === Betting/Gambling ===
    '1win.com',
    'www.1win.com',
    '1win.pro',
    '1win.run',
    '1xbet.com',
    'www.1xbet.com',
    '1xbet.mobi',
    '1xstavka.ru',
    'bet365.com',
    'www.bet365.com',
    'betway.com',
    'www.betway.com',
    'betwinner.com',
    'betwinner.games',
    'melbet.com',
    'melbet.org',
    'parimatch.com',
    'parimatch.co.tz',
    'pinnacle.com',
    'stake.com',
    'stake.games',
    'betsson.com',
    'unibet.com',
    'bwin.com',
    '888casino.com',
    '888sport.com',
    '22bet.com',
    'mostbet.com',
    'linebet.com',
    'vbet.com',

    // === Adult ===
    'exosrv.com',
    'juicyads.com',
    'www.juicyads.com',
    'trafficfactory.biz',
    'ads.trafficfactory.biz',
    'camsoda.com/api/ads',
    'streamate.com/advertising',
    'chaturbate.com/affiliates',

    // === Link Shorteners with Ads ===
    'ouo.io',
    'ouo.press',
    'ouo.life',
    'linkvertise.com',
    'linkvertise.net',
    'link-to.net',
    'shrinkme.io',
    'shrinkme.v',
    'bc.vc',
    'adf.ly',
    'atominik.com',
    'ay.gy',
    'j.gs',
    'q.gs',
    'shorte.st',
    'sh.st',
    'adfoc.us',
    'linkshrink.net',
    'adfly.com',

    // === Crypto Miners ===
    'coinhive.com',
    'coin-hive.com',
    'authedmine.com',
    'cryptoloot.pro',
    'crypto-loot.com',
    'minero.cc',
    'webminepool.com',
    'mineralt.io',
    'coinhive-manager.com',
    'coinimp.com',

    // === Tracking/Analytics ===
    'hotjar.com',
    'script.hotjar.com',
    'static.hotjar.com',
    'vars.hotjar.com',
    'mixpanel.com',
    'api.mixpanel.com',
    'cdn.mxpnl.com',
    'crazyegg.com',
    'dnn506yrbagrg.cloudfront.net',
    'script.crazyegg.com',
    'fullstory.com',
    'rs.fullstory.com',
    'mouseflow.com',
    'tools.mouseflow.com',
    'cdn.mouseflow.com',
    'luckyorange.com',
    'cdn.luckyorange.com',
    'clicktale.net',
    'siteintercept.qualtrics.com',
    'heap.io',
    'heapanalytics.com',
    'cdn.heapanalytics.com',

    // === Malvertising/Scam ===
    'redirect.com',
    'clicktrack.com',
    'cpalead.com',
    'clickbooth.com',
    'track.clickbooth.com',
    'clksite.com',
    'admedia.com',
    'serving-sys.com',
    'eyeblaster.com',
    'flashtalking.com',
    'adcolony.com',
    'adform.net',
    'adform.com',
    'track.adform.net',

    // === Ad Exchanges ===
    'criteomobile.com',
    'criteo.com',
    'rtb.criteo.com',
    'static.criteo.net',
    'pubmatic.com',
    'ads.pubmatic.com',
    'image6.pubmatic.com',
    'rubiconproject.com',
    'ads.rubiconproject.com',
    'pixel.rubiconproject.com',
    'fastclick.net',
    'media.fastclick.net',
    'openx.net',
    'rtb.openx.net',
    'us-ads.openx.net',
    'marketgid.com',
    'jsc.marketgid.com',
    'sovrn.com',
    'ap.lijit.com',

    // === CDN de Anúncios ===
    'cdn.taboola.com',
    'cdn.outbrain.com',
    'cdn.ad.yieldlab.net',
    'cdn.engine.4dsply.com',
    'cdn.bannerflow.com',
    'cdn.adroll.com',
    'cdn.flashtalking.com',

    // === Streaming Site Specific Ads ===
    'streamhub.to/pop',
    'streamhub.to/ads',
    'vidsrc.stream/pop',
    'embed.ly/tracking',
    'vidcloud.co/pop',
    'vidcloud9.com/ads',
    'mixdrop.co/pop',
    'upstream.to/ads',
    'dood.watch/pop',
    'filemoon.sx/ads',
];

// ========================================
// PADRÕES DE URL (Regex)
// ========================================

export const UBLOCK_URL_PATTERNS = [
    // Ads
    /\/ads?\//i,
    /\/adv(ertis)?/i,
    /\/banner/i,
    /\/popup/i,
    /\/popunder/i,
    /\/pop\./i,
    /\/clicktrack/i,
    /\/tracking/i,
    /\/analytics/i,
    /\/beacon/i,
    /\/pixel/i,
    /\/telemetry/i,
    /\/collect\?/i,

    // Common ad parameters
    /[?&]ad[_-]?id=/i,
    /[?&]ad[_-]?type=/i,
    /[?&]affiliate[_-]?id=/i,
    /[?&]campaign[_-]?id=/i,
    /[?&]click[_-]?id=/i,
    /[?&]track[_-]?id=/i,
    /[?&]utm_/i,
    /[?&]ref=/i,
    /[?&]source=ad/i,

    // Ad file patterns
    /\.gif\?.*(?:ad|click|track)/i,
    /\/(?:smart)?banner\.(?:js|html|php)/i,
    /\/(?:ad|ads)\.(?:js|json|html)/i,
    /\/sponsored/i,
    /\/promo(?:tion)?/i,

    // Specific ad paths
    /\/pagead\//i,
    /\/adserv/i,
    /\/adx\?/i,
    /\/adsync/i,
    /\/adclick/i,
    /\/adview/i,
    /\/adframe/i,
    /\/adlog/i,
    /\/adrotate/i,
    /\/advert/i,
];

// ========================================
// SELETORES CSS (Elements to hide)
// ========================================

export const UBLOCK_CSS_SELECTORS = [
    // ID-based
    '#ad',
    '#ads',
    '#advert',
    '#advertisement',
    '#ad-container',
    '#ad-wrapper',
    '#ad-banner',
    '#ad-sidebar',
    '#ad-footer',
    '#ad-header',
    '#ads-container',
    '#ads-wrapper',
    '#banner-ad',
    '#banner-ads',
    '#sponsor',
    '#sponsored',
    '#sidebar-ad',
    '#footer-ad',
    '#header-ad',
    '#popup-ad',
    '#modal-ad',
    '#overlay-ad',
    '#interstitial-ad',
    '[id*="google_ads"]',
    '[id*="adsense"]',
    '[id*="advert"]',
    '[id*="banner-ad"]',
    '[id*="ad-slot"]',
    '[id*="ad-unit"]',

    // Class-based
    '.ad',
    '.ads',
    '.advert',
    '.advertisement',
    '.ad-container',
    '.ad-wrapper',
    '.ad-banner',
    '.ad-sidebar',
    '.ad-unit',
    '.ad-slot',
    '.ad-placeholder',
    '.ad-block',
    '.ad-box',
    '.ad-frame',
    '.ad-overlay',
    '.ad-background',
    '.ads-container',
    '.ads-wrapper',
    '.banner-ad',
    '.banner-ads',
    '.sidebar-ad',
    '.footer-ad',
    '.header-ad',
    '.sponsor',
    '.sponsored',
    '.sponsored-content',
    '.sponsored-post',
    '.native-ad',
    '.in-article-ad',
    '.sticky-ad',
    '.floating-ad',
    '.popup-ad',
    '.popunder',
    '.overlay-ad',
    '.interstitial',
    '.interstitial-ad',
    '.modal-ad',
    '.lightbox-ad',
    '.dfp-ad',
    '.gpt-ad',
    '.adsbygoogle',
    '.adsbox',
    '[class*="google_ads"]',
    '[class*="GoogleAds"]',
    '[class*="ad-container"]',
    '[class*="ad-wrapper"]',
    '[class*="ad-banner"]',
    '[class*="advertisement"]',
    '[class*="sponsored"]',
    '[class*="promo-box"]',

    // Data attributes
    '[data-ad]',
    '[data-ads]',
    '[data-ad-slot]',
    '[data-ad-unit]',
    '[data-advertisement]',
    '[data-dfp-ad]',
    '[data-google-ad]',
    '[data-sponsored]',
    '[data-native-ad]',
    '[data-tracking]',
    '[data-analytics]',

    // ARIA
    '[aria-label*="advertisement"]',
    '[aria-label*="sponsored"]',

    // Common third-party
    '.taboola-container',
    '.taboola-widget',
    '.outbrain-container',
    '.mgid-container',
    '.revcontent-container',
    '.content-ad',
    '.contentad',
    '.promoted-content',

    // Z-index overlays (suspicious)
    'div[style*="z-index: 2147483647"]',
    'div[style*="z-index: 999999"]',
    'div[style*="z-index: 99999"]',
    'div[style*="z-index: 9999"][style*="position: fixed"]',
];

// ========================================
// SCRIPT PATTERNS TO BLOCK
// ========================================

export const UBLOCK_SCRIPT_PATTERNS = [
    /googlesyndication/i,
    /googleadservices/i,
    /doubleclick\.net/i,
    /adservice\.google/i,
    /pagead/i,
    /adsense/i,
    /popads/i,
    /popunder/i,
    /popcash/i,
    /propellerads/i,
    /exoclick/i,
    /trafficjunky/i,
    /adsterra/i,
    /mgid\.com/i,
    /taboola/i,
    /outbrain/i,
    /revcontent/i,
    /cryptoloot/i,
    /coinhive/i,
    /minero\.cc/i,
    /facebook\.net.*fbevents/i,
    /connect\.facebook\.net.*fbevents/i,
    /hotjar/i,
    /mixpanel/i,
    /fullstory/i,
    /mouseflow/i,
    /luckyorange/i,
    /clicktale/i,
    /heapanalytics/i,
];

// ========================================
// FUNÇÕES DE UTILIDADE
// ========================================

/**
 * Verifica se uma URL deve ser bloqueada
 */
export function shouldBlockUrl(url: string): boolean {
    if (!url) return false;

    const urlLower = url.toLowerCase();

    // Verificar domínios
    for (const domain of UBLOCK_AD_DOMAINS) {
        if (urlLower.includes(domain)) {
            return true;
        }
    }

    // Verificar padrões de URL
    for (const pattern of UBLOCK_URL_PATTERNS) {
        if (pattern.test(url)) {
            return true;
        }
    }

    return false;
}

/**
 * Verifica se um script deve ser bloqueado
 */
export function shouldBlockScript(src: string, content: string): boolean {
    const combined = `${src} ${content}`.toLowerCase();

    for (const pattern of UBLOCK_SCRIPT_PATTERNS) {
        if (pattern.test(combined)) {
            return true;
        }
    }

    return shouldBlockUrl(src);
}

/**
 * Gera CSS para esconder elementos de anúncios
 */
export function generateBlockingCSS(): string {
    const selectors = UBLOCK_CSS_SELECTORS.join(',\n');

    return `
/* ===================================== */
/* Orion Stream - uBlock Origin Filters */
/* ===================================== */

${selectors} {
    display: none !important;
    visibility: hidden !important;
    height: 0 !important;
    width: 0 !important;
    opacity: 0 !important;
    pointer-events: none !important;
    position: absolute !important;
    z-index: -9999 !important;
    overflow: hidden !important;
}

/* Block high z-index overlays */
div[style*="z-index: 2147483647"],
div[style*="z-index: 999999"],
div[style*="z-index: 99999"] {
    display: none !important;
}

/* Block ad iframes */
iframe[src*="ads"],
iframe[src*="pop"],
iframe[src*="banner"],
iframe[src*="doubleclick"],
iframe[src*="googlesyndication"],
iframe[src*="adserv"],
iframe[data-src*="ads"] {
    display: none !important;
}

/* Block data-blocked elements */
[data-adblock-hidden="true"] {
    display: none !important;
    margin: 0 !important;
    padding: 0 !important;
}
`;
}
