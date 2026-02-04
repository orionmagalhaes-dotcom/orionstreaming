const puppeteer = require('puppeteer');
const axios = require('axios');
const cheerio = require('cheerio');

// Configurações do scraper
const KISSASIAN_BASE_URL = 'https://kissasian.cam';
const BACKEND_URL = 'http://localhost:3001';

// TMDB API
const TMDB_API_KEY = '4ba96d0b4ac61abdda626a8c9f3f89bb';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Busca o TMDB ID de uma série pelo nome
 */
async function searchTmdbId(title) {
    try {
        const response = await axios.get(`${TMDB_BASE_URL}/search/tv`, {
            params: {
                api_key: TMDB_API_KEY,
                query: title,
                language: 'pt-BR'
            }
        });

        if (response.data.results && response.data.results.length > 0) {
            return response.data.results[0];
        }
        return null;
    } catch (error) {
        console.error(`Erro ao buscar TMDB para "${title}":`, error.message);
        return null;
    }
}

/**
 * Scraper para KissAsian
 */
async function scrapeKissAsian() {
    console.log('🔍 Iniciando scraping de KissAsian...');

    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Configurar user agent
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        // Navegar para a página de novos episódios
        await page.goto(`${KISSASIAN_BASE_URL}/DramaList/LatestUpdate`, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        // Extrair lista de doramas
        const dramas = await page.evaluate(() => {
            const items = [];
            const dramaElements = document.querySelectorAll('.list-episode-item');

            dramaElements.forEach((el) => {
                const titleEl = el.querySelector('.title a');
                const episodeEl = el.querySelector('.type');
                const imgEl = el.querySelector('img');

                if (titleEl) {
                    items.push({
                        title: titleEl.textContent?.trim() || '',
                        url: titleEl.href || '',
                        latestEpisode: episodeEl?.textContent?.trim() || '',
                        poster: imgEl?.src || ''
                    });
                }
            });

            return items;
        });

        console.log(`📺 Encontrados ${dramas.length} doramas`);

        // Processar cada dorama
        for (const drama of dramas.slice(0, 20)) { // Limitar a 20 para não sobrecarregar
            try {
                // Buscar TMDB ID
                const tmdbData = await searchTmdbId(drama.title);

                if (tmdbData) {
                    // Salvar no banco de dados via API
                    await axios.post(`${BACKEND_URL}/api/content`, {
                        tmdb_id: tmdbData.id,
                        title: tmdbData.name || drama.title,
                        type: 'tv',
                        source: 'kissasian',
                        source_url: drama.url,
                        poster_url: drama.poster || (tmdbData.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbData.poster_path}` : null)
                    });

                    console.log(`✅ Adicionado: ${drama.title} (TMDB: ${tmdbData.id})`);
                } else {
                    console.log(`⚠️ TMDB não encontrado para: ${drama.title}`);
                }
            } catch (err) {
                console.error(`❌ Erro ao processar ${drama.title}:`, err.message);
            }

            // Delay para não sobrecarregar as APIs
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        console.log('✨ Scraping concluído!');

    } catch (error) {
        console.error('❌ Erro no scraping:', error);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

/**
 * Extrai link direto de vídeo de uma URL
 */
async function extractVideoUrl(sourceUrl) {
    console.log(`🔗 Extraindo vídeo de: ${sourceUrl}`);

    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Bloquear anúncios e scripts externos
        await page.setRequestInterception(true);
        page.on('request', (req) => {
            const url = req.url();
            // Bloquear domínios de anúncios conhecidos
            const blockedDomains = [
                'ads', 'analytics', 'tracker', 'popup', 'banner',
                'googlesyndication', 'doubleclick', 'adservice',
                'facebook.com/tr', 'google-analytics'
            ];

            if (blockedDomains.some(domain => url.includes(domain))) {
                req.abort();
            } else {
                req.continue();
            }
        });

        // Navegar para a página
        await page.goto(sourceUrl, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        // Procurar por links de vídeo
        const videoUrls = await page.evaluate(() => {
            const urls = [];

            // Procurar tags de vídeo
            const videoElements = document.querySelectorAll('video source, video');
            videoElements.forEach(el => {
                const src = el.src || el.getAttribute('src');
                if (src && (src.includes('.mp4') || src.includes('.m3u8'))) {
                    urls.push(src);
                }
            });

            // Procurar iframes com vídeo
            const iframes = document.querySelectorAll('iframe');
            iframes.forEach(iframe => {
                const src = iframe.src;
                if (src && !src.includes('ads')) {
                    urls.push({ type: 'iframe', url: src });
                }
            });

            return urls;
        });

        console.log(`📹 URLs de vídeo encontradas:`, videoUrls);
        return videoUrls;

    } catch (error) {
        console.error('❌ Erro ao extrair vídeo:', error);
        return [];
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

// Execução principal
async function main() {
    const args = process.argv.slice(2);

    if (args.includes('--scrape')) {
        await scrapeKissAsian();
    } else if (args.includes('--extract') && args[1]) {
        const urls = await extractVideoUrl(args[1]);
        console.log('Resultado:', JSON.stringify(urls, null, 2));
    } else {
        console.log(`
🎬 Orion Stream Scraper

Uso:
  node scraper.js --scrape         Executar scraping do KissAsian
  node scraper.js --extract <url>  Extrair link de vídeo de uma URL

Exemplo:
  node scraper.js --scrape
  node scraper.js --extract https://exemplo.com/video
    `);
    }
}

main().catch(console.error);

module.exports = { scrapeKissAsian, extractVideoUrl, searchTmdbId };
